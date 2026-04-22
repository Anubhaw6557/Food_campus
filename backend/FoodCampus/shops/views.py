from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser, IsAuthenticatedOrReadOnly
from .models import Shop
from .serializers import ShopSerializer

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticatedOrReadOnly])  # ✅ GET anyone, POST requires auth
def shop_list_create(request):
    if request.method == 'GET':
        # Filter by foodcourt if provided
        foodcourt_id = request.query_params.get('foodcourt')
        shops = Shop.objects.all()

        if foodcourt_id:
            shops = shops.filter(foodcourt_id=foodcourt_id)

        is_owner = getattr(request.user, 'role', '') == 'SHOPKEEPER'
        if is_owner:
            shops = shops.filter(owner=request.user)
            
        serializer = ShopSerializer(shops, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        if not request.user.is_authenticated:
            return Response(
                {"error": "Authentication required"}, 
                status=status.HTTP_401_UNAUTHORIZED
            )
        if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'):
            return Response(
                {"error": "Only admins can create shops"}, 
                status=status.HTTP_403_FORBIDDEN
            )
        
        # Remap 'food_court' → 'foodcourt' if frontend sends old key
        data = request.data.copy()
        if 'food_court' in data and 'foodcourt' not in data:
            data['foodcourt'] = data.pop('food_court')
        
        serializer = ShopSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
def shop_detail(request, id):
    try:
        shop = Shop.objects.get(id=id)
    except Shop.DoesNotExist:
        return Response({"error": "Shop not found"}, status=404)

    if request.method == 'GET':
        serializer = ShopSerializer(shop)
        return Response(serializer.data)

    if not request.user.is_authenticated:
        return Response(
            {"error": "Authentication required"}, 
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    is_admin = request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'
    is_owner = getattr(request.user, 'role', '') == 'SHOPKEEPER' and getattr(shop, 'owner_id', None) == request.user.id

    if not (is_admin or is_owner):
        return Response(
            {"error": "Only admins or the shop owner can modify shops"},
            status=status.HTTP_403_FORBIDDEN
        )

    if request.method in ['PUT', 'PATCH']:
        # Remap 'food_court' → 'foodcourt' if frontend sends old key
        data = request.data.copy()
        if 'food_court' in data and 'foodcourt' not in data:
            data['foodcourt'] = data.pop('food_court')
        serializer = ShopSerializer(shop, data=data, partial=(request.method == 'PATCH'))
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    elif request.method == 'DELETE':
        shop.delete()
        return Response({"message": "Shop deleted"}, status=204)


@api_view(['GET'])
def get_shop_reviews(request, id):
    """Returns all reviews for menu items belonging to the shop"""
    from menu.models import Review
    from menu.serializers import ReviewSerializer
    reviews = Review.objects.filter(menu_item__shop_id=id).order_by('-created_at')
    serializer = ReviewSerializer(reviews, many=True)
    return Response(serializer.data)


@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def toggle_shop_status(request, id):
    """Toggle shop open/closed status"""
    # Allow is_staff, is_superuser, OR role=ADMIN
    try:
        shop = Shop.objects.get(id=id)
    except Shop.DoesNotExist:
        return Response({"error": "Shop not found"}, status=404)

    is_admin = request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'
    is_owner = getattr(request.user, 'role', '') == 'SHOPKEEPER' and getattr(shop, 'owner_id', None) == request.user.id

    if not (is_admin or is_owner):
        return Response({"error": "Admin or owner privileges required"}, status=403)

    # Accept both 'is_closed' (from frontend) and 'is_manually_closed' field names
    if 'is_closed' in request.data:
        shop.is_manually_closed = request.data.get('is_closed')
    elif 'is_manually_closed' in request.data:
        shop.is_manually_closed = request.data.get('is_manually_closed')
    else:
        shop.is_manually_closed = not shop.is_manually_closed  # toggle
    shop.save()

    serializer = ShopSerializer(shop)
    return Response(serializer.data)