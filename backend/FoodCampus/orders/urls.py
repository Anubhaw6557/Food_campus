from django.urls import path
from . import views

urlpatterns = [
    path('', views.order_list_create, name='order_list_create'),
    path('<int:id>/', views.order_detail, name='order_detail'),
    path('<int:id>/status/', views.update_order_status, name='update_order_status'),  # ✅ ADD
    path('<int:id>/cancel/', views.cancel_order, name='cancel_order'),
]