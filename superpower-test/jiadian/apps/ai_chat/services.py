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
