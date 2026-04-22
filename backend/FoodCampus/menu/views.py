from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, IsAuthenticatedOrReadOnly
from .models import MenuItem
from .serializers import MenuItemSerializer, ReviewSerializer
from django.http import JsonResponse
from foodcourts.models import FoodCourt
from shops.models import Shop

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticatedOrReadOnly])
def menu_list_create(request):

    if request.method == 'GET':
        shop_id = request.query_params.get('shop_id')
        if shop_id:
            menuitems = MenuItem.objects.select_related('shop').prefetch_related('reviews', 'reviews__user').filter(shop_id=shop_id)
        else:
            menuitems = MenuItem.objects.select_related('shop').prefetch_related('reviews', 'reviews__user').all()
        serializer = MenuItemSerializer(menuitems, many=True)
        return Response(serializer.data)

    elif request.method == 'POST':
        if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'):
            return Response({"error": "Only admins can create menu items"}, status=status.HTTP_403_FORBIDDEN)
            
        serializer = MenuItemSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticatedOrReadOnly])
def menu_detail(request, id):

    try:
        menuitem = MenuItem.objects.select_related('shop').prefetch_related('reviews', 'reviews__user').get(id=id)
    except MenuItem.DoesNotExist:
        return Response({"error": "MenuItem not found"}, status=404)

    if request.method == 'GET':
        serializer = MenuItemSerializer(menuitem)
        return Response(serializer.data)

    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response({"error": "Only admins can modify menu items"}, status=status.HTTP_403_FORBIDDEN)

    if request.method in ['PUT', 'PATCH']:
        serializer = MenuItemSerializer(menuitem, data=request.data, partial=(request.method == 'PATCH'))
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)

    elif request.method == 'DELETE':
        menuitem.delete()
        return Response({"message": "MenuItem deleted"}, status=204)

@api_view(['GET'])
def get_popular_items(request):
    """Returns top 10 rated menu items"""
    items = MenuItem.objects.select_related('shop').prefetch_related('reviews', 'reviews__user').filter(is_available=True).order_by('-average_rating')[:10]
    serializer = MenuItemSerializer(items, many=True)
    return Response(serializer.data)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_review(request):
    """Creates a new review for a menu item"""
    serializer = ReviewSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


def get_shops(request):
    food_court_id = request.GET.get('food_court_id')
    shops = Shop.objects.filter(foodcourt_id=food_court_id).values('id', 'name')
    return JsonResponse(list(shops), safe=False)
