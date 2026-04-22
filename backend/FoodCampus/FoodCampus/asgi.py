"""
ASGI config for FoodCampus project.
"""

import os
from django.core.asgi import get_asgi_application
from channels.routing import ProtocolTypeRouter, URLRouter
from channels.auth import AuthMiddlewareStack
from channels.security.websocket import AllowedHostsOriginValidator

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'FoodCampus.settings')

django_asgi_app = get_asgi_application()

# Import routing after Django is initialized
try:
    from tracking import routing as tracking_routing
    websocket_urlpatterns = tracking_routing.websocket_urlpatterns
except:
    websocket_urlpatterns = []

application = ProtocolTypeRouter({
    "http": django_asgi_app,
    "websocket": AllowedHostsOriginValidator(
        AuthMiddlewareStack(
            URLRouter(websocket_urlpatterns)
        )
    ),
})
