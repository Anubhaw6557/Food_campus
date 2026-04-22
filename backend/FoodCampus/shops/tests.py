from django.test import TestCase
from django.contrib.auth import get_user_model
from .models import Shop
from datetime import time

CustomUser = get_user_model()

class ShopModelTest(TestCase):
    def setUp(self):
        # Create a shopkeeper user
        self.shopkeeper = CustomUser.objects.create_user(
            username='shopkeeper1',
            email='shopkeeper1@example.com',
            password='password123',
            role='SHOPKEEPER'
        )
        
        # Create a shop owned by the shopkeeper
        self.shop = Shop.objects.create(
            name='Test Cafe',
            cuisine='Cafe',
            owner=self.shopkeeper,
            opening_time=time(9, 0),
            closing_time=time(22, 0)
        )

    def test_shop_creation(self):
        """Test that a shop is correctly created with the right owner."""
        self.assertEqual(self.shop.name, 'Test Cafe')
        self.assertEqual(self.shop.owner, self.shopkeeper)
        self.assertEqual(self.shop.owner.role, 'SHOPKEEPER')

    def test_shop_string_representation(self):
        """Test the __str__ method of the shop model."""
        # Note: foodcourt is None in setUp
        self.assertEqual(str(self.shop), 'Test Cafe - None')
