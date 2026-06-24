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
