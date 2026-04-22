"""
WebSocket URL routing for the tracking app.
This file is required by asgi.py for WebSocket connections.
"""

from django.urls import path
# from . import consumers  # Uncomment when you create a consumers.py with WebSocket handlers

# Define WebSocket URL patterns here
websocket_urlpatterns = [
    # Example: path('ws/order/<int:order_id>/', consumers.OrderTrackingConsumer.as_asgi()),
    # Add your WebSocket consumer paths here when ready
]
