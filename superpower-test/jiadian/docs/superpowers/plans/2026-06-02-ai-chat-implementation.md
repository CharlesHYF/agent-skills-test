# AI 智能客服 + 商品推荐 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在现有 Django 家电电商项目中新增 AI 智能客服 + 商品推荐功能，包含多供应商支持(OpenAI/Gemini/Anthropic)、Markdown 渲染、SSE 流式输出。

**Architecture:** 新增 `apps/ai_chat` Django app，遵循现有项目目录结构。AI 调用链路：浏览器 → Django View → AI Service Layer → 供应商 API。配置和数据管理全部在 Django admin，前台仅展示只读状态。前端继续使用 Django 模板 + Vue 2 + Buefy/Bulma。

**Tech Stack:** Django 4.1, Vue 2, Buefy/Bulma, marked.js (Markdown), openai SDK, google-generativeai SDK, anthropic SDK, SSE (Server-Sent Events)

---

## File Structure

```
NEW:
  apps/ai_chat/__init__.py          - App 初始化
  apps/ai_chat/apps.py              - App 配置
  apps/ai_chat/models.py            - 6 个模型类
  apps/ai_chat/admin.py             - Django admin 注册
  apps/ai_chat/services.py          - AI 供应商服务层
  apps/ai_chat/prompts.py           - System prompt 模板
  apps/ai_chat/views.py             - API 视图
  apps/ai_chat/urls.py              - URL 路由
  static/js/marked.min.js           - Markdown 渲染库
  static/css/ai-chat.css            - 聊天界面样式
  sql/ai_chat_init.sql              - 初始化数据
  templates/ai_chat/chat.html       - 聊天工作台页面

MODIFY:
  HomeAppliances/settings.py        - 添加 app + AI 环境变量
  HomeAppliances/urls.py            - 添加 ai_chat URL include
  templates/base_templates/navbar.html - 添加"AI 客服"入口
  requirements.txt                  - 添加 AI SDK 依赖
  docker-compose.yml               - 添加 AI 环境变量
```

---

### Task 1: 添加 Python 依赖

**Files:**
- Modify: `requirements.txt`

- [ ] **Step 1: 追加 AI SDK 依赖**

在 `requirements.txt` 末尾追加：

```
openai>=1.0.0
google-generativeai>=0.3.0
anthropic>=0.20.0
```

```bash
echo "" >> requirements.txt
echo "openai>=1.0.0" >> requirements.txt
echo "google-generativeai>=0.3.0" >> requirements.txt
echo "anthropic>=0.20.0" >> requirements.txt
```

- [ ] **Step 2: 安装依赖**

```bash
pip install openai google-generativeai anthropic
```

- [ ] **Step 3: Commit**

```bash
git add requirements.txt
git commit -m "chore: add AI SDK dependencies (openai, gemini, anthropic)"
```

---

### Task 2: 创建 ai_chat Django App 基础文件

**Files:**
- Create: `apps/ai_chat/__init__.py`
- Create: `apps/ai_chat/apps.py`

- [ ] **Step 1: 创建 `apps/ai_chat/__init__.py`**

```python
```

- [ ] **Step 2: 创建 `apps/ai_chat/apps.py`**

```python
from django.apps import AppConfig


class AiChatConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.ai_chat'
    verbose_name = 'AI智能客服'
```

- [ ] **Step 3: Commit**

```bash
git add apps/ai_chat/__init__.py apps/ai_chat/apps.py
git commit -m "feat: create ai_chat app base files"
```

---

### Task 3: Django Models（6个核心模型）

**Files:**
- Create: `apps/ai_chat/models.py`

- [ ] **Step 1: 创建 `apps/ai_chat/models.py`**

```python
from django.db import models
from db.base_model import BaseModel


class AIProvider(BaseModel):
    """AI 供应商配置"""
    PROVIDER_CHOICES = (
        ('openai', 'OpenAI'),
        ('gemini', 'Gemini'),
        ('anthropic', 'Anthropic'),
    )

    provider = models.CharField('供应商', max_length=20, choices=PROVIDER_CHOICES, unique=True)
    name = models.CharField('显示名称', max_length=50)
    api_key = models.CharField('API Key', max_length=255)
    base_url = models.CharField('Base URL', max_length=255, default='', blank=True,
                                help_text='留空使用默认地址')
    is_active = models.BooleanField('是否启用', default=True)
    default_model = models.CharField('默认模型', max_length=100, default='',
                                     help_text='例如: gpt-4o, gemini-2.0-flash, claude-sonnet-4-20250514')

    class Meta:
        verbose_name = 'AI供应商配置'
        verbose_name_plural = verbose_name
        db_table = 'ai_provider'

    def __str__(self):
        return f'{self.name} ({self.get_provider_display()})'


class AIPrompt(BaseModel):
    """System Prompt 配置"""
    name = models.CharField('名称', max_length=50)
    provider = models.CharField('适用供应商', max_length=20,
                                choices=AIProvider.PROVIDER_CHOICES,
                                default='openai')
    system_prompt = models.TextField('System Prompt')
    is_default = models.BooleanField('是否默认', default=False)

    class Meta:
        verbose_name = 'AI Prompt配置'
        verbose_name_plural = verbose_name
        db_table = 'ai_prompt'

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        if self.is_default:
            AIPrompt.objects.filter(provider=self.provider, is_default=True).update(is_default=False)
        super().save(*args, **kwargs)


class KnowledgeEntry(BaseModel):
    """知识库条目"""
    STATUS_CHOICES = (
        (1, '启用'),
        (0, '禁用'),
    )

    category = models.CharField('分类', max_length=50, default='通用')
    question = models.CharField('问题/标题', max_length=255)
    answer = models.TextField('回答内容')
    keywords = models.CharField('关键词', max_length=255, default='', blank=True,
                                help_text='逗号分隔，用于语义匹配')
    priority = models.IntegerField('优先级', default=0, help_text='数值越大越优先')
    status = models.SmallIntegerField('状态', choices=STATUS_CHOICES, default=1)

    class Meta:
        verbose_name = '知识库'
        verbose_name_plural = verbose_name
        db_table = 'ai_knowledge'
        ordering = ['-priority', '-create_time']

    def __str__(self):
        return self.question


class RecommendRule(BaseModel):
    """推荐策略规则"""
    RULE_TYPE_CHOICES = (
        ('category', '按分类推荐'),
        ('price_range', '按价格区间'),
        ('hot', '热销商品'),
        ('new', '新品推荐'),
        ('keyword', '关键词匹配'),
    )

    name = models.CharField('规则名称', max_length=50)
    rule_type = models.CharField('规则类型', max_length=20, choices=RULE_TYPE_CHOICES)
    config = models.JSONField('规则配置', default=dict,
                              help_text='JSON格式配置，例如: {"category_id": 1, "limit": 5}')
    priority = models.IntegerField('优先级', default=0, help_text='数值越大越优先')
    is_active = models.BooleanField('是否启用', default=True)

    class Meta:
        verbose_name = '推荐策略'
        verbose_name_plural = verbose_name
        db_table = 'ai_recommend_rule'
        ordering = ['-priority']

    def __str__(self):
        return self.name


class ChatSession(BaseModel):
    """聊天会话"""
    user = models.ForeignKey('user.MyUser', on_delete=models.CASCADE, verbose_name='用户')
    title = models.CharField('会话标题', max_length=100, default='新会话')
    provider = models.CharField('AI供应商', max_length=20, default='openai')
    model = models.CharField('使用模型', max_length=100, default='')
    message_count = models.IntegerField('消息数', default=0)
    is_active = models.BooleanField('是否活跃', default=True)

    class Meta:
        verbose_name = '聊天会话'
        verbose_name_plural = verbose_name
        db_table = 'ai_chat_session'
        ordering = ['-update_time']

    def __str__(self):
        return f'{self.user.username} - {self.title}'


class ChatMessage(BaseModel):
    """聊天消息"""
    ROLE_CHOICES = (
        ('user', '用户'),
        ('assistant', 'AI助手'),
        ('system', '系统'),
    )

    session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, verbose_name='所属会话',
                                related_name='messages')
    role = models.CharField('角色', max_length=10, choices=ROLE_CHOICES)
    content = models.TextField('消息内容')
    has_products = models.BooleanField('是否包含推荐商品', default=False)

    class Meta:
        verbose_name = '聊天消息'
        verbose_name_plural = verbose_name
        db_table = 'ai_chat_message'
        ordering = ['create_time']

    def __str__(self):
        return f'{self.get_role_display()}: {self.content[:50]}'
```

