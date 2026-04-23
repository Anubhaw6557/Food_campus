from django.shortcuts import get_object_or_404
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from rest_framework.response import Response
from rest_framework import status
from django.utils import timezone
import random
from orders.models import Order
from accounts.models import Notification
from .models import DeliveryAgent, AgentOrderAssignment, AgentEarnings
from .serializers import DeliveryAgentSerializer, AgentOrderAssignmentSerializer, AgentEarningsSerializer

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_agents(request):
    if getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser:
        agents = DeliveryAgent.objects.select_related('user').all()
    else:
        # A student only sees agents currently assigned to their active orders
        assignments = AgentOrderAssignment.objects.filter(order__user=request.user).values_list('agent_id', flat=True)
        agents = DeliveryAgent.objects.select_related('user').filter(id__in=assignments)
        
    serializer = DeliveryAgentSerializer(agents, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_agent(request, pk):
    agent = get_object_or_404(DeliveryAgent.objects.select_related('user'), pk=pk)
    serializer = DeliveryAgentSerializer(agent)
    return Response(serializer.data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_agent_status(request, pk):
    agent = get_object_or_404(DeliveryAgent, pk=pk)
    
    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    if not is_admin and request.user != agent.user:
        return Response({"error": "You can only update your own status"}, status=status.HTTP_403_FORBIDDEN)
        
    data = request.data
    agent.status = data.get('status', agent.status)
    agent.save()

    return Response({
        "message": "Agent status updated successfully"
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def assign_order(request):
    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    if not is_admin:
        return Response({"error": "Only admins can assign orders"}, status=status.HTTP_403_FORBIDDEN)
        
    data = request.data
    agent = get_object_or_404(DeliveryAgent, id=data.get('agent_id'))
    
    if agent.status != 'available':
        return Response({"error": "Agent is currently not available"}, status=status.HTTP_400_BAD_REQUEST)
        
    order_id = data.get('order_id')
    order = get_object_or_404(Order, id=order_id)
    
    # Generate a random 6-digit OTP
    otp = str(random.randint(100000, 999999))
    
    assignment = AgentOrderAssignment.objects.create(
        agent=agent,
        order=order,
        customer_otp=otp
    )
    
    # Mark agent as busy and order as ACCEPTED by agent logic (or keep as PLACED depending on your flow)
    agent.status = 'busy'
    agent.save()
    
    order.delivery_agent = agent.user
    order.save()
    
    serializer = AgentOrderAssignmentSerializer(assignment)

    return Response({
        "message": "Order assigned successfully",
        "assignment": serializer.data
    })


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_assignment_status(request, pk):
    assignment = get_object_or_404(AgentOrderAssignment.objects.select_related('order', 'agent'), pk=pk)
    
    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    if not is_admin and request.user != assignment.agent.user:
         return Response({"error": "You can only update your own assignments"}, status=status.HTTP_403_FORBIDDEN)
         
    data = request.data
    new_status = data.get('status', assignment.status)
    if isinstance(new_status, str):
        new_status = new_status.lower()
    
    # Verify OTP if marking as delivered
    if new_status == 'delivered' and assignment.status != 'delivered':
        provided_otp = data.get('otp')
        if provided_otp != assignment.customer_otp:
            return Response({"error": "Invalid OTP"}, status=status.HTTP_400_BAD_REQUEST)
            
    assignment.status = new_status
    
    now = timezone.now()
    # Statuses that are already past vendor-preparation — do NOT regress these
    ADVANCED_STATUSES = {'READY', 'PICKED', 'OUT_FOR_DELIVERY', 'DELIVERED'}

    if new_status == 'accepted' and not assignment.accepted_at:
        assignment.accepted_at = now
        # Only move to ACCEPTED if the order hasn't been prepared yet.
        # If vendor already marked it READY, keep it READY so the agent's
        # "Confirm Pickup" button immediately appears.
        if assignment.order.status not in ADVANCED_STATUSES:
            assignment.order.status = 'ACCEPTED'
        # Make sure agent is marked busy
        if assignment.agent and assignment.agent.status != 'busy':
            assignment.agent.status = 'busy'
            assignment.agent.save(update_fields=['status'])

        # Create Notification
        Notification.objects.create(
            user=assignment.order.user,
            title="Order Accepted!",
            message=f"Agent {assignment.agent.user.first_name or assignment.agent.user.username} is assigned to pick up your order."
        )
    elif new_status == 'preparing':
        assignment.order.status = 'PREPARING'
    elif new_status == 'ready_for_pickup':
        assignment.order.status = 'READY'
    elif new_status == 'rejected':
        # Free up the agent if they reject
        if assignment.agent:
            assignment.agent.status = 'available'
            assignment.agent.save(update_fields=['status'])
        # Reset order delivery agent linkage
        assignment.order.delivery_agent = None
        assignment.order.status = 'PLACED'
    elif new_status == 'picked_up' and not assignment.picked_up_at:
        assignment.picked_up_at = now
        assignment.order.status = 'PICKED'
    elif new_status == 'out_for_delivery':
        assignment.order.status = 'OUT_FOR_DELIVERY'
    elif new_status == 'delivered' and not assignment.delivered_at:
        assignment.delivered_at = now
        assignment.order.status = 'DELIVERED'
        # Free up the agent
        assignment.agent.status = 'available'
        assignment.agent.total_deliveries += 1
        assignment.agent.save()
        
        # Calculate Earnings (basic logic)
        base = 20.00
        bonus = 0.00
        if assignment.order.total_price > 500:
            bonus = 10.00
        total = base + bonus
        
        AgentEarnings.objects.create(
            agent=assignment.agent,
            assignment=assignment,
            base_amount=base,
            bonus_amount=bonus,
            total_amount=total
        )
        
    assignment.order.save()
    assignment.save()

    serializer = AgentOrderAssignmentSerializer(assignment)

    return Response({
        "message": "Assignment status updated",
        "assignment": serializer.data
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_agent_dashboard(request):
    agent = get_object_or_404(DeliveryAgent, user=request.user)
    
    # Today's stats
    today = timezone.now().date()
    from django.db.models import Sum
    earnings_query = AgentEarnings.objects.filter(agent=agent, created_at__date=today).aggregate(total=Sum('total_amount'))
    total_today = earnings_query['total'] or 0
    
    deliveries_today = AgentOrderAssignment.objects.filter(
        agent=agent, 
        status='delivered',
        delivered_at__date=today
    ).count()
    
    # Active assignments
    active_assignments = AgentOrderAssignment.objects.filter(
        agent=agent,
        status__in=['accepted', 'picked_up']
    ).select_related('order', 'order__shop')
    
    serializer = AgentOrderAssignmentSerializer(active_assignments, many=True)
    
    return Response({
        "agent": DeliveryAgentSerializer(agent).data,
        "stats": {
            "today_earnings": total_today,
            "today_deliveries": deliveries_today,
            "rating": agent.rating,
            "online_time": "--h --m"
        },
        "active_deliveries": serializer.data
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_agent_assignments(request):
    """List of assignments. Filter by status via query param."""
    status_filter = request.query_params.get('status')
    
    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    
    # Base queryset
    queryset = AgentOrderAssignment.objects.select_related('order', 'order__shop', 'order__user').order_by('-assigned_at')
    
    if not is_admin:
        # If not admin, restrict to logged-in agent's assignments
        try:
            agent = DeliveryAgent.objects.get(user=request.user)
            queryset = queryset.filter(agent=agent)
        except DeliveryAgent.DoesNotExist:
            return Response({"error": "Agent profile not found"}, status=status.HTTP_404_NOT_FOUND)
            
    if status_filter:
        queryset = queryset.filter(status=status_filter.lower())
        
    serializer = AgentOrderAssignmentSerializer(queryset, many=True)
    return Response(serializer.data)

@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_agent_location(request, pk):
    """Update agent's current coordinates"""
    agent = get_object_or_404(DeliveryAgent, pk=pk)
    
    # Check permission
    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    if not is_admin and request.user != agent.user:
        return Response({"error": "You can only update your own location"}, status=status.HTTP_403_FORBIDDEN)
        
    lat = request.data.get('latitude')
    lon = request.data.get('longitude')
    
    if lat is not None:
        agent.current_latitude = lat
    if lon is not None:
        agent.current_longitude = lon
        
    agent.save()
    return Response({"message": "Location updated", "latitude": agent.current_latitude, "longitude": agent.current_longitude})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_agent_history(request):
    agent = get_object_or_404(DeliveryAgent, user=request.user)
    assignments = AgentOrderAssignment.objects.filter(agent=agent).order_by('-assigned_at')
    serializer = AgentOrderAssignmentSerializer(assignments, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_agent_earnings(request):
    agent = get_object_or_404(DeliveryAgent, user=request.user)
    earnings = AgentEarnings.objects.filter(agent=agent).order_by('-created_at')
    serializer = AgentEarningsSerializer(earnings, many=True)
    return Response(serializer.data)


# ─────────────────────────────────────────────────────────────────────────────
# "Me" shortcuts — resolves logged-in agent without needing a PK in the URL
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_my_status(request):
    """GET /api/delivery/agents/me/status/ — returns current agent status"""
    try:
        agent = DeliveryAgent.objects.get(user=request.user)
    except DeliveryAgent.DoesNotExist:
        return Response({"error": "No agent profile found for this user"}, status=status.HTTP_404_NOT_FOUND)

    from django.db.models import Sum
    today = timezone.now().date()
    today_earnings = AgentEarnings.objects.filter(
        agent=agent, created_at__date=today
    ).aggregate(total=Sum('total_amount'))['total'] or 0

    active_count = AgentOrderAssignment.objects.filter(
        agent=agent, status__in=['accepted', 'picked_up']
    ).count()

    return Response({
        "id": agent.id,
        "status": agent.status,
        "active_deliveries": active_count,
        "today_earnings": today_earnings,
        "rating": agent.rating,
    })


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def update_my_status(request):
    """PATCH /api/delivery/agents/me/update-status/ — update current agent status"""
    try:
        agent = DeliveryAgent.objects.get(user=request.user)
    except DeliveryAgent.DoesNotExist:
        return Response({"error": "No agent profile found for this user"}, status=status.HTTP_404_NOT_FOUND)

    new_status = request.data.get('status')
    if new_status not in ['available', 'busy', 'offline']:
        return Response({"error": "Invalid status. Must be 'available', 'busy', or 'offline'"}, status=status.HTTP_400_BAD_REQUEST)

    agent.status = new_status
    agent.save()
    return Response({"message": "Status updated", "status": agent.status})


# ─────────────────────────────────────────────────────────────────────────────
# Assignment detail & live location
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_assignment_detail(request, pk):
    """GET /api/delivery/assignments/<pk>/ — single assignment detail"""
    assignment = get_object_or_404(
        AgentOrderAssignment.objects.select_related('order', 'order__shop', 'order__user', 'agent'),
        pk=pk
    )

    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    if not is_admin and request.user != assignment.agent.user and request.user != assignment.order.user:
        return Response({"error": "Permission denied"}, status=status.HTTP_403_FORBIDDEN)

    serializer = AgentOrderAssignmentSerializer(assignment)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def update_assignment_live_location(request, pk):
    """POST /api/delivery/assignments/<pk>/location/ — post a live GPS coordinate"""
    assignment = get_object_or_404(AgentOrderAssignment.objects.select_related('agent'), pk=pk)

    is_admin = getattr(request.user, 'role', '') == 'ADMIN' or request.user.is_staff or request.user.is_superuser
    if not is_admin and request.user != assignment.agent.user:
        return Response({"error": "You can only update location for your own assignments"}, status=status.HTTP_403_FORBIDDEN)

    lat = request.data.get('latitude')
    lon = request.data.get('longitude')

    if lat is None or lon is None:
        return Response({"error": "latitude and longitude are required"}, status=status.HTTP_400_BAD_REQUEST)

    # Update the agent's stored coordinates
    agent = assignment.agent
    agent.current_latitude = lat
    agent.current_longitude = lon
    agent.save(update_fields=['current_latitude', 'current_longitude'])

    return Response({
        "message": "Location updated",
        "latitude": lat,
        "longitude": lon,
    })

# ─────────────────────────────────────────────────────────────────────────────
# Open Orders broadcasting network
# ─────────────────────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_available_orders(request):
    """GET /api/delivery/available-orders/ — returns all PLACED or READY orders for broadcast"""
    # Only authenticated agents should hit this
    try:
        agent = DeliveryAgent.objects.get(user=request.user)
    except DeliveryAgent.DoesNotExist:
        return Response({"error": "No agent profile found for this user"}, status=status.HTTP_404_NOT_FOUND)

    # Include PLACED (just ordered) and READY (vendor prepared, awaiting pickup)
    # Exclude Self-Pickup orders
    available_orders = Order.objects.prefetch_related('items', 'items__menu_item').select_related('shop', 'user').filter(
        status__in=['PLACED', 'READY']
    ).exclude(
        delivery_address='Self Pickup'
    ).order_by('created_at')
    
    from orders.serializers import OrderSerializer
    serialized_orders = OrderSerializer(available_orders, many=True).data
    
    mocked_assignments = []
    for o_data in serialized_orders:
        mocked_assignments.append({
            "id": f"new_{o_data['id']}",
            "order": o_data,
            "status": "pending_broadcast"
        })
        
    return Response(mocked_assignments)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def accept_available_order(request, order_id):
    """POST /api/delivery/orders/<order_id>/accept/"""
    try:
        agent = DeliveryAgent.objects.get(user=request.user)
    except DeliveryAgent.DoesNotExist:
        return Response({"error": "No agent profile found"}, status=status.HTTP_404_NOT_FOUND)

    order = get_object_or_404(Order, id=order_id)

    # Verify if it was already snagged
    if order.status not in ['PLACED', 'READY']:
        return Response({"error": f"Order is no longer available (Current status: {order.status})"}, status=status.HTTP_400_BAD_REQUEST)
    
    if order.delivery_address == 'Self Pickup':
        return Response({"error": "This is a self-pickup order"}, status=status.HTTP_400_BAD_REQUEST)
        
    # Accept logic
    otp = str(random.randint(100000, 999999))
    
    assignment = AgentOrderAssignment.objects.create(
        agent=agent,
        order=order,
        customer_otp=otp,
        status='accepted',
        accepted_at=timezone.now()
    )
    
    order.delivery_agent = agent.user
    # If the vendor already prepared the order (READY), keep it READY so the
    # agent can immediately see the "Confirm Pickup" button.
    # Only move to ACCEPTED if the order is still in its initial PLACED state.
    if order.status == 'PLACED':
        order.status = 'ACCEPTED'
    # If order.status is already READY (or beyond), leave it untouched.
    order.save(update_fields=['delivery_agent', 'status'])
    
    agent.status = 'busy'
    agent.save(update_fields=['status'])

    # Create Notification
    Notification.objects.create(
        user=order.user,
        title="Order Accepted!",
        message=f"Agent {agent.user.first_name or agent.user.username} is assigned to pick up your order."
    )

    return Response({
        "message": "Order accepted successfully",
        "assignment_id": assignment.id
    })
    
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def reject_available_order(request, order_id):
    """POST /api/delivery/orders/<order_id>/reject/"""
    # Any agent can reject an available order, it cancels it for everyone. 
    # Alternatively, logic could be just hide it. The user requirement is "reject updates order status".
    order = get_object_or_404(Order, id=order_id)
    
    if order.status != 'PLACED':
         return Response({"error": f"Order is no longer available (Current status: {order.status})"}, status=status.HTTP_400_BAD_REQUEST)
         
    order.status = 'CANCELLED'
    order.save(update_fields=['status'])
    
    return Response({"message": "Order rejected and cancelled."})