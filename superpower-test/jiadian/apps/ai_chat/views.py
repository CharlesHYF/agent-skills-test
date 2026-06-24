import json
import logging
from django.http import JsonResponse, StreamingHttpResponse
from django.shortcuts import render
from django.views import View
from django.contrib.auth.mixins import LoginRequiredMixin

from .models import ChatSession, ChatMessage, AIProvider
from .services import (
    build_system_prompt, get_active_provider,
    call_ai_stream, call_ai_non_stream, AIServiceError
)

logger = logging.getLogger(__name__)


class ChatWorkspaceView(LoginRequiredMixin, View):
    """聊天工作台页面"""

    def get(self, request):
        return render(request, 'ai_chat/chat.html', {})


class ChatAPIView(LoginRequiredMixin, View):
    """聊天 API - 支持流式和非流式"""

    def post(self, request):
        data = json.loads(request.body)
        message = data.get('message', '').strip()
        session_id = data.get('session_id')
        stream_mode = data.get('stream', True)

        if not message:
            return JsonResponse({'code': 1, 'msg': '消息不能为空'}, status=400)

        provider = get_active_provider()
        if not provider:
            return JsonResponse({'code': 1, 'msg': '未配置 AI 供应商，请联系管理员'}, status=503)

        # 获取或创建会话
        if session_id:
            try:
                session = ChatSession.objects.get(id=session_id, user=request.user)
            except ChatSession.DoesNotExist:
                session = ChatSession.objects.create(
                    user=request.user,
                    title=message[:30] or '新会话',
                    provider=provider.provider,
                    model=provider.default_model,
                )
        else:
            session = ChatSession.objects.create(
                user=request.user,
                title=message[:30] or '新会话',
                provider=provider.provider,
                model=provider.default_model,
            )

        # 保存用户消息
        ChatMessage.objects.create(
            session=session, role='user', content=message
        )

        # 构建消息列表
        system_prompt = build_system_prompt(provider.provider)
        messages = [{'role': 'system', 'content': system_prompt}]
        history = ChatMessage.objects.filter(session=session).order_by('create_time')
        for m in history:
            messages.append({'role': m.role, 'content': m.content})

        session.message_count = history.count() + 1
        session.save(update_fields=['message_count', 'update_time'])

        if stream_mode:
            response = StreamingHttpResponse(
                self._stream_response(session, messages, provider),
                content_type='text/event-stream',
            )
            response['Cache-Control'] = 'no-cache'
            response['X-Accel-Buffering'] = 'no'
            response['X-Session-Id'] = str(session.id)
            return response
        else:
            return self._non_stream_response(session, messages, provider)

    def _stream_response(self, session, messages, provider):
        full_content = ''
        try:
            yield 'data: {"type": "start", "session_id": %d}\n\n' % session.id
            for chunk in call_ai_stream(messages, provider):
                full_content += chunk
                yield f'data: {{"type": "content", "text": {json.dumps(chunk)}}}\n\n'
        except AIServiceError as e:
            yield f'data: {{"type": "error", "msg": {json.dumps(str(e))}}}\n\n'
            return
        except Exception as e:
            logger.error(f'Stream error: {e}')
            yield f'data: {{"type": "error", "msg": {json.dumps("服务异常，请稍后重试")}}}\n\n'
            return

        # 保存 AI 回复
        if full_content:
            ChatMessage.objects.create(
                session=session, role='assistant', content=full_content,
                has_products='### 推荐商品' in full_content
            )
        yield 'data: {"type": "done", "session_id": %d}\n\n' % session.id

    def _non_stream_response(self, session, messages, provider):
        try:
            response_text = call_ai_non_stream(messages, provider)
            ChatMessage.objects.create(
                session=session, role='assistant', content=response_text,
                has_products='### 推荐商品' in response_text
            )
            return JsonResponse({
                'code': 0,
                'data': {
                    'session_id': session.id,
                    'content': response_text,
                    'role': 'assistant',
                }
            })
        except AIServiceError as e:
            return JsonResponse({'code': 1, 'msg': str(e)}, status=500)
        except Exception as e:
            logger.error(f'Chat error: {e}')
            return JsonResponse({'code': 1, 'msg': '服务异常，请稍后重试'}, status=500)


class SessionListView(LoginRequiredMixin, View):
    """获取用户会话列表"""

    def get(self, request):
        sessions = ChatSession.objects.filter(
            user=request.user, is_delete=False
        ).order_by('-update_time')[:50]
        sessions_data = [
            {
                'id': s.id,
                'title': s.title,
                'provider': s.provider,
                'model': s.model,
                'message_count': s.message_count,
                'create_time': s.create_time.strftime('%Y-%m-%d %H:%M:%S'),
                'update_time': s.update_time.strftime('%Y-%m-%d %H:%M:%S'),
            }
            for s in sessions
        ]
        return JsonResponse({'code': 0, 'data': sessions_data})


class SessionHistoryView(LoginRequiredMixin, View):
    """获取会话消息历史"""

    def get(self, request, session_id):
        try:
            session = ChatSession.objects.get(id=session_id, user=request.user)
        except ChatSession.DoesNotExist:
            return JsonResponse({'code': 1, 'msg': '会话不存在'}, status=404)

        messages = ChatMessage.objects.filter(session=session).order_by('create_time')
        messages_data = [
            {
                'id': m.id,
                'role': m.role,
                'content': m.content,
                'has_products': m.has_products,
                'create_time': m.create_time.strftime('%Y-%m-%d %H:%M:%S'),
            }
            for m in messages
        ]

        return JsonResponse({
            'code': 0,
            'data': {
                'session': {
                    'id': session.id,
                    'title': session.title,
                    'provider': session.provider,
                    'model': session.model,
                    'create_time': session.create_time.strftime('%Y-%m-%d %H:%M:%S'),
                },
                'messages': messages_data,
            }
        })


class AIStatusView(LoginRequiredMixin, View):
    """获取 AI 服务状态（只读）"""

    def get(self, request):
        provider = get_active_provider()
        if provider:
            return JsonResponse({
                'code': 0,
                'data': {
                    'status': 'online',
                    'provider': provider.name,
                    'model': provider.default_model,
                    'update_time': provider.update_time.strftime('%Y-%m-%d %H:%M:%S'),
                }
            })
        return JsonResponse({
            'code': 0,
            'data': {
                'status': 'offline',
                'provider': '',
                'model': '',
                'update_time': '',
            }
        })


class DeleteSessionView(LoginRequiredMixin, View):
    """删除会话"""

    def post(self, request):
        data = json.loads(request.body)
        session_id = data.get('session_id')
        try:
            session = ChatSession.objects.get(id=session_id, user=request.user)
            session.is_delete = True
            session.save(update_fields=['is_delete', 'update_time'])
            return JsonResponse({'code': 0, 'msg': '删除成功'})
        except ChatSession.DoesNotExist:
            return JsonResponse({'code': 1, 'msg': '会话不存在'}, status=404)