- [ ] **Step 2: Commit**

```bash
git add apps/ai_chat/models.py
git commit -m "feat: add AI models (provider, prompt, knowledge, recommend, session, message)"
```

---

### Task 4: Django Admin 注册

**Files:**
- Create: `apps/ai_chat/admin.py`

- [ ] **Step 1: 创建 `apps/ai_chat/admin.py`**

```python
from django.contrib import admin
from .models import AIProvider, AIPrompt, KnowledgeEntry, RecommendRule, ChatSession, ChatMessage


@admin.register(AIProvider)
class AIProviderAdmin(admin.ModelAdmin):
    list_display = ['name', 'provider', 'default_model', 'is_active', 'update_time']
    list_filter = ['provider', 'is_active']
    search_fields = ['name', 'default_model']
    ordering = ['provider']


@admin.register(AIPrompt)
class AIPromptAdmin(admin.ModelAdmin):
    list_display = ['name', 'provider', 'is_default', 'update_time']
    list_filter = ['provider', 'is_default']
    search_fields = ['name', 'system_prompt']


@admin.register(KnowledgeEntry)
class KnowledgeEntryAdmin(admin.ModelAdmin):
    list_display = ['category', 'question', 'priority', 'status', 'update_time']
    list_filter = ['category', 'status']
    search_fields = ['question', 'answer', 'keywords']
    list_editable = ['priority', 'status']


@admin.register(RecommendRule)
class RecommendRuleAdmin(admin.ModelAdmin):
    list_display = ['name', 'rule_type', 'priority', 'is_active', 'update_time']
    list_filter = ['rule_type', 'is_active']
    list_editable = ['priority', 'is_active']


@admin.register(ChatSession)
class ChatSessionAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'provider', 'model', 'message_count', 'is_active', 'create_time']
    list_filter = ['provider', 'is_active']
    search_fields = ['user__username', 'title']
    readonly_fields = ['message_count']


@admin.register(ChatMessage)
class ChatMessageAdmin(admin.ModelAdmin):
    list_display = ['session', 'role', 'content_preview', 'has_products', 'create_time']
    list_filter = ['role', 'has_products']
    search_fields = ['content']

    def content_preview(self, obj):
        return obj.content[:80] + '...' if len(obj.content) > 80 else obj.content
    content_preview.short_description = '内容预览'
```

- [ ] **Step 2: Commit**

```bash
git add apps/ai_chat/admin.py
git commit -m "feat: register AI models in Django admin"
```

---

### Task 5: AI Service Layer（供应商抽象层）

**Files:**
- Create: `apps/ai_chat/services.py`
- Create: `apps/ai_chat/prompts.py`

- [ ] **Step 1: 创建 `apps/ai_chat/prompts.py`**

```python
SYSTEM_PROMPT_TEMPLATE = """你是"家电之选"电商平台的 AI 智能客服助手。

## 你的职责
1. 解答用户关于家电/数码产品的咨询
2. 帮助用户选择合适的商品
3. 根据用户需求推荐商品

## 回答规范
- 使用 Markdown 格式回复
- 回复专业、友好、简洁
- 推荐商品时，说明推荐理由，并列出商品名称、价格、核心卖点
- 如果用户的问题与商品无关，礼貌引导回商品咨询

## 商品推荐格式
当推荐商品时，请使用以下 Markdown 格式：

### 推荐商品

| 商品名称 | 价格 | 推荐理由 |
|---------|------|---------|
| [商品名](商品链接) | ¥价格 | 理由 |

---

## 平台知识库
{knowledge_base}

## 当前可推荐商品
{available_products}

## 推荐策略
{recommend_rules}
"""
```

- [ ] **Step 2: 创建 `apps/ai_chat/services.py`**

