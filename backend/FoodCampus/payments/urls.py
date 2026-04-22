from django.urls import path
from .views import (
    create_razorpay_order,
    verify_razorpay_payment,
    get_payments,
    get_payment
)

urlpatterns = [
    path('create-order/', create_razorpay_order, name='create_razorpay_order'),
    path('verify-payment/', verify_razorpay_payment, name='verify_razorpay_payment'),
    path('list/', get_payments, name='get_payments'),
    path('<int:id>/', get_payment, name='get_payment'),
]