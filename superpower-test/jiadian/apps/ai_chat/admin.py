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