```python
import json
import logging
from typing import Generator, Optional, List, Dict, Any

from django.conf import settings
from django.utils import timezone

from .models import AIProvider, AIPrompt, KnowledgeEntry, RecommendRule, ChatSession, ChatMessage
from .prompts import SYSTEM_PROMPT_TEMPLATE

logger = logging.getLogger(__name__)


class AIServiceError(Exception):
    pass


def build_system_prompt(provider_name: str = 'openai') -> str:
    """构建 System Prompt，注入知识库和商品信息"""
    db_prompt = AIPrompt.objects.filter(provider=provider_name, is_default=True).first()
    if db_prompt:
        return db_prompt.system_prompt

    entries = KnowledgeEntry.objects.filter(status=1).order_by('-priority')[:20]
    knowledge_text = ''
    if entries.exists():
        for entry in entries:
            knowledge_text += f"**Q: {entry.question}**\nA: {entry.answer}\n\n"

    products_text = get_available_products_text()

    rules = RecommendRule.objects.filter(is_active=True).order_by('-priority')[:5]
    rules_text = ''
    if rules.exists():
        for rule in rules:
            rules_text += f"- [{rule.rule_type}] {rule.name}: {json.dumps(rule.config, ensure_ascii=False)}\n"

    return SYSTEM_PROMPT_TEMPLATE.format(
        knowledge_base=knowledge_text or '暂无知识库数据',
        available_products=products_text or '暂无商品数据',
        recommend_rules=rules_text or '无特殊策略，请根据用户需求合理推荐',
    )


def get_available_products_text() -> str:
    """获取可用商品列表文本"""
    from apps.goods.models import GoodsDynamics, GoodsImage

    dynamics = GoodsDynamics.objects.select_related(
        'goods_sku', 'goods_sku__goods_spu', 'goods_sku__goods_type'
    ).filter(is_delete=False, goods_sku__status=1)

    if not dynamics.exists():
        return ''

    products = []
    for d in dynamics[:50]:
        image = GoodsImage.objects.filter(goods_dynamics=d).first()
        img_url = image.image.url if image else ''
        products.append(
            f"- ID:{d.id} | {d.goods_sku.name} | "
            f"¥{d.price} | 销量:{d.sales} | "
            f"类型:{d.goods_sku.goods_type.name if d.goods_sku.goods_type else ''} | "
            f"图片:{img_url}"
        )

    return '\n'.join(products)


def get_active_provider() -> Optional[AIProvider]:
    """获取当前激活的 AI 供应商"""
    return AIProvider.objects.filter(is_active=True).first()


def call_ai_stream(messages: List[Dict[str, str]], provider: AIProvider) -> Generator[str, None, None]:
    """流式调用 AI 供应商"""
    if provider.provider == 'openai':
        yield from _call_openai_stream(messages, provider)
    elif provider.provider == 'gemini':
        yield from _call_gemini_stream(messages, provider)
    elif provider.provider == 'anthropic':
        yield from _call_anthropic_stream(messages, provider)
    else:
        raise AIServiceError(f'不支持的供应商: {provider.provider}')


def call_ai_non_stream(messages: List[Dict[str, str]], provider: AIProvider) -> str:
    """非流式调用 AI 供应商"""
    if provider.provider == 'openai':
        return _call_openai_non_stream(messages, provider)
    elif provider.provider == 'gemini':
        return _call_gemini_non_stream(messages, provider)
    elif provider.provider == 'anthropic':
        return _call_anthropic_non_stream(messages, provider)
    else:
        raise AIServiceError(f'不支持的供应商: {provider.provider}')


def _call_openai_stream(messages: List[Dict[str, str]], provider: AIProvider) -> Generator[str, None, None]:
    import openai

    client = openai.OpenAI(
        api_key=provider.api_key,
        base_url=provider.base_url or None,
    )
    model = provider.default_model or 'gpt-4o'

    try:
        response = client.chat.completions.create(
            model=model,
            messages=messages,
            stream=True,
            temperature=0.7,
            max_tokens=2000,
        )
        for chunk in response:
            if chunk.choices and chunk.choices[0].delta.content:
                yield chunk.choices[0].delta.content
    except Exception as e:
        logger.error(f'OpenAI stream error: {e}')
        raise AIServiceError(f'OpenAI 调用失败: {str(e)}')


def _call_openai_non_stream(messages: List[Dict[str, str]], provider: AIProvider) -> str:
    import openai

    client = openai.OpenAI(
        api_key=provider.api_key,
        base_url=provider.base_url or None,
    )
    model = provider.default_model or 'gpt-4o'

    try:
        response = client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=0.7,
            max_tokens=2000,
        )
        return response.choices[0].message.content
    except Exception as e:
        logger.error(f'OpenAI error: {e}')
        raise AIServiceError(f'OpenAI 调用失败: {str(e)}')


def _call_gemini_stream(messages: List[Dict[str, str]], provider: AIProvider) -> Generator[str, None, None]:
    import google.generativeai as genai

    genai.configure(api_key=provider.api_key)
    model_name = provider.default_model or 'gemini-2.0-flash'
    model = genai.GenerativeModel(model_name)

    gemini_messages = _convert_to_gemini_format(messages)

    try:
        response = model.generate_content(gemini_messages, stream=True)
        for chunk in response:
            if chunk.text:
                yield chunk.text
    except Exception as e:
        logger.error(f'Gemini stream error: {e}')
        raise AIServiceError(f'Gemini 调用失败: {str(e)}')


def _call_gemini_non_stream(messages: List[Dict[str, str]], provider: AIProvider) -> str:
    import google.generativeai as genai

    genai.configure(api_key=provider.api_key)
    model_name = provider.default_model or 'gemini-2.0-flash'
    model = genai.GenerativeModel(model_name)

    gemini_messages = _convert_to_gemini_format(messages)

    try:
        response = model.generate_content(gemini_messages)
        return response.text
    except Exception as e:
        logger.error(f'Gemini error: {e}')
        raise AIServiceError(f'Gemini 调用失败: {str(e)}')


def _call_anthropic_stream(messages: List[Dict[str, str]], provider: AIProvider) -> Generator[str, None, None]:
    import anthropic

    client = anthropic.Anthropic(api_key=provider.api_key)

    system_prompt = ''
    anthropic_messages = []
    for m in messages:
        if m['role'] == 'system':
            system_prompt = m['content']
        else:
            anthropic_messages.append(m)

    model_name = provider.default_model or 'claude-sonnet-4-20250514'

    try:
        with client.messages.stream(
            model=model_name,
            max_tokens=2000,
            system=system_prompt,
            messages=anthropic_messages,
        ) as stream:
            for text in stream.text_stream:
                yield text
    except Exception as e:
        logger.error(f'Anthropic stream error: {e}')
        raise AIServiceError(f'Anthropic 调用失败: {str(e)}')


def _call_anthropic_non_stream(messages: List[Dict[str, str]], provider: AIProvider) -> str:
    import anthropic

    client = anthropic.Anthropic(api_key=provider.api_key)

    system_prompt = ''
    anthropic_messages = []
    for m in messages:
        if m['role'] == 'system':
            system_prompt = m['content']
        else:
            anthropic_messages.append(m)

    model_name = provider.default_model or 'claude-sonnet-4-20250514'

    try:
        response = client.messages.create(
            model=model_name,
            max_tokens=2000,
            system=system_prompt,
            messages=anthropic_messages,
        )
        return response.content[0].text
    except Exception as e:
        logger.error(f'Anthropic error: {e}')
        raise AIServiceError(f'Anthropic 调用失败: {str(e)}')


def _convert_to_gemini_format(messages: List[Dict[str, str]]) -> List[Dict[str, Any]]:
    """将 OpenAI 格式消息转换为 Gemini 格式"""
    gemini_messages = []
    for m in messages:
        if m['role'] == 'system':
            gemini_messages.append({'role': 'user', 'parts': [m['content']]})
            gemini_messages.append({'role': 'model', 'parts': ['我已理解系统指令。']})
        elif m['role'] == 'assistant':
            gemini_messages.append({'role': 'model', 'parts': [m['content']]})
        else:
            gemini_messages.append({'role': 'user', 'parts': [m['content']]})
    return gemini_messages
```

- [ ] **Step 3: Commit**

```bash
git add apps/ai_chat/services.py apps/ai_chat/prompts.py
git commit -m "feat: add AI service layer with multi-provider support"
```

---

### Task 6: Django Views（API 视图）

**Files:**
- Create: `apps/ai_chat/views.py`

- [ ] **Step 1: 创建 `apps/ai_chat/views.py`**

