from django.urls import path
from . import views

urlpatterns = [
    path('popular/', views.get_popular_items, name='popular-items'),
    path('review/', views.create_review, name='create-review'),

    path('ajax/shops/', views.get_shops, name='ajax_get_shops'),
    path('', views.menu_list_create, name='menu_list_create'),
    path('<int:id>/', views.menu_detail, name='menu_detail'),
]