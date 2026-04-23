import os
import django
import random
from decimal import Decimal

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'FoodCampus.settings')
django.setup()

from django.contrib.auth import get_user_model
from foodcourts.models import FoodCourt
from shops.models import Shop
from menu.models import MenuItem

def populate():
    print("Starting population script...")
    CustomUser = get_user_model()

    print("Creating admin, student, and agent credentials...")
    admin_user, created = CustomUser.objects.get_or_create(username='admin', defaults={'email': 'admin@demo.com', 'role': 'ADMIN'})
    if created: admin_user.set_password('admin123'); admin_user.is_staff=True; admin_user.is_superuser=True; admin_user.save()

    stu_user, created = CustomUser.objects.get_or_create(username='student', defaults={'email': 'student@demo.com', 'role': 'STUDENT'})
    if created: stu_user.set_password('student123'); stu_user.save()

    agent_user, created = CustomUser.objects.get_or_create(username='agent', defaults={'email': 'agent@demo.com', 'role': 'DELIVERY_AGENT'})
    if created: agent_user.set_password('agent123'); agent_user.save()

    # 1. Create Food Courts
    food_courts_data = [
        {"name": "Ram Dhani Canteen", "location": "Near Jasper Hostel", "description": "The most iconic and traditional RD canteen for cheap eats."},
        {"name": "Boudi Canteen", "location": "Near Ruby Hostel", "description": "Perfect spot for evening snacks, famous for its parathas and chai."},
        {"name": "Core 6 Canteen", "location": "Core 6 Academic Block", "description": "Quick bites between classes and labs."},
        {"name": "Main Canteen", "location": "Near Student Activity Centre", "description": "Large seating area with a variety of meals and thalis."},
    ]
    
    food_courts = []
    for fc_data in food_courts_data:
        fc, created = FoodCourt.objects.get_or_create(
            name=fc_data["name"],
            defaults={
                "location": fc_data["location"],
                "description": fc_data["description"]
            }
        )
        food_courts.append(fc)
        if created:
            print(f"Created Food Court: {fc_data['name']}")

    # 3. Create 10 Shops
    shops_data = [
        {"name": "RD Burgers & Fast Food", "description": "Best burgers and quick snacks in RD.", "lat": 23.8121, "lng": 86.4410},
        {"name": "RD Tea Shop", "description": "Refreshing tea, samosas, and snacks.", "lat": 23.8120, "lng": 86.4412},
        {"name": "Boudi Meals", "description": "Dora and homestyle meals.", "lat": 23.8138, "lng": 86.4425},
        {"name": "Boudi Sweets & Refreshments", "description": "Sweets, maggi, and patties.", "lat": 23.8139, "lng": 86.4423},
        {"name": "Core 6 Nescafe", "description": "Coffee, maggi, and packed snacks.", "lat": 23.8155, "lng": 86.4400},
        {"name": "Core 6 Dosa Point", "description": "Authentic South Indian varieties.", "lat": 23.8156, "lng": 86.4402},
        {"name": "Main Canteen Thali", "description": "Complete veg and non-veg meals.", "lat": 23.8148, "lng": 86.4418},
        {"name": "Main Canteen Snacks", "description": "Samosas, jalebis, and light snacks.", "lat": 23.8147, "lng": 86.4416},
        {"name": "Baskin Robbins Core", "description": "Ice creams and thick shakes.", "lat": 23.8154, "lng": 86.4398},
        {"name": "The Juice Junction", "description": "Fresh fruit juices and shakes.", "lat": 23.8122, "lng": 86.4408},
    ]
    
    shops = []
    for i, s_data in enumerate(shops_data):
        fc = food_courts[i % len(food_courts)]
        
        # Create a unique vendor for this specific shop
        vendor_username = f"vendor_{i+1}"
        vendor_email = f"vendor{i+1}@demo.com"
        vendor_user, v_created = CustomUser.objects.get_or_create(
            username=vendor_username, 
            defaults={'email': vendor_email, 'role': 'SHOPKEEPER', 'first_name': f'Owner', 'last_name': f'{i+1}'}
        )
        if v_created: 
            vendor_user.set_password('vendor123')
            vendor_user.save()

        shop, created = Shop.objects.get_or_create(
            name=s_data["name"],
            foodcourt=fc,
            defaults={
                "description": s_data["description"],
                "opening_time": "08:00:00",
                "closing_time": "22:00:00",
                "latitude": Decimal(str(s_data["lat"])),
                "longitude": Decimal(str(s_data["lng"])),
                "owner": vendor_user,
            }
        )
        if not created and not shop.owner:
            shop.owner = vendor_user
            shop.save()
        shops.append(shop)
        if created:
            print(f"Created Shop: {s_data['name']}")

    # 4. Create 10 Menu Items for each Shop
    menu_categories = ['VEG', 'NON_VEG', 'BEVERAGE', 'DESSERT']
    common_items = {
        "RD Burgers & Fast Food": [
            ("Classic Veg Burger", 50, 'VEG'), ("Cheese Burger", 70, 'VEG'), ("Spicy Chicken Burger", 90, 'NON_VEG'),
            ("Double Patty Burger", 110, 'VEG'), ("French Fries", 50, 'VEG'), ("Veg Momos", 60, 'VEG'),
            ("Coke 300ml", 40, 'BEVERAGE'), ("Thumbs Up 300ml", 40, 'BEVERAGE'), ("Chicken Momos", 80, 'NON_VEG')
        ],
        "RD Tea Shop": [
            ("Masala Chai", 15, 'BEVERAGE'), ("Ginger Tea", 20, 'BEVERAGE'), ("Cold Coffee", 40, 'BEVERAGE'),
            ("Samosa (2pcs)", 30, 'VEG'), ("Bread Pakora", 20, 'VEG'), ("Paneer Pakora", 40, 'VEG'),
            ("Aloo Patties", 25, 'VEG'), ("Biscuits Box", 40, 'VEG'), ("Lemon Tea", 20, 'BEVERAGE')
        ],
        "Boudi Meals": [
            ("Veg Thali", 80, 'VEG'), ("Egg Thali", 100, 'NON_VEG'), ("Chicken Thali", 130, 'NON_VEG'),
            ("Fish Thali", 120, 'NON_VEG'), ("Paneer Butter Masala", 110, 'VEG'), ("Roti (1pc)", 6, 'VEG'),
            ("Chicken Kasa", 120, 'NON_VEG'), ("Plain Rice", 40, 'VEG'), ("Dal Tadka", 60, 'VEG')
        ],
        "Boudi Sweets & Refreshments": [
            ("Classic Maggi", 40, 'VEG'), ("Double Egg Maggi", 60, 'NON_VEG'), ("Vegetable Maggi", 55, 'VEG'),
            ("Paneer Patties", 35, 'VEG'), ("Cold Lassi", 40, 'BEVERAGE'), ("Gulab Jamun (2pcs)", 40, 'DESSERT'),
            ("Rasgulla (2pcs)", 40, 'DESSERT'), ("Butter Toast", 30, 'VEG'), ("Chowmein", 70, 'VEG')
        ],
        "Core 6 Nescafe": [
            ("Nescafe Classic", 25, 'BEVERAGE'), ("Hot Chocolate", 40, 'BEVERAGE'), ("Cold Coffee", 60, 'BEVERAGE'),
            ("Veg Maggi", 40, 'VEG'), ("Cheese Maggi", 60, 'VEG'), ("Muffins", 30, 'VEG'),
            ("Brownie", 50, 'DESSERT'), ("Iced Tea", 45, 'BEVERAGE')
        ],
        "Core 6 Dosa Point": [
            ("Plain Dosa", 50, 'VEG'), ("Masala Dosa", 70, 'VEG'), ("Paneer Dosa", 90, 'VEG'),
            ("Onion Uttapam", 80, 'VEG'), ("Idli Sambar (2pcs)", 40, 'VEG'), ("Vada Sambar (2pcs)", 50, 'VEG'),
            ("Filter Coffee", 25, 'BEVERAGE'), ("Buttermilk", 20, 'BEVERAGE')
        ],
        "Main Canteen Thali": [
            ("Special Veg Thali", 120, 'VEG'), ("Student Veg Thali", 70, 'VEG'), ("Chicken Biryani", 140, 'NON_VEG'),
            ("Veg Fried Rice", 80, 'VEG'), ("Chilli Chicken", 130, 'NON_VEG'), ("Paneer Chilli", 110, 'VEG'),
            ("Mixed Veg", 80, 'VEG'), ("Tandoori Roti", 12, 'VEG')
        ],
        "Main Canteen Snacks": [
            ("Chole Bhature", 80, 'VEG'), ("Pav Bhaji", 70, 'VEG'), ("Samosa Chaat", 50, 'VEG'),
            ("Aloo Paratha", 40, 'VEG'), ("Paneer Paratha", 60, 'VEG'), ("Jalebi (100g)", 30, 'DESSERT'),
            ("Sweet Lassi", 40, 'BEVERAGE'), ("Kachori (2pcs)", 30, 'VEG')
        ],
        "Baskin Robbins Core": [
            ("Vanilla Scoop", 80, 'DESSERT'), ("Chocolate Scoop", 90, 'DESSERT'), ("Cotton Candy", 110, 'DESSERT'),
            ("Mint Choco Chip", 110, 'DESSERT'), ("Almond Praline", 120, 'DESSERT'), ("Mango Smoothie", 150, 'BEVERAGE'),
            ("Thick Chocolate Shake", 160, 'BEVERAGE')
        ],
        "The Juice Junction": [
            ("Orange Juice", 50, 'BEVERAGE'), ("Mix Fruit Juice", 60, 'BEVERAGE'), ("Mosambi Juice", 50, 'BEVERAGE'),
            ("Banana Shake", 50, 'BEVERAGE'), ("Mango Shake", 60, 'BEVERAGE'), ("Oreo Shake", 80, 'BEVERAGE'),
            ("Watermelon Juice", 40, 'BEVERAGE'), ("Lemonade", 20, 'BEVERAGE')
        ]
    }

    for shop in shops:
        items = common_items.get(shop.name, [])
        for name, price, cat in items:
            MenuItem.objects.get_or_create(
                name=name,
                shop=shop,
                defaults={
                    "price": Decimal(str(price)),
                    "category": cat,
                    "description": f"Delicious {name} from {shop.name}",
                    "is_available": True,
                    "preparation_time": random.randint(10, 25),
                    "food_court": shop.foodcourt
                }
            )
        print(f"Added 10 items to {shop.name}")

    print("Success: Database populated with sample data!")

if __name__ == '__main__':
    populate()