```python
import json
import logging
from django.http import JsonResponse, StreamingHttpResponse, HttpResponse
from django.shortcuts import render, redirect
from django.views import View
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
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

        if stream_mode and provider.provider != 'gemini':
            # 流式模式
            response = StreamingHttpResponse(
                self._stream_response(session, messages, provider),
                content_type='text/event-stream',
            )
            response['Cache-Control'] = 'no-cache'
            response['X-Accel-Buffering'] = 'no'
            response['X-Session-Id'] = str(session.id)
            return response
        else:
            # 非流式模式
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
```

- [ ] **Step 2: Commit**

```bash
git add apps/ai_chat/views.py
git commit -m "feat: add AI chat API views with streaming support"
```

---

### Task 7: URL 路由配置

**Files:**
- Create: `apps/ai_chat/urls.py`
- Modify: `HomeAppliances/settings.py`
- Modify: `HomeAppliances/urls.py`

- [ ] **Step 1: 创建 `apps/ai_chat/urls.py`**

```python
from django.urls import path
from .views import (
    ChatWorkspaceView, ChatAPIView, SessionHistoryView,
    AIStatusView, DeleteSessionView, SessionListView
)

app_name = 'ai_chat'
urlpatterns = [
    path('', ChatWorkspaceView.as_view(), name='workspace'),
    path('api/chat/', ChatAPIView.as_view(), name='chat_api'),
    path('api/status/', AIStatusView.as_view(), name='ai_status'),
    path('api/sessions/', SessionListView.as_view(), name='session_list'),
    path('api/session/<int:session_id>/', SessionHistoryView.as_view(), name='session_history'),
    path('api/session/delete/', DeleteSessionView.as_view(), name='delete_session'),
]
```

- [ ] **Step 2: 修改 `HomeAppliances/settings.py`**

在 `INSTALLED_APPS` 中添加 `'apps.ai_chat.apps.AiChatConfig'`：

```python
INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    'apps.user.apps.UserConfig',
    'apps.cart.apps.CartConfig',
    'apps.goods.apps.GoodsConfig',
    'apps.order.apps.OrderConfig',
    'apps.ai_chat.apps.AiChatConfig',  # 新增
]
```

在文件末尾添加 AI 相关环境变量配置：

```python
# ===================================
# AI 智能客服配置
# ===================================
# 注意：API Key 等敏感信息请在 Django admin 的 AI供应商配置 中管理
# 以下环境变量仅作为备用/初始默认值

AI_DEFAULT_PROVIDER = os.environ.get('AI_DEFAULT_PROVIDER', 'openai')
```

- [ ] **Step 3: 修改 `HomeAppliances/urls.py`**

在 `urlpatterns` 中添加：

```python
urlpatterns = [
    path('', include('apps.goods.urls', namespace='goods')),
    path('user/', include('apps.user.urls', namespace='user')),
    path('media/<path:path>', serve, {'document_root': settings.MEDIA_ROOT}, name='media'),
    path('cart/', include('apps.cart.urls', namespace='cart')),
    path('order/', include('apps.order.urls', namespace='order')),
    path('ai-chat/', include('apps.ai_chat.urls', namespace='ai_chat')),  # 新增
    path("admin/", admin.site.urls),
]
```

- [ ] **Step 4: Commit**

```bash
git add apps/ai_chat/urls.py HomeAppliances/settings.py HomeAppliances/urls.py
git commit -m "feat: add ai_chat URL routing and app registration"
```

---

### Task 8: 导航栏添加 AI 客服入口

**Files:**
- Modify: `templates/base_templates/navbar.html`

- [ ] **Step 1: 在导航栏添加"AI 客服"链接**

修改 `navbar_start` block，在"全部分类"后面添加：

```html
{% block navbar_start %}
<b-navbar-item href="{% url 'goods:index' %}">
    首页
</b-navbar-item>
<b-navbar-item href="{% url 'goods:list' 'all' 1 %}">
    全部分类
</b-navbar-item>
<b-navbar-item href="{% url 'ai_chat:workspace' %}" tag="a" class="has-text-weight-semibold">
    <span class="icon-text">
        <span class="icon">
            <i class="mdi mdi-robot"></i>
        </span>
        <span>AI 客服</span>
    </span>
</b-navbar-item>
{% for goods_type in goods_types %}
...
{% endfor %}
{% endblock %}
```

- [ ] **Step 2: Commit**

```bash
git add templates/base_templates/navbar.html
git commit -m "feat: add AI chat link to navbar"
```

---

### Task 9: 聊天工作台前端页面

**Files:**
- Create: `templates/ai_chat/chat.html`

- [ ] **Step 1: 创建 `templates/ai_chat/chat.html`**

