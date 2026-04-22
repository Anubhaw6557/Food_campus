from django.contrib import admin
from django.urls import path, include
from django.middleware.csrf import get_token
from django.http import JsonResponse
from django.conf import settings
from django.conf.urls.static import static
from foodcourts import views as foodcourts_views

admin.site.site_header = "Food Campus Admin"
admin.site.site_title = "Food Campus Admin Portal"
admin.site.index_title = "Welcome to Food Campus Admin Portal"

def csrf_token_view(request):
    """GET /api/csrf/ — forces Django to set the csrftoken cookie so frontend PATCH/POST/DELETE work"""
    token = get_token(request)
    return JsonResponse({"csrfToken": token})

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', foodcourts_views.home, name='home'),
    
    path('api/', include([
        path('csrf/', csrf_token_view, name='csrf_token'),  # ✅ CSRF bootstrap endpoint
        path('users/', include('accounts.urls')),
        path('foodcourts/', include('foodcourts.urls')),
        path('shops/', include('shops.urls')),
        path('menu/', include('menu.urls')),
        path('orders/', include('orders.urls')),
        path('tracking/', include('tracking.urls')),
        path('payments/', include('payments.urls')),
        path('delivery/', include('delivery.urls')),    
    ])),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)