from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAuthenticatedOrReadOnly
from django.db.models import Count, Q
from django.http import HttpResponse
from .models import FoodCourt
from .serializers import FoodCourtSerializer

def home(request):
    return HttpResponse("Welcome to Food Campus")

@api_view(['GET', 'POST'])
def foodcourt_list_create(request):
    # 🔴 FIX 1: Handle GET with filtering and optimization
    if request.method == 'GET':
        # Optimize with annotate to prevent N+1 queries
        foodcourts = FoodCourt.objects.annotate(
            shop_count=Count('shops', filter=Q(shops__is_manually_closed=False))
        ).all()
        
        # 🔴 FIX 2: Add filtering by is_active
        is_active = request.query_params.get('is_active')
        if is_active is not None:
            if is_active.lower() == 'true':
                foodcourts = foodcourts.filter(is_active=True)
            elif is_active.lower() == 'false':
                foodcourts = foodcourts.filter(is_active=False)
        
        serializer = FoodCourtSerializer(foodcourts, many=True)
        return Response(serializer.data)

    # 🔴 FIX 3: Protect POST - only admins can create
    elif request.method == 'POST':
        # Check if user is authenticated and is admin
        if not request.user.is_authenticated:
            return Response(
                {"error": "Authentication required"}, 
                status=status.HTTP_401_UNAUTHORIZED
            )
        if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'):
            return Response(
                {"error": "Only admins can create food courts"}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        serializer = FoodCourtSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def foodcourt_detail(request, id):
    try:
        # Optimize with annotate
        foodcourt = FoodCourt.objects.annotate(
            shop_count=Count('shops', filter=Q(shops__is_manually_closed=False))
        ).get(id=id)
    except FoodCourt.DoesNotExist:
        return Response({"error": "FoodCourt not found"}, status=404)

    # GET is public
    if request.method == 'GET':
        serializer = FoodCourtSerializer(foodcourt)
        return Response(serializer.data)

    # 🔴 FIX 4: Protect PUT/PATCH and DELETE - only admins
    # Check authentication first
    if not request.user.is_authenticated:
        return Response(
            {"error": "Authentication required"}, 
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    # Check admin status
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response(
            {"error": "Only admins can modify food courts"}, 
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method in ['PUT', 'PATCH']:
        serializer = FoodCourtSerializer(foodcourt, data=request.data, partial=(request.method == 'PATCH'))
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    elif request.method == 'DELETE':
        foodcourt.delete()
        return Response({"message": "FoodCourt deleted"}, status=204)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_admin_dashboard_stats(request):
    # Allow is_staff, is_superuser, OR role=ADMIN
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response({"error": "Admin privileges required"}, status=403)
    from orders.models import Order
    from shops.models import Shop
    from delivery.models import DeliveryAgent
    from django.db.models import Sum
    from django.utils import timezone
    
    today = timezone.now().date()
    
    # Revenue
    total_revenue = Order.objects.filter(payment_status='PAID').aggregate(total=Sum('total_price'))['total'] or 0
    today_revenue = Order.objects.filter(payment_status='PAID', placed_at__date=today).aggregate(total=Sum('total_price'))['total'] or 0
    
    # Orders
    total_orders = Order.objects.count()
    today_orders = Order.objects.filter(placed_at__date=today).count()
    active_orders = Order.objects.exclude(status__in=['DELIVERED', 'CANCELLED']).count()
    
    # Agents
    total_agents = DeliveryAgent.objects.count()
    online_agents = DeliveryAgent.objects.filter(status__in=['available', 'busy']).count()
    busy_agents = DeliveryAgent.objects.filter(status='busy').count()
    
    # Shops
    total_shops = Shop.objects.count()
    open_shops = Shop.objects.filter(is_manually_closed=False).count() # Simplified logic
    
    # Recent Orders
    recent_orders = Order.objects.select_related('shop', 'user').order_by('-placed_at')[:5]
    from orders.serializers import OrderSerializer
    
    # Top Shops
    top_shops_raw = Shop.objects.annotate(order_count=Count('orders')).order_by('-order_count')[:3]
    top_shops = []
    for s in top_shops_raw:
        shop_rev = Order.objects.filter(shop=s, payment_status='PAID').aggregate(total=Sum('total_price'))['total'] or 0
        top_shops.append({
            "name": s.name,
            "rev": f"₹{shop_rev}",
            "prct": "80%" # Placeholder for visual
        })

    return Response({
        "metrics": {
            "total_revenue": f"₹{total_revenue}",
            "today_revenue": f"₹{today_revenue}",
            "total_orders": total_orders,
            "today_orders": today_orders,
            "active_orders": active_orders,
            "online_agents": online_agents,
            "busy_agents": busy_agents,
            "total_agents": total_agents,
            "open_shops": f"{open_shops}/{total_shops}"
        },
        "recent_orders": OrderSerializer(recent_orders, many=True).data,
        "top_shops": top_shops
    })