```html
{% extends 'base_templates/base.html' %}
{% load static %}

{% block title %}AI 智能客服 - 家电之选{% endblock %}

{% block extrastyle %}
<link rel="stylesheet" href="{% static 'css/ai-chat.css' %}">
{% endblock %}

{% block extrahead_script %}
<script src="{% static 'js/marked.min.js' %}"></script>
{% endblock %}

{% block container %}
<div id="ai-chat-app" class="ai-chat-container">
    <div class="ai-chat-layout">
        {# 左侧会话列表 #}
        <aside class="ai-chat-sidebar" v-cloak>
            <div class="sidebar-header">
                <button class="button is-primary is-fullwidth" @click="newSession">
                    <span class="icon"><i class="mdi mdi-plus"></i></span>
                    <span>新建会话</span>
                </button>
            </div>
            <div class="sidebar-body">
                <div class="sidebar-title has-text-grey is-size-7 mb-2">会话记录</div>
                <div class="session-list">
                    <div v-for="session in sessions" :key="session.id"
                         class="session-item"
                         :class="{ 'is-active': currentSessionId === session.id }"
                         @click="loadSession(session.id)">
                        <div class="session-item-content">
                            <span class="session-title">{$ session.title $}</span>
                            <span class="session-time is-size-7 has-text-grey-light">{$ session.create_time $}</span>
                        </div>
                        <button class="delete is-small session-delete"
                                @click.stop="deleteSession(session.id)"></button>
                    </div>
                    <div v-if="sessions.length === 0" class="has-text-centered has-text-grey-light p-4">
                        暂无会话记录
                    </div>
                </div>
            </div>
            {# AI 状态 #}
            <div class="sidebar-footer">
                <div class="ai-status">
                    <span class="status-dot" :class="statusClass"></span>
                    <span class="is-size-7 has-text-grey">{$ statusText $}</span>
                </div>
            </div>
        </aside>

        {# 主聊天区 #}
        <main class="ai-chat-main" v-cloak>
            {# 顶部状态栏 #}
            <div class="chat-header">
                <div class="is-flex is-align-items-center">
                    <span class="icon has-text-primary"><i class="mdi mdi-robot"></i></span>
                    <span class="has-text-weight-semibold ml-2">AI 智能客服</span>
                    <span class="tag is-light ml-3 is-size-7" v-if="currentModel">{$ currentModel $}</span>
                </div>
            </div>

            {# 消息区域 #}
            <div class="chat-messages" ref="messagesContainer" @scroll="onScroll">
                <div v-if="messages.length === 0" class="chat-welcome">
                    <div class="welcome-icon">
                        <span class="icon is-large has-text-primary">
                            <i class="mdi mdi-robot mdi-48px"></i>
                        </span>
                    </div>
                    <h2 class="is-size-5 has-text-weight-semibold mb-2">欢迎使用 AI 智能客服</h2>
                    <p class="has-text-grey mb-4">我可以帮您解答商品问题、推荐合适产品</p>
                    <div class="quick-actions">
                        <button class="button is-light is-small" @click="sendQuick('推荐一款高性价比的手机')">推荐高性价比手机</button>
                        <button class="button is-light is-small" @click="sendQuick('有什么适合家用的电饭煲？')">推荐家用电饭煲</button>
                        <button class="button is-light is-small" @click="sendQuick('我想买一台笔记本电脑')">推荐笔记本电脑</button>
                        <button class="button is-light is-small" @click="sendQuick('耳机推荐')">耳机推荐</button>
                    </div>
                </div>

                <div v-for="(msg, index) in messages" :key="index"
                     class="message-item"
                     :class="'message-' + msg.role">
                    <div class="message-avatar">
                        <span v-if="msg.role === 'user'" class="icon"><i class="mdi mdi-account-circle"></i></span>
                        <span v-else class="icon has-text-primary"><i class="mdi mdi-robot"></i></span>
                    </div>
                    <div class="message-body">
                        <div class="message-content markdown-body" v-html="renderMarkdown(msg.content)"></div>
                        <div class="message-time is-size-7 has-text-grey-light">{$ msg.time $}</div>
                    </div>
                </div>

                {# 流式输出中 #}
                <div v-if="isStreaming" class="message-item message-assistant">
                    <div class="message-avatar">
                        <span class="icon has-text-primary"><i class="mdi mdi-robot"></i></span>
                    </div>
                    <div class="message-body">
                        <div class="message-content markdown-body" v-html="renderMarkdown(streamContent)"></div>
                        <div class="streaming-indicator">
                            <span class="is-size-7 has-text-grey">正在生成中...</span>
                        </div>
                    </div>
                </div>

                <div ref="messagesEnd"></div>
            </div>

            {# 输入区域 #}
            <div class="chat-input">
                <div class="field has-addons">
                    <div class="control is-expanded">
                        <textarea class="textarea"
                                  v-model="inputMessage"
                                  @keydown.enter.exact.prevent="sendMessage"
                                  placeholder="输入您的问题，Enter 发送，Shift+Enter 换行"
                                  rows="2"
                                  :disabled="isStreaming"></textarea>
                    </div>
                    <div class="control">
                        <button class="button is-primary"
                                @click="sendMessage"
                                :disabled="isStreaming || !inputMessage.trim()"
                                style="height: 100%">
                            <span v-if="!isStreaming" class="icon"><i class="mdi mdi-send"></i></span>
                            <span v-else class="icon"><i class="mdi mdi-loading mdi-spin"></i></span>
                        </button>
                    </div>
                </div>
            </div>
        </main>
    </div>
</div>
{% endblock %}

{% block vue %}
<script>
var aiChatApp = new Vue({
    el: '#ai-chat-app',
    delimiters: ['{$', '$}'],
    data: {
        sessions: [],
        currentSessionId: null,
        messages: [],
        inputMessage: '',
        isStreaming: false,
        streamContent: '',
        statusText: '检查中...',
        statusClass: 'status-checking',
        currentModel: '',
    },
    mounted: function() {
        this.fetchStatus();
        this.fetchSessions();
    },
    methods: {
        renderMarkdown: function(text) {
            if (!text) return '';
            if (typeof marked !== 'undefined') {
                marked.setOptions({
                    breaks: true,
                    gfm: true,
                });
                return marked.parse(text);
            }
            return text.replace(/\n/g, '<br>');
        },
        fetchSessions: function() {
            var self = this;
            fetch('/ai-chat/api/sessions/', {
                headers: { 'X-Requested-With': 'XMLHttpRequest' }
            }).then(function(r) { return r.json(); })
              .then(function(data) {
                  if (data.code === 0) {
                      self.sessions = data.data;
                  }
              }).catch(function() {});
        },
        fetchStatus: function() {
            var self = this;
            fetch('/ai-chat/api/status/', {
                headers: { 'X-Requested-With': 'XMLHttpRequest' }
            }).then(function(r) { return r.json(); })
              .then(function(data) {
                  if (data.code === 0 && data.data.status === 'online') {
                      self.statusText = data.data.provider + ' / ' + data.data.model;
                      self.statusClass = 'status-online';
                      self.currentModel = data.data.model;
                  } else {
                      self.statusText = '服务未配置';
                      self.statusClass = 'status-offline';
                  }
              }).catch(function() {
                  self.statusText = '连接失败';
                  self.statusClass = 'status-offline';
              });
        },
        newSession: function() {
            this.currentSessionId = null;
            this.messages = [];
            this.scrollToBottom();
        },
        loadSession: function(sessionId) {
            if (this.currentSessionId === sessionId) return;
            var self = this;
            this.currentSessionId = sessionId;
            fetch('/ai-chat/api/session/' + sessionId + '/', {
                headers: { 'X-Requested-With': 'XMLHttpRequest' }
            }).then(function(r) { return r.json(); })
              .then(function(data) {
                  if (data.code === 0) {
                      self.messages = data.data.messages.map(function(m) {
                          m.time = m.create_time;
                          return m;
                      });
                      self.$nextTick(function() { self.scrollToBottom(); });
                  }
              });
        },
        deleteSession: function(sessionId) {
            if (!confirm('确认删除该会话？')) return;
            var self = this;
            fetch('/ai-chat/api/session/delete/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRFToken': getCookie('csrftoken'),
                },
                body: JSON.stringify({ session_id: sessionId })
            }).then(function(r) { return r.json(); })
              .then(function(data) {
                  if (data.code === 0) {
                      self.sessions = self.sessions.filter(function(s) { return s.id !== sessionId; });
                      if (self.currentSessionId === sessionId) {
                          self.newSession();
                      }
                  }
              });
        },
        sendQuick: function(text) {
            this.inputMessage = text;
            this.sendMessage();
        },
        sendMessage: function() {
            var msg = this.inputMessage.trim();
            if (!msg || this.isStreaming) return;
            this.inputMessage = '';

            var self = this;
            self.messages.push({
                role: 'user',
                content: msg,
                time: new Date().toLocaleTimeString()
            });
            self.scrollToBottom();

            self.isStreaming = true;
            self.streamContent = '';

            fetch('/ai-chat/api/chat/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRFToken': getCookie('csrftoken'),
                },
                body: JSON.stringify({
                    message: msg,
                    session_id: self.currentSessionId,
                    stream: true
                })
            }).then(function(response) {
                if (!response.ok) {
                    return response.json().then(function(err) {
                        throw new Error(err.msg || '请求失败');
                    });
                }

                var reader = response.body.getReader();
                var decoder = new TextDecoder();
                var buffer = '';

                function processChunk(result) {
                    if (result.done) return;

                    buffer += decoder.decode(result.value, { stream: true });
                    var lines = buffer.split('\n');
                    buffer = lines.pop() || '';

                    for (var i = 0; i < lines.length; i++) {
                        var line = lines[i].trim();
                        if (!line || !line.startsWith('data: ')) continue;

                        try {
                            var data = JSON.parse(line.substring(6));
                            if (data.type === 'start') {
                                self.currentSessionId = data.session_id;
                            } else if (data.type === 'content') {
                                self.streamContent += data.text;
                                self.scrollToBottom();
                            } else if (data.type === 'done') {
                                self.messages.push({
                                    role: 'assistant',
                                    content: self.streamContent,
                                    time: new Date().toLocaleTimeString()
                                });
                                self.streamContent = '';
                                self.isStreaming = false;
                                self.refreshSessionList();
                            } else if (data.type === 'error') {
                                self.messages.push({
                                    role: 'assistant',
                                    content: '**错误**: ' + data.msg,
                                    time: new Date().toLocaleTimeString()
                                });
                                self.streamContent = '';
                                self.isStreaming = false;
                            }
                        } catch(e) {
                            console.error('Parse error:', e, line);
                        }
                    }

                    return reader.read().then(processChunk);
                }

                return reader.read().then(processChunk);
            }).catch(function(err) {
                self.messages.push({
                    role: 'assistant',
                    content: '**错误**: ' + (err.message || '服务异常，请稍后重试'),
                    time: new Date().toLocaleTimeString()
                });
                self.streamContent = '';
                self.isStreaming = false;
            });
        },
        refreshSessionList: function() {
            var self = this;
            if (!self.currentSessionId) return;
            fetch('/ai-chat/api/session/' + self.currentSessionId + '/', {
                headers: { 'X-Requested-With': 'XMLHttpRequest' }
            }).then(function(r) { return r.json(); })
              .then(function(data) {
                  if (data.code === 0 && data.data.session) {
                      var existing = self.sessions.find(function(s) {
                          return s.id === data.data.session.id;
                      });
                      if (!existing) {
                          self.sessions.unshift(data.data.session);
                      } else {
                          Object.assign(existing, data.data.session);
                      }
                  }
              });
        },
        scrollToBottom: function() {
            this.$nextTick(function() {
                var container = this.$refs.messagesContainer;
                if (container) {
                    container.scrollTop = container.scrollHeight;
                }
            }.bind(this));
        },
        onScroll: function() {}
    }
});

function getCookie(name) {
    var cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        var cookies = document.cookie.split(';');
        for (var i = 0; i < cookies.length; i++) {
            var cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}
</script>
{% endblock %}
```

