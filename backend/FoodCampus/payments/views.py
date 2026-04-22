from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
import razorpay
from django.conf import settings
import os
from orders.models import Order
from .models import Payment
from .serializers import PaymentSerializer
import hmac
import hashlib

# Initialize Razorpay client
razorpay_client = razorpay.Client(
    auth=(
        os.getenv('RAZORPAY_KEY_ID'),
        os.getenv('RAZORPAY_KEY_SECRET')
    )
)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_razorpay_order(request):
    """
    Create Razorpay order when student clicks Pay Online
    """
    try:
        order_id = request.data.get('order_id')
        
        if not order_id:
            return Response(
                {'error': 'order_id is required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get order from database
        try:
            order = Order.objects.get(id=order_id, user=request.user)
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Calculate amount in paise (Razorpay uses smallest currency unit)
        # FIXED: Using total_price instead of total_amount
        amount_in_paise = int(float(order.total_price) * 100)
        
        # Create Razorpay order
        razorpay_order = razorpay_client.order.create({
            'amount': amount_in_paise,
            'currency': 'INR',
            'receipt': f'order_{order.order_number}',
            'payment_capture': 1
        })
        
        # Save Razorpay order ID to our order
        order.razorpay_order_id = razorpay_order['id']
        order.save()
        
        # Return response to frontend
        return Response({
            'razorpay_order_id': razorpay_order['id'],
            'razorpay_key_id': os.getenv('RAZORPAY_KEY_ID'),
            'amount': amount_in_paise,
            'currency': 'INR',
            'order_number': order.order_number,
            'user_name': request.user.get_full_name() or request.user.username,
            'user_email': request.user.email,
            'user_contact': request.user.phone_number or '',
        }, status=status.HTTP_200_OK)
        
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_razorpay_payment(request):
    """
    Verify payment signature - CRITICAL FOR SECURITY
    """
    try:
        razorpay_order_id = request.data.get('razorpay_order_id')
        razorpay_payment_id = request.data.get('razorpay_payment_id')
        razorpay_signature = request.data.get('razorpay_signature')
        
        if not all([razorpay_order_id, razorpay_payment_id, razorpay_signature]):
            return Response(
                {'error': 'Missing payment details'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Get order
        try:
            order = Order.objects.get(
                razorpay_order_id=razorpay_order_id,
                user=request.user
            )
        except Order.DoesNotExist:
            return Response(
                {'error': 'Order not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # VERIFY SIGNATURE (SECURITY)
        razorpay_secret = os.getenv('RAZORPAY_KEY_SECRET')
        if not razorpay_secret:
            return Response({'error': 'Payment configuration error'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        generated_signature = hmac.new(
            razorpay_secret.encode(),
            f"{razorpay_order_id}|{razorpay_payment_id}".encode(),
            hashlib.sha256
        ).hexdigest()
        
        if generated_signature == razorpay_signature:
            # Payment is genuine!
            order.razorpay_payment_id = razorpay_payment_id
            order.payment_status = 'PAID'
            order.payment_method = 'ONLINE'
            order.save()
            
            # Create payment record
            Payment.objects.create(
                user=request.user,
                order=order,
                amount=order.total_price,
                razorpay_order_id=razorpay_order_id,
                razorpay_payment_id=razorpay_payment_id,
                razorpay_signature=razorpay_signature,
                transaction_id=razorpay_payment_id,
                status='COMPLETED',
                payment_method='RAZORPAY'
            )
            
            return Response({
                'status': 'success',
                'message': 'Payment verified successfully',
                'order_id': order.id,
                'order_number': order.order_number
            }, status=status.HTTP_200_OK)
        else:
            # Payment verification failed!
            order.payment_status = 'FAILED'
            order.save()
            
            return Response({
                'status': 'failed',
                'message': 'Payment verification failed'
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_payments(request):
    """
    Get all payments for current user
    """
    try:
        if request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN':
            # Admin can see all payments
            payments = Payment.objects.select_related('user', 'order').all()
        else:
            # Users see only their payments
            payments = Payment.objects.select_related('user', 'order').filter(user=request.user)
        
        serializer = PaymentSerializer(payments, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_payment(request, id):
    """
    Get single payment details
    """
    try:
        payment = Payment.objects.get(id=id, user=request.user)
        serializer = PaymentSerializer(payment)
        return Response(serializer.data, status=status.HTTP_200_OK)
    except Payment.DoesNotExist:
        return Response(
            {'error': 'Payment not found'},
            status=status.HTTP_404_NOT_FOUND
        )
    except Exception as e:
        return Response(
            {'error': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )