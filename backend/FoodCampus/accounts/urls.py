from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('me/', views.get_current_user, name='me'),
    path('profile/update/', views.profile_update, name='profile_update'),
    path('list/', views.user_list_create, name='user_list_create'),
    path('<int:id>/', views.user_detail, name='user_detail'),
    # Delivery addresses
    path('addresses/', views.address_list_create, name='address_list_create'),
    path('addresses/<int:pk>/', views.address_detail, name='address_detail'),
    path('addresses/<int:pk>/set-default/', views.address_set_default, name='address_set_default'),
    # Favourites
    path('favourites/', views.favourite_list_create, name='favourite_list_create'),
    path('favourites/<int:pk>/', views.favourite_delete, name='favourite_delete'),
    
    # Notifications
    path('notifications/', views.notification_list, name='notification_list'),
    path('notifications/<int:pk>/mark-read/', views.notification_mark_read, name='notification_mark_read'),
    path('notifications/mark-all-read/', views.notification_mark_all_read, name='notification_mark_all_read'),
]
