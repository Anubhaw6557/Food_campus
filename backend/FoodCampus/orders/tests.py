from rest_framework.test import APITestCase
from django.contrib.auth import get_user_model
from rest_framework import status
from shops.models import Shop
from menu.models import MenuItem
from orders.models import Order
from datetime import time

CustomUser = get_user_model()

class OrderIntegrationTest(APITestCase):
    def setUp(self):
        # 1. Create a Shopkeeper
        self.vendor = CustomUser.objects.create_user(
            username='vendor_user',
            email='vendor@test.com',
            password='password123',
            role='SHOPKEEPER'
        )
        
        # 2. Create their Shop
        self.shop = Shop.objects.create(
            name='Test Deli',
            cuisine='Cafe',
            owner=self.vendor,
            opening_time=time(9, 0),
            closing_time=time(22, 0)
        )
        
        # 3. Add a MenuItem to the shop
        self.menu_item = MenuItem.objects.create(
            shop=self.shop,
            name='Spicy Burger',
            price=150.00,
            category='VEG',
            is_available=True
        )
        
        # 4. Create a Student user
        self.student = CustomUser.objects.create_user(
            username='student_user',
            email='student@test.com',
            password='password123',
            role='STUDENT'
        )

    def test_student_order_flow_to_vendor(self):
        """
        Integration sequence:
        1. Student places an order to the Shop.
        2. Vendor checks their orders and fetches it.
        3. Vendor successfully mutates the order status to ACCEPTED.
        """
        
        # --- PHASE 1: Student places an order ---
        self.client.force_authenticate(user=self.student)
        
        order_payload = {
            'shop': self.shop.id,
            'delivery_address': 'Jasper Hostel, Room 404',
            'contact_number': '9876543210',
            'payment_method': 'COD',
            'items': [
                {
                    'menu_item': self.menu_item.id,
                    'quantity': 2
                }
            ]
        }
        
        create_response = self.client.post('/api/orders/', data=order_payload, format='json')
        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        
        order_id = create_response.data['id']
        self.assertEqual(create_response.data['status'], 'PENDING')
        self.assertEqual(create_response.data['total_amount'], '300.00')

        # --- PHASE 2: Shopkeeper reviews their active orders ---
        self.client.logout()
        self.client.force_authenticate(user=self.vendor)
        
        get_response = self.client.get('/api/orders/')
        self.assertEqual(get_response.status_code, status.HTTP_200_OK)
        
        # The vendor should see exactly 1 order (the one placed by the student)
        self.assertEqual(len(get_response.data), 1)
        self.assertEqual(get_response.data[0]['id'], order_id)
        
        # --- PHASE 3: Shopkeeper pushes the order status to ACCEPTED ---
        patch_response = self.client.patch(
            f'/api/orders/{order_id}/status/', 
            data={'status': 'ACCEPTED'}, 
            format='json'
        )
        
        self.assertEqual(patch_response.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_response.data['status'], 'ACCEPTED')
        
        # Double check database state natively
        order = Order.objects.get(id=order_id)
        self.assertEqual(order.status, 'ACCEPTED')
