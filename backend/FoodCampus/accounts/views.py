from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout, get_user_model
from django.middleware.csrf import get_token
from django.db import transaction
from django.core.exceptions import ValidationError
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from .models import CustomUser, DeliveryAddress, Notification, Favourite
from .serializers import UserSerializer, DeliveryAddressSerializer, NotificationSerializer, FavouriteSerializer
from rest_framework.permissions import AllowAny, IsAuthenticated, IsAdminUser
from rest_framework_simplejwt.tokens import RefreshToken

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    serializer = UserSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        auth_login(request, user)
        get_token(request)
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    identifier = request.data.get('username') or request.data.get('email')
    password = request.data.get('password')
    user = authenticate(username=identifier, password=password)
    if user is None:
        try:
            user_obj = CustomUser.objects.get(email=identifier)
            user = authenticate(username=user_obj.username, password=password)
        except CustomUser.DoesNotExist:
            pass
    if user is not None:
        auth_login(request, user)
        get_token(request)
        user_data = UserSerializer(user).data
        if user.is_superuser or user.is_staff:
            user_data['role'] = 'ADMIN'
        return Response(user_data)
    return Response({"detail": "Invalid email or password."}, status=status.HTTP_401_UNAUTHORIZED)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_view(request):
    auth_logout(request)
    return Response({"message": "Successfully logged out"})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_current_user(request):
    return Response(UserSerializer(request.user).data)

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def user_list_create(request):
    print(f"DEBUG user_list_create: user={request.user}, is_auth={request.user.is_authenticated}, is_staff={getattr(request.user, 'is_staff', False)}, role={getattr(request.user, 'role', '')}")
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response({"error": "Admin privileges required"}, status=status.HTTP_403_FORBIDDEN)
    if request.method == 'GET':
        users = CustomUser.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def user_detail(request, id):
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '') == 'ADMIN'):
        return Response({"error": "Admin privileges required"}, status=status.HTTP_403_FORBIDDEN)
    try:
        user = CustomUser.objects.get(id=id)
    except CustomUser.DoesNotExist:
        return Response({"error": "User not found"}, status=404)
    if request.method == 'GET':
        serializer = UserSerializer(user)
        return Response(serializer.data)
    elif request.method in ['PUT', 'PATCH']:
        serializer = UserSerializer(user, data=request.data, partial=(request.method == 'PATCH'))
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
    elif request.method == 'DELETE':
        user.delete()
        return Response({"message": "User deleted"}, status=204)

@api_view(['PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def profile_update(request):
    user = request.user
    serializer = UserSerializer(user, data=request.data, partial=True)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# ── Delivery Address CRUD ──────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def address_list_create(request):
    """List all addresses for the authenticated user, or create a new one."""
    if request.method == 'GET':
        addresses = DeliveryAddress.objects.filter(user=request.user)
        serializer = DeliveryAddressSerializer(addresses, many=True)
        return Response(serializer.data)
    elif request.method == 'POST':
        is_first = not DeliveryAddress.objects.filter(user=request.user).exists()
        serializer = DeliveryAddressSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(
                user=request.user,
                is_default=is_first or bool(request.data.get('is_default', False))
            )
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH', 'DELETE'])
@permission_classes([IsAuthenticated])
def address_detail(request, pk):
    """Retrieve, update or delete a single address (must belong to the requesting user)."""
    try:
        address = DeliveryAddress.objects.get(pk=pk, user=request.user)
    except DeliveryAddress.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
    if request.method == 'GET':
        return Response(DeliveryAddressSerializer(address).data)
    elif request.method in ['PUT', 'PATCH']:
        serializer = DeliveryAddressSerializer(
            address, data=request.data,
            partial=(request.method == 'PATCH')
        )
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    elif request.method == 'DELETE':
        was_default = address.is_default
        address.delete()
        if was_default:
            remaining = DeliveryAddress.objects.filter(user=request.user).first()
            if remaining:
                remaining.is_default = True
                remaining.save(update_fields=['is_default'])
        return Response(status=status.HTTP_204_NO_CONTENT)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def address_set_default(request, pk):
    """Mark one address as default, clearing the flag on all others."""
    try:
        address = DeliveryAddress.objects.get(pk=pk, user=request.user)
    except DeliveryAddress.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
    DeliveryAddress.objects.filter(user=request.user, is_default=True).update(is_default=False)
    address.is_default = True
    address.save(update_fields=['is_default'])
    return Response(DeliveryAddressSerializer(address).data)


# ── Favourites ────────────────────────────────────────────────────────────────

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def favourite_list_create(request):
    """List all user favourites, or toggle a favourite shop/food court."""
    if request.method == 'GET':
        favourites = Favourite.objects.filter(user=request.user)
        serializer = FavouriteSerializer(favourites, many=True)
        return Response(serializer.data)
    
    elif request.method == 'POST':
        shop_id = request.data.get('shop')
        food_court_id = request.data.get('food_court')
        
        if not shop_id and not food_court_id:
            return Response({'detail': 'Must provide either shop or food_court ID.'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Check if already exists to toggle (delete)
        existing = Favourite.objects.filter(
            user=request.user, 
            shop_id=shop_id, 
            food_court_id=food_court_id
        ).first()

        if existing:
            existing.delete()
            return Response({'status': 'removed', 'message': 'Removed from favourites'}, status=status.HTTP_200_OK)
        
        # Add new favourite
        serializer = FavouriteSerializer(data=request.data)
        if serializer.is_valid():
            try:
                serializer.save(user=request.user)
                return Response({'status': 'added', 'data': serializer.data}, status=status.HTTP_201_CREATED)
            except Exception as e:
                return Response({'detail': str(e)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def favourite_delete(request, pk):
    """Delete a specific favourite by ID."""
    try:
        favourite = Favourite.objects.get(pk=pk, user=request.user)
        favourite.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
    except Favourite.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)


# ── Notifications ─────────────────────────────────────────────────────────────

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def notification_list(request):
    """List all notifications for the authenticated user."""
    notifications = Notification.objects.filter(user=request.user)
    serializer = NotificationSerializer(notifications, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def notification_mark_read(request, pk):
    """Mark a single notification as read."""
    try:
        notification = Notification.objects.get(pk=pk, user=request.user)
    except Notification.DoesNotExist:
        return Response({'detail': 'Not found.'}, status=status.HTTP_404_NOT_FOUND)
    
    notification.is_read = True
    notification.save(update_fields=['is_read'])
    return Response(NotificationSerializer(notification).data)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def notification_mark_all_read(request):
    """Mark all unread notifications as read for the user."""
    Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
    return Response({'status': 'success'})