from django.urls import path
from . import views

urlpatterns = [
    path('', views.tracking_list_create, name='tracking_list_create'),
    path('<int:id>/', views.tracking_detail, name='tracking_detail'),
]