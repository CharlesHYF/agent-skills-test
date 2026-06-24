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
