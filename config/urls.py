from django.contrib import admin
from django.urls import path, include
from django.conf.urls.static import static
from config import settings
from bskm.views import account_manage

urlpatterns = [
    path("admin/", admin.site.urls),
    path('', include('bskm.urls')),
    path('accounts/', include('allauth.urls')),
    path('accounts/manage', account_manage, name='account_manage'),
    path('captcha/', include('captcha.urls')),
    path('markdownx/', include('markdownx.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
