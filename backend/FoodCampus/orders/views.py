from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from .models import Order
from .serializers import OrderSerializer

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def order_list_create(request):

    if request.method == 'GET':
        if getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser:
            orders = Order.objects.prefetch_related('items', 'items__menu_item').select_related('shop', 'user').all()
        elif getattr(request.user, 'role', '') == 'SHOPKEEPER':
            orders = Order.objects.prefetch_related('items', 'items__menu_item').select_related('shop', 'user').filter(shop__owner=request.user)
        else:
            orders = Order.objects.prefetch_related('items', 'items__menu_item').select_related('shop', 'user').filter(user=request.user)
            
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        try:
            items_data = request.data.get('items', [])
            serializer = OrderSerializer(data=request.data, context={'request': request, 'items_data': items_data})
            if serializer.is_valid():
                order = serializer.save()
                return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
            
            # Flatten errors for the frontend
            error_msg = "Validation failed"
            if serializer.errors:
                for field, errors in serializer.errors.items():
                    if isinstance(errors, list) and errors:
                        error_msg = f"{field}: {errors[0]}"
                    elif isinstance(errors, dict):
                        error_msg = f"{field}: {str(errors)}"
                    break

            return Response({"error": error_msg, "details": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e:
            return Response({"error": f"Internal Error: {str(e)}"}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def order_detail(request, id):

    try:
        order = Order.objects.prefetch_related('items', 'items__menu_item').select_related('shop', 'user').get(id=id)
    except Order.DoesNotExist:
        return Response({"error": "Order not found"}, status=404)
        
    # Check permissions
    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    is_owner = getattr(request.user, 'role', '') == 'SHOPKEEPER' and order.shop.owner == request.user
    if not is_admin and not is_owner and order.user != request.user:
        return Response({"error": "You do not have permission to access this order"}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        serializer = OrderSerializer(order)
        return Response(serializer.data)

    elif request.method == 'PUT':
        if not is_admin:
            return Response({"error": "Only admins can modify orders directly"}, status=status.HTTP_403_FORBIDDEN)
            
        serializer = OrderSerializer(order, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    elif request.method == 'DELETE':
        if not is_admin:
            return Response({"error": "Only admins can delete orders"}, status=status.HTTP_403_FORBIDDEN)
            
        order.delete()
        return Response({"message": "Order deleted"}, status=204)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_order_status(request, id):
    """Update only the status of an order"""
    try:
        order = Order.objects.get(id=id)
    except Order.DoesNotExist:
        return Response({"error": "Order not found"}, status=404)
        
    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    is_owner = getattr(request.user, 'role', '') == 'SHOPKEEPER' and order.shop.owner == request.user
    
    if not (is_admin or is_owner):
         return Response({"error": "Only admins or the shop owner can update order status"}, status=status.HTTP_403_FORBIDDEN)
    
    status_value = request.data.get('status')
    if status_value not in dict(Order.STATUS_CHOICES):
        return Response({"error": "Invalid status"}, status=400)
    
    order.status = status_value
    order.save()
    
    serializer = OrderSerializer(order)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancel_order(request, id):
    """Cancel an order (only if in PLACED status)"""
    try:
        order = Order.objects.get(id=id)
    except Order.DoesNotExist:
        return Response({"error": "Order not found"}, status=404)
        
    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    if not is_admin and order.user != request.user:
        return Response({"error": "You do not have permission to access this order"}, status=status.HTTP_403_FORBIDDEN)
    
    if order.status in ['OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']:
        return Response({"error": "Cannot cancel order at this stage. Please contact support."}, status=400)
    
    order.status = 'CANCELLED'
    order.save()

    # Cascade cancellation to delivery assignment and free up agent
    try:
        assignment = getattr(order, 'delivery_assignment', None)
        if assignment and assignment.status not in ['delivered', 'failed']:
            assignment.status = 'failed'
            assignment.notes = 'Cancelled by customer'
            assignment.save(update_fields=['status', 'notes'])
            
            # Free up the agent if they were busy with this order
            if assignment.agent and assignment.agent.status == 'busy':
                assignment.agent.status = 'available'
                assignment.agent.save(update_fields=['status'])
    except Exception:
        pass
    
    serializer = OrderSerializer(order)
    return Response(serializer.data)
