from django.urls import path
from . import views

urlpatterns = [
    path('', views.foodcourt_list_create, name='foodcourt_list_create'),
    path('<int:id>/', views.foodcourt_detail, name='foodcourt_detail'),
    path('admin/stats/', views.get_admin_dashboard_stats, name='admin_stats'),
]