- [ ] **Step 2: Commit**

```bash
git add templates/ai_chat/chat.html
git commit -m "feat: add AI chat workspace frontend with streaming support"
```

---

### Task 10: Markdown 渲染 + 聊天样式

**Files:**
- Create: `static/js/marked.min.js` (下载 marked.js)
- Create: `static/css/ai-chat.css`

- [ ] **Step 1: 下载 marked.min.js**

```bash
cd /Library/CodeProject/jiadian/static/js
curl -sL https://cdn.jsdelivr.net/npm/marked/marked.min.js -o marked.min.js
```

如果无法下载，从 CDN 复制。备选方案：创建 inline markdown 渲染（已在 chat.html 中做了降级处理 `text.replace(/\n/g, '<br>')`）。

- [ ] **Step 2: 创建 `static/css/ai-chat.css`**

```css
/* ==============================
   AI 智能客服聊天工作台样式
   ============================== */
[v-cloak] { display: none; }

.ai-chat-container {
    height: calc(100vh - 140px);
    min-height: 600px;
    margin: 0 -24px;
}

.ai-chat-layout {
    display: flex;
    height: 100%;
    background: #fff;
    border-radius: 6px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    overflow: hidden;
}

/* ---- 左侧会话栏 ---- */
.ai-chat-sidebar {
    width: 280px;
    min-width: 280px;
    border-right: 1px solid #f0f0f0;
    display: flex;
    flex-direction: column;
    background: #fafafa;
}

.sidebar-header {
    padding: 16px;
}

.sidebar-body {
    flex: 1;
    overflow-y: auto;
    padding: 0 12px;
}

.sidebar-title {
    padding: 0 4px;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

.session-list {
    display: flex;
    flex-direction: column;
    gap: 2px;
}

.session-item {
    display: flex;
    align-items: center;
    padding: 10px 12px;
    border-radius: 6px;
    cursor: pointer;
    transition: background 0.15s;
}

.session-item:hover {
    background: #f0f0f0;
}

.session-item.is-active {
    background: #ebf5ff;
}

.session-item-content {
    flex: 1;
    overflow: hidden;
}

.session-title {
    display: block;
    font-size: 13px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.session-time {
    display: block;
    margin-top: 2px;
}

.session-delete {
    opacity: 0;
    transition: opacity 0.15s;
}

.session-item:hover .session-delete {
    opacity: 1;
}

.sidebar-footer {
    padding: 12px 16px;
    border-top: 1px solid #f0f0f0;
    background: #fff;
}

.ai-status {
    display: flex;
    align-items: center;
    gap: 8px;
}

.status-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    display: inline-block;
}

.status-online { background: #48c774; }
.status-offline { background: #f14668; }
.status-checking { background: #ffd43b; }

/* ---- 主聊天区 ---- */
.ai-chat-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-width: 0;
}

.chat-header {
    padding: 14px 20px;
    border-bottom: 1px solid #f0f0f0;
    background: #fff;
}

.chat-messages {
    flex: 1;
    overflow-y: auto;
    padding: 20px;
    background: #fafafa;
}

.chat-welcome {
    text-align: center;
    padding: 60px 20px;
}

.welcome-icon {
    margin-bottom: 16px;
}

.quick-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
    margin-top: 16px;
}

/* ---- 消息气泡 ---- */
.message-item {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
    animation: messageIn 0.2s ease-out;
}

@keyframes messageIn {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
}

.message-user {
    flex-direction: row-reverse;
}

.message-avatar {
    flex-shrink: 0;
    width: 36px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
}

.message-avatar .icon {
    font-size: 24px;
}

.message-body {
    max-width: 75%;
}

.message-user .message-body {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
}

.message-content {
    padding: 12px 16px;
    border-radius: 12px;
    font-size: 14px;
    line-height: 1.65;
    word-wrap: break-word;
}

.message-user .message-content {
    background: #485fc7;
    color: #fff;
    border-bottom-right-radius: 4px;
}

.message-assistant .message-content {
    background: #fff;
    border: 1px solid #e8e8e8;
    border-bottom-left-radius: 4px;
}

.message-time {
    margin-top: 4px;
    padding: 0 4px;
}

/* ---- Markdown 内容渲染 ---- */
.markdown-body h1 { font-size: 1.4em; margin: 0.6em 0 0.3em; }
.markdown-body h2 { font-size: 1.2em; margin: 0.5em 0 0.25em; }
.markdown-body h3 { font-size: 1.1em; margin: 0.4em 0 0.2em; }
.markdown-body p { margin: 0.4em 0; }
.markdown-body ul, .markdown-body ol { padding-left: 1.5em; margin: 0.3em 0; }
.markdown-body li { margin: 0.15em 0; }
.markdown-body code {
    background: rgba(0,0,0,0.06);
    padding: 2px 6px;
    border-radius: 3px;
    font-size: 0.9em;
}
.markdown-body pre {
    background: #f5f5f5;
    padding: 12px;
    border-radius: 6px;
    overflow-x: auto;
    margin: 0.5em 0;
}
.markdown-body pre code {
    background: none;
    padding: 0;
}
.markdown-body blockquote {
    border-left: 3px solid #485fc7;
    padding-left: 12px;
    margin: 0.5em 0;
    color: #666;
}
.markdown-body table {
    border-collapse: collapse;
    width: 100%;
    margin: 0.5em 0;
    font-size: 13px;
}
.markdown-body th, .markdown-body td {
    border: 1px solid #e0e0e0;
    padding: 8px 10px;
    text-align: left;
}
.markdown-body th {
    background: #f5f5f5;
    font-weight: 600;
}
.markdown-body a {
    color: #485fc7;
    text-decoration: none;
}
.markdown-body a:hover {
    text-decoration: underline;
}
.markdown-body strong { font-weight: 600; }

.message-user .markdown-body a { color: #fff; text-decoration: underline; }
.message-user .markdown-body code { background: rgba(255,255,255,0.2); }
.message-user .markdown-body pre { background: rgba(0,0,0,0.2); }

/* ---- 流式输出指示 ---- */
.streaming-indicator {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 0;
}

.streaming-indicator::after {
    content: '';
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #48c774;
    animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
}

/* ---- 输入区域 ---- */
.chat-input {
    padding: 16px 20px;
    border-top: 1px solid #f0f0f0;
    background: #fff;
}

.chat-input .textarea {
    border-radius: 8px 0 0 8px;
    resize: none;
    font-size: 14px;
}

.chat-input .button {
    border-radius: 0 8px 8px 0;
    min-width: 48px;
}

/* ---- 响应式 ---- */
@media (max-width: 768px) {
    .ai-chat-sidebar {
        display: none;
    }

    .message-body {
        max-width: 90%;
    }
}

/* ---- Dark Mode (可配合 Bulma dark 或自定义) ---- */
@media (prefers-color-scheme: dark) {
    .ai-chat-layout {
        background: #1a1a2e;
    }

    .ai-chat-sidebar {
        background: #16213e;
        border-color: #2a2a4a;
    }

    .chat-header {
        background: #1a1a2e;
        border-color: #2a2a4a;
        color: #eee;
    }

    .chat-messages {
        background: #0f0f23;
    }

    .chat-input {
        background: #1a1a2e;
        border-color: #2a2a4a;
    }

    .session-item:hover {
        background: rgba(255,255,255,0.06);
    }

    .session-item.is-active {
        background: rgba(72, 95, 199, 0.2);
    }

    .message-assistant .message-content {
        background: #1e2a4a;
        border-color: #2a3a5a;
        color: #e0e0e0;
    }

    .markdown-body code {
        background: rgba(255,255,255,0.1);
    }

    .markdown-body pre {
        background: rgba(0,0,0,0.3);
    }

    .markdown-body table th {
        background: rgba(255,255,255,0.08);
    }

    .markdown-body table th, .markdown-body table td {
        border-color: #3a3a5a;
    }

    .sidebar-footer {
        background: #16213e;
        border-color: #2a2a4a;
    }
}
```

