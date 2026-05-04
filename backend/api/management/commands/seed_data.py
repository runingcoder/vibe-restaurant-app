"""
Seed Data Management Command
============================
Creates initial data for development/testing
"""

from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from api.models import Category, MenuItem, Table, Order, OrderItem

User = get_user_model()


class Command(BaseCommand):
    help = 'Seeds the database with initial data'

    def handle(self, *args, **options):
        self.stdout.write('🌱 Seeding database...')
        
        # Create admin user
        if not User.objects.filter(username='admin').exists():
            admin = User.objects.create_superuser(
                username='admin',
                email='admin@yummy.com',
                password='admin123',
                role='admin',
                first_name='Admin',
                last_name='User',
                avatar_emoji='👨‍💼'
            )
            self.stdout.write(self.style.SUCCESS(f'✅ Created admin user: admin / admin123'))
        
        # Create sample staff
        staff_data = [
            {'username': 'chef_mario', 'role': 'chef', 'first_name': 'Mario', 'last_name': 'Rossi', 'avatar_emoji': '👨‍🍳'},
            {'username': 'waiter_anna', 'role': 'waiter', 'first_name': 'Anna', 'last_name': 'Smith', 'avatar_emoji': '👩‍🍳'},
            {'username': 'manager_john', 'role': 'manager', 'first_name': 'John', 'last_name': 'Doe', 'avatar_emoji': '👔'},
        ]
        
        for staff in staff_data:
            if not User.objects.filter(username=staff['username']).exists():
                User.objects.create_user(
                    password='password123',
                    email=f"{staff['username']}@yummy.com",
                    **staff
                )
                self.stdout.write(f"✅ Created user: {staff['username']}")
        
        # Create categories
        categories_data = [
            {'name': 'Appetizers', 'emoji': '🥗', 'description': 'Start your meal right'},
            {'name': 'Pizza', 'emoji': '🍕', 'description': 'Wood-fired perfection'},
            {'name': 'Pasta', 'emoji': '🍝', 'description': 'Authentic Italian pasta'},
            {'name': 'Main Course', 'emoji': '🥩', 'description': 'Hearty main dishes'},
            {'name': 'Desserts', 'emoji': '🍰', 'description': 'Sweet endings'},
            {'name': 'Drinks', 'emoji': '🍹', 'description': 'Refreshing beverages'},
        ]
        
        categories = {}
        for cat_data in categories_data:
            cat, created = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults=cat_data
            )
            categories[cat.name] = cat
            if created:
                self.stdout.write(f"✅ Created category: {cat.name}")
        
        # Create menu items
        menu_items_data = [
            # Appetizers
            {'name': 'Bruschetta', 'price': '8.99', 'category': 'Appetizers', 'image_emoji': '🥖', 'preparation_time': 10, 'description': 'Toasted bread with fresh tomatoes and basil'},
            {'name': 'Caprese Salad', 'price': '10.99', 'category': 'Appetizers', 'image_emoji': '🥗', 'preparation_time': 8, 'description': 'Fresh mozzarella, tomatoes, and basil'},
            {'name': 'Garlic Bread', 'price': '5.99', 'category': 'Appetizers', 'image_emoji': '🧄', 'preparation_time': 8, 'description': 'Crispy bread with garlic butter'},
            {'name': 'Soup of the Day', 'price': '7.99', 'category': 'Appetizers', 'image_emoji': '🍲', 'preparation_time': 5, 'description': 'Ask your server for today\'s selection'},
            
            # Pizza
            {'name': 'Margherita', 'price': '14.99', 'category': 'Pizza', 'image_emoji': '🍕', 'preparation_time': 15, 'description': 'Classic tomato, mozzarella, and basil'},
            {'name': 'Pepperoni', 'price': '16.99', 'category': 'Pizza', 'image_emoji': '🍕', 'preparation_time': 15, 'description': 'Loaded with pepperoni'},
            {'name': 'Quattro Formaggi', 'price': '17.99', 'category': 'Pizza', 'image_emoji': '🧀', 'preparation_time': 15, 'description': 'Four cheese blend'},
            {'name': 'Vegetarian', 'price': '15.99', 'category': 'Pizza', 'image_emoji': '🥬', 'preparation_time': 15, 'description': 'Fresh seasonal vegetables'},
            {'name': 'Hawaiian', 'price': '16.99', 'category': 'Pizza', 'image_emoji': '🍍', 'preparation_time': 15, 'description': 'Ham and pineapple'},
            
            # Pasta
            {'name': 'Spaghetti Carbonara', 'price': '15.99', 'category': 'Pasta', 'image_emoji': '🍝', 'preparation_time': 12, 'description': 'Creamy egg sauce with pancetta'},
            {'name': 'Penne Arrabbiata', 'price': '13.99', 'category': 'Pasta', 'image_emoji': '🌶️', 'preparation_time': 12, 'description': 'Spicy tomato sauce'},
            {'name': 'Fettuccine Alfredo', 'price': '14.99', 'category': 'Pasta', 'image_emoji': '🧈', 'preparation_time': 12, 'description': 'Rich and creamy parmesan sauce'},
            {'name': 'Lasagna', 'price': '17.99', 'category': 'Pasta', 'image_emoji': '🍝', 'preparation_time': 20, 'description': 'Layers of pasta, meat sauce, and cheese'},
            
            # Main Course
            {'name': 'Grilled Salmon', 'price': '24.99', 'category': 'Main Course', 'image_emoji': '🐟', 'preparation_time': 20, 'description': 'Fresh Atlantic salmon with herbs'},
            {'name': 'Chicken Parmesan', 'price': '19.99', 'category': 'Main Course', 'image_emoji': '🍗', 'preparation_time': 18, 'description': 'Breaded chicken with marinara and cheese'},
            {'name': 'Ribeye Steak', 'price': '32.99', 'category': 'Main Course', 'image_emoji': '🥩', 'preparation_time': 25, 'description': '12oz prime ribeye, cooked to perfection'},
            {'name': 'Eggplant Parmesan', 'price': '16.99', 'category': 'Main Course', 'image_emoji': '🍆', 'preparation_time': 18, 'description': 'Vegetarian delight with marinara'},
            
            # Desserts
            {'name': 'Tiramisu', 'price': '8.99', 'category': 'Desserts', 'image_emoji': '🍰', 'preparation_time': 5, 'description': 'Classic Italian coffee dessert'},
            {'name': 'Panna Cotta', 'price': '7.99', 'category': 'Desserts', 'image_emoji': '🍮', 'preparation_time': 5, 'description': 'Creamy vanilla custard'},
            {'name': 'Gelato', 'price': '6.99', 'category': 'Desserts', 'image_emoji': '🍨', 'preparation_time': 3, 'description': 'Three scoops of your choice'},
            {'name': 'Chocolate Lava Cake', 'price': '9.99', 'category': 'Desserts', 'image_emoji': '🍫', 'preparation_time': 12, 'description': 'Warm cake with molten center'},
            
            # Drinks
            {'name': 'Espresso', 'price': '3.99', 'category': 'Drinks', 'image_emoji': '☕', 'preparation_time': 3, 'description': 'Strong Italian coffee'},
            {'name': 'Cappuccino', 'price': '4.99', 'category': 'Drinks', 'image_emoji': '☕', 'preparation_time': 4, 'description': 'Espresso with steamed milk'},
            {'name': 'Fresh Lemonade', 'price': '4.99', 'category': 'Drinks', 'image_emoji': '🍋', 'preparation_time': 3, 'description': 'Freshly squeezed'},
            {'name': 'Italian Soda', 'price': '3.99', 'category': 'Drinks', 'image_emoji': '🥤', 'preparation_time': 2, 'description': 'Various flavors available'},
            {'name': 'Red Wine (Glass)', 'price': '8.99', 'category': 'Drinks', 'image_emoji': '🍷', 'preparation_time': 1, 'description': 'House selection'},
            {'name': 'White Wine (Glass)', 'price': '8.99', 'category': 'Drinks', 'image_emoji': '🥂', 'preparation_time': 1, 'description': 'House selection'},
        ]
        
        for item_data in menu_items_data:
            cat_name = item_data.pop('category')
            item_data['category'] = categories[cat_name]
            item_data['price'] = Decimal(item_data['price'])
            
            item, created = MenuItem.objects.get_or_create(
                name=item_data['name'],
                defaults=item_data
            )
            if created:
                self.stdout.write(f"✅ Created menu item: {item.name}")
        
        # Create tables
        table_configs = [
            {'number': 1, 'capacity': 2, 'location': 'Window'},
            {'number': 2, 'capacity': 2, 'location': 'Window'},
            {'number': 3, 'capacity': 4, 'location': 'Main Hall'},
            {'number': 4, 'capacity': 4, 'location': 'Main Hall'},
            {'number': 5, 'capacity': 4, 'location': 'Main Hall'},
            {'number': 6, 'capacity': 6, 'location': 'Main Hall'},
            {'number': 7, 'capacity': 6, 'location': 'Patio'},
            {'number': 8, 'capacity': 8, 'location': 'Private Room'},
            {'number': 9, 'capacity': 4, 'location': 'Patio'},
            {'number': 10, 'capacity': 2, 'location': 'Bar'},
        ]
        
        for table_data in table_configs:
            table, created = Table.objects.get_or_create(
                number=table_data['number'],
                defaults=table_data
            )
            if created:
                self.stdout.write(f"✅ Created table: Table {table.number}")
        
        # Create some sample orders
        if not Order.objects.exists():
            waiter = User.objects.filter(role='waiter').first() or User.objects.first()
            table = Table.objects.first()
            
            if waiter and table:
                # Create a sample order
                order = Order.objects.create(
                    table=table,
                    waiter=waiter,
                    status='preparing',
                    notes='No onions please'
                )
                
                # Add some items
                items = MenuItem.objects.filter(is_available=True)[:3]
                for menu_item in items:
                    OrderItem.objects.create(
                        order=order,
                        menu_item=menu_item,
                        quantity=1,
                        unit_price=menu_item.price
                    )
                
                order.calculate_total()
                table.status = 'occupied'
                table.save()
                
                self.stdout.write(f"✅ Created sample order: Order #{order.id}")
        
        self.stdout.write(self.style.SUCCESS('\n🎉 Database seeding complete!'))
        self.stdout.write(self.style.SUCCESS('📝 Login credentials: admin / admin123'))
