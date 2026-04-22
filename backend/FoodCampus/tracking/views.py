from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from .models import DeliveryTracking
from .serializers import DeliveryTrackingSerializer
from orders.models import Order
from delivery.models import AgentOrderAssignment

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def tracking_list_create(request):

    if request.method == 'GET':
        order_id = request.query_params.get('order')
        
        is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
        
        # Base query optimized
        queryset = DeliveryTracking.objects.select_related('delivery_agent')
        
        if order_id:
            queryset = queryset.filter(order_id=order_id)
            
        if not is_admin:
            # Users can only see tracking for their own orders
            if getattr(request.user, 'role', '') == 'STUDENT':
                queryset = queryset.filter(order__user=request.user)
            # Agents can only see tracking for their assigned deliveries
            elif getattr(request.user, 'role', '') == 'DELIVERY_AGENT':
                assignments = AgentOrderAssignment.objects.filter(agent__user=request.user).values_list('order_id', flat=True)
                queryset = queryset.filter(order_id__in=assignments)
                
        serializer = DeliveryTrackingSerializer(queryset, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        # Only delivery agents can post tracking updates
        if getattr(request.user, 'role', '') != 'DELIVERY_AGENT':
            return Response({"error": "Only delivery agents can post location updates"}, status=status.HTTP_403_FORBIDDEN)
            
        order_id = request.data.get('order')
        if not order_id:
            return Response({"error": "Order ID is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        # Verify this agent is actually assigned to this order
        is_assigned = AgentOrderAssignment.objects.filter(
            agent__user=request.user,
            order_id=order_id,
            status__in=['assigned', 'accepted', 'picked_up', 'out_for_delivery']
        ).exists()
        
        if not is_assigned:
            return Response({"error": "You are not assigned to this active order"}, status=status.HTTP_403_FORBIDDEN)
            
        # Hardcode the agent ID for security
        data = request.data.copy()
        data['delivery_agent'] = request.user.id
        
        serializer = DeliveryTrackingSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def tracking_detail(request, id):

    try:
        deliverytracking = DeliveryTracking.objects.select_related('delivery_agent', 'order').get(id=id)
    except DeliveryTracking.DoesNotExist:
        return Response({"error": "DeliveryTracking not found"}, status=status.HTTP_404_NOT_FOUND)
        
    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    
    # Permission read check
    if not is_admin:
        if getattr(request.user, 'role', '') == 'STUDENT' and deliverytracking.order.user != request.user:
            return Response({"error": "You don't have permission to view this tracking point"}, status=status.HTTP_403_FORBIDDEN)
        elif getattr(request.user, 'role', '') == 'DELIVERY_AGENT' and deliverytracking.delivery_agent != request.user:
            return Response({"error": "You don't have permission to view this tracking point"}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'GET':
        serializer = DeliveryTrackingSerializer(deliverytracking)
        return Response(serializer.data)

    # Only admins can manually modify/delete individual tracking points
    if not is_admin:
         return Response({"error": "Only admins can modify tracking logs"}, status=status.HTTP_403_FORBIDDEN)

    if request.method == 'PUT':
        serializer = DeliveryTrackingSerializer(deliverytracking, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        deliverytracking.delete()
        return Response({"message": "DeliveryTracking deleted"}, status=status.HTTP_204_NO_CONTENT)