- [ ] **Step 3: Commit**

```bash
git add static/js/marked.min.js static/css/ai-chat.css
git commit -m "feat: add markdown renderer and chat styles"
```

---

### Task 11: 初始化 SQL 数据

**Files:**
- Create: `sql/ai_chat_init.sql`

- [ ] **Step 1: 创建 `sql/ai_chat_init.sql`**

```sql
-- =====================================================
-- AI 智能客服 初始化数据
-- 数据库: home_appliances
-- 说明: 仅包含非敏感业务数据
--       AI API Key 等敏感配置请在 Django admin 中手动配置
-- =====================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =====================================================
-- 1. 知识库基础数据
-- =====================================================
INSERT INTO home_appliances.ai_knowledge (id, create_time, update_time, is_delete, category, question, answer, keywords, priority, status) VALUES
(1, NOW(), NOW(), 0, '购物指南', '如何选择适合自己的手机？',
'选择手机建议从以下几个方面考虑：\n\n1. **预算**：确定心理价位\n2. **用途**：日常使用/游戏/拍照\n3. **品牌偏好**：iOS 还是 Android\n4. **关键参数**：处理器性能、内存大小、摄像头、电池容量\n\n如果您告诉我具体需求和预算，我可以为您推荐合适的机型。',
'手机,选购,怎么选,推荐', 10, 1),

(2, NOW(), NOW(), 0, '购物指南', '如何挑选电饭煲？',
'挑选电饭煲主要看以下几点：\n\n1. **容量**：1-2人选3L，3-4人选4L，5人以上选5L\n2. **加热方式**：IH电磁加热 > 底盘加热\n3. **内胆材质**：厚釜/铜釜/铁釜，越厚重越好\n4. **功能**：预约、保温、多种烹饪模式\n\n我们平台有美的、苏泊尔等品牌电饭煲可供选择。',
'电饭煲,选购,怎么选,推荐', 10, 1),

(3, NOW(), NOW(), 0, '购物指南', '蓝牙耳机选购建议',
'蓝牙耳机选购要点：\n\n1. **佩戴方式**：入耳式降噪好，半入耳佩戴舒适，头戴式音质佳\n2. **降噪**：是否需要主动降噪(ANC)\n3. **续航**：单次使用时长 + 充电盒总续航\n4. **音质**：支持高清音频编码(LDAC/AAC等)\n5. **品牌生态**：同品牌手机配套体验更好',
'耳机,蓝牙,选购,怎么选', 10, 1),

(4, NOW(), NOW(), 0, '购物指南', '笔记本电脑选购要点',
'选购笔记本电脑建议关注：\n\n1. **用途定位**：办公轻薄本 vs 游戏性能本\n2. **处理器**：Intel i5/i7/i9 或 AMD R5/R7/R9\n3. **内存**：16GB 起步\n4. **硬盘**：512GB SSD 起步\n5. **显卡**：集成显卡（办公）或独立显卡（游戏/设计）\n6. **屏幕**：尺寸、分辨率、刷新率',
'笔记本,电脑,选购,怎么选', 10, 1),

(5, NOW(), NOW(), 0, '售后服务', '商品有质量问题怎么办？',
'如果收到商品有质量问题：\n\n1. **7天内**：可以申请无理由退换货\n2. **15天内**：可以申请换货或维修\n3. **保修期内**：联系官方售后维修\n\n具体请查看商品详情页的售后政策，或联系我们的客服。系统已记录您的购买订单作为售后凭证。',
'质量,问题,退货,换货,维修,售后', 8, 1),

(6, NOW(), NOW(), 0, '售后服务', '如何查询物流信息？',
'您可以通过以下方式查询物流：\n\n1. 登录账号 -> 我的订单 -> 查看物流\n2. 使用订单号在快递公司官网查询\n3. 发货后我们会短信通知您快递单号\n\n如果长时间未更新物流，请联系客服协助查询。',
'物流,快递,发货,查询', 8, 1),

(7, NOW(), NOW(), 0, '支付相关', '支持哪些支付方式？',
'我们支持以下支付方式：\n\n- 支付宝\n- 微信支付\n- 余额支付\n- 货到付款（部分地区支持）\n\n建议使用在线支付，支付后订单自动确认，发货更快。',
'支付,付款,支付宝,微信', 7, 1),

(8, NOW(), NOW(), 0, '支付相关', '如何退款？',
'退款流程：\n\n1. 在"我的订单"中申请退款/退货\n2. 商家审核（通常24小时内）\n3. 审核通过后，退款按原支付方式退回\n   - 支付宝/微信：1-3个工作日到账\n   - 余额支付：即时到账\n\n如有问题可随时联系客服。',
'退款,退货,申请', 7, 1),

(9, NOW(), NOW(), 0, '商品咨询', '华为 Mate 40 Pro 值得买吗？',
'华为 Mate 40 Pro 是一款非常出色的旗舰手机：\n\n**优点**：\n- 麒麟9000旗舰处理器，性能强劲\n- 超感知徕卡影像系统，拍照出色\n- 88°超曲环幕屏，视觉震撼\n- 4400mAh电池 + 66W快充\n\n**适合人群**：追求商务旗舰体验、重视拍照的用户。\n\n我们平台有现货，可以下单购买。',
'Mate40,华为,mate,值得,好不好', 6, 1),

(10, NOW(), NOW(), 0, '商品咨询', '笔记本电脑哪款性价比高？',
'根据当前销量和评价，推荐以下高性价比笔记本：\n\n1. **MateBook D14**：华为生态、轻薄便携、适合办公学习\n2. **联想拯救者系列**：游戏性能强劲、散热优秀\n3. **戴尔灵越系列**：大屏办公、稳定可靠\n\n具体哪款更适合您，可以告诉我您的预算和主要用途。',
'笔记本,性价比,推荐,电脑', 6, 1),

(11, NOW(), NOW(), 0, '配送说明', '配送范围和时效？',
'配送政策：\n\n- 全国大部分地区包邮（偏远地区可能加收运费）\n- 下单后24小时内发货\n- 一线城市：1-2天送达\n- 二三线城市：2-4天送达\n- 偏远地区：5-7天送达\n\n具体时效以实际物流为准。',
'配送,快递,时效,包邮', 5, 1),

(12, NOW(), NOW(), 0, '配送说明', '商品包装是否安全？',
'所有商品发货前都经过严格检验和安全包装：\n\n- 电子产品使用防震气泡膜 + 加固纸箱\n- 易碎品额外增加缓冲材料\n- 运输过程中造成的损坏由我们承担\n\n收到包裹时请先检查外包装是否完好，如有破损可拒收。',
'包装,安全,检查', 5, 1);

-- =====================================================
-- 2. 推荐策略基础数据
-- =====================================================
INSERT INTO home_appliances.ai_recommend_rule (id, create_time, update_time, is_delete, name, rule_type, config, priority, is_active) VALUES
(1, NOW(), NOW(), 0, '优先推荐热销商品', 'hot', '{"sort_by": "sales", "limit": 5}', 10, 1),
(2, NOW(), NOW(), 0, '新品优先策略', 'new', '{"days": 30, "limit": 3}', 8, 1),
(3, NOW(), NOW(), 0, '智能设备优先', 'category', '{"category_id": 1, "limit": 5}', 7, 1),
(4, NOW(), NOW(), 0, '中价位优先（100-3000元）', 'price_range', '{"min_price": 100, "max_price": 3000, "limit": 5}', 6, 1),
(5, NOW(), NOW(), 0, '高性价比商品', 'keyword', '{"keywords": ["性价比", "热销", "推荐"], "limit": 5}', 5, 1);

-- =====================================================
-- 完成
-- =====================================================
SET FOREIGN_KEY_CHECKS = 1;
```

