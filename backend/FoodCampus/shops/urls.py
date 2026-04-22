from django.urls import path
from . import views

urlpatterns = [
    path('', views.shop_list_create, name='shop_list_create'),
    path('<int:id>/', views.shop_detail, name='shop_detail'),
    path('<int:id>/reviews/', views.get_shop_reviews, name='shop_reviews'),
    path('<int:id>/toggle/', views.toggle_shop_status, name='toggle_shop_status'), 
]