- [ ] **Step 2: Commit**

```bash
git add sql/ai_chat_init.sql
git commit -m "feat: add AI chat initialization SQL data"
```

---

### Task 12: 环境变量配置（docker-compose）

**Files:**
- Modify: `docker-compose.yml`

- [ ] **Step 1: 在 docker-compose.yml 中添加 AI 环境变量说明**

在 `x-app-env` 块中添加注释：

```yaml
x-app-env: &app-env
  DJANGO_DEBUG: "1"
  DJANGO_ALLOWED_HOSTS: "localhost,127.0.0.1,0.0.0.0"
  # ... existing vars ...
  # AI 配置（API Key 请在 Django admin 中设置，此处仅为可选默认值）
  # AI_DEFAULT_PROVIDER: "openai"
```

（AI API Key 不写入环境变量文件，仅在 Django admin 管理）

- [ ] **Step 2: Commit**

```bash
git add docker-compose.yml
git commit -m "chore: add AI env var placeholder in docker-compose"
```

---

### Task 13: 运行 Django Migration

- [ ] **Step 1: 生成并运行 migration**

```bash
python manage.py makemigrations ai_chat
python manage.py migrate ai_chat
```

- [ ] **Step 2: 执行初始化 SQL**

```bash
mysql -u root -p home_appliances < sql/ai_chat_init.sql
```

---

### Task 14: 验证与自检

- [ ] **Step 1: 启动 Django 服务**

```bash
python manage.py runserver
```

- [ ] **Step 2: 验证 Django admin 可访问**

访问 `http://localhost:8000/admin/`，确认 AI 相关模型出现。

- [ ] **Step 3: 在 admin 中配置 AI 供应商**

在 Django admin -> AI供应商配置 -> 添加：
- 供应商：OpenAI
- API Key：填写真实 key
- 默认模型：gpt-4o
- 启用：是

- [ ] **Step 4: 验证聊天页面可访问**

访问 `http://localhost:8000/ai-chat/`，确认页面加载正常。

- [ ] **Step 5: 验证 Markdown 渲染**

发送一条包含标题、粗体、列表的测试消息，确认前端正确渲染。

- [ ] **Step 6: 验证流式输出**

确认 AI 回复逐字显示（SSE 流式效果）。

- [ ] **Step 7: 验证原有功能未破坏**

访问首页、商品列表、商品详情、购物车等页面，确认正常。

---

## Mock 说明

本方案不包含 Mock。AI 调用链需要真实配置：

1. 在 Django admin 中添加 `AIProvider` 记录（至少一个供应商的 API Key）
2. 若未配置任何供应商，API 返回 503 状态码，前端显示"服务未配置"
3. `marked.js` 若 CDN 不可用，前端已做降级：`text.replace(/\n/g, '<br>')`

唯一无法自动完成的部分：**用户需在 Django admin 手动输入 AI API Key**。这是安全设计，不是缺陷。
