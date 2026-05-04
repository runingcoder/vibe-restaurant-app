"""
Add American Menu Items Management Command
==========================================
Creates 11+ American-themed menu items to test pagination in search
"""

from decimal import Decimal
from django.core.management.base import BaseCommand
from api.models import Category, MenuItem


class Command(BaseCommand):
    help = 'Adds American-themed menu items for pagination testing'

    def handle(self, *args, **options):
        self.stdout.write('🇺🇸 Adding American menu items...')
        
        # Get or create an American category
        american_cat, created = Category.objects.get_or_create(
            name='American Classics',
            defaults={
                'emoji': '🇺🇸',
                'description': 'Classic American comfort food favorites',
                'is_active': True,
            }
        )
        if created:
            self.stdout.write(self.style.SUCCESS(f'✅ Created category: American Classics'))
        
        # American menu items (11+ items for pagination testing)
        american_items = [
            {
                'name': 'American Burger',
                'description': 'Classic beef patty with lettuce, tomato, onion, and special sauce',
                'price': Decimal('14.99'),
                'image_emoji': '🍔',
                'preparation_time': 15,
            },
            {
                'name': 'American Cheeseburger',
                'description': 'Our classic burger topped with melted American cheese',
                'price': Decimal('15.99'),
                'image_emoji': '🧀',
                'preparation_time': 15,
            },
            {
                'name': 'American BBQ Ribs',
                'description': 'Slow-cooked pork ribs with tangy American BBQ sauce',
                'price': Decimal('24.99'),
                'image_emoji': '🍖',
                'preparation_time': 25,
            },
            {
                'name': 'American Hot Dog',
                'description': 'All-beef frankfurter in a soft bun with mustard and ketchup',
                'price': Decimal('8.99'),
                'image_emoji': '🌭',
                'preparation_time': 10,
            },
            {
                'name': 'American Buffalo Wings',
                'description': 'Crispy chicken wings tossed in spicy buffalo sauce',
                'price': Decimal('13.99'),
                'image_emoji': '🍗',
                'preparation_time': 20,
            },
            {
                'name': 'American Mac & Cheese',
                'description': 'Creamy macaroni with three cheese blend, baked to perfection',
                'price': Decimal('11.99'),
                'image_emoji': '🧈',
                'preparation_time': 15,
            },
            {
                'name': 'American Club Sandwich',
                'description': 'Triple-decker with turkey, bacon, lettuce, tomato, and mayo',
                'price': Decimal('12.99'),
                'image_emoji': '🥪',
                'preparation_time': 12,
            },
            {
                'name': 'American Apple Pie',
                'description': 'Warm apple pie with cinnamon, served à la mode',
                'price': Decimal('7.99'),
                'image_emoji': '🥧',
                'preparation_time': 8,
            },
            {
                'name': 'American Pancake Stack',
                'description': 'Fluffy buttermilk pancakes with maple syrup and butter',
                'price': Decimal('10.99'),
                'image_emoji': '🥞',
                'preparation_time': 15,
            },
            {
                'name': 'American Fried Chicken',
                'description': 'Southern-style crispy fried chicken with honey drizzle',
                'price': Decimal('16.99'),
                'image_emoji': '🍗',
                'preparation_time': 20,
            },
            {
                'name': 'American Loaded Fries',
                'description': 'Crispy fries topped with cheese, bacon, and sour cream',
                'price': Decimal('9.99'),
                'image_emoji': '🍟',
                'preparation_time': 12,
            },
            {
                'name': 'American Milkshake',
                'description': 'Thick and creamy vanilla, chocolate, or strawberry shake',
                'price': Decimal('6.99'),
                'image_emoji': '🥤',
                'preparation_time': 5,
            },
            {
                'name': 'American BLT Sandwich',
                'description': 'Crispy bacon, fresh lettuce, and ripe tomato on toasted bread',
                'price': Decimal('10.99'),
                'image_emoji': '🥓',
                'preparation_time': 10,
            },
        ]
        
        created_count = 0
        for item_data in american_items:
            item, created = MenuItem.objects.get_or_create(
                name=item_data['name'],
                defaults={
                    'category': american_cat,
                    **item_data,
                }
            )
            if created:
                self.stdout.write(f"✅ Created: {item.name}")
                created_count += 1
            else:
                self.stdout.write(f"⏭️  Already exists: {item.name}")
        
        self.stdout.write('')
        self.stdout.write(self.style.SUCCESS(
            f'🎉 Done! Created {created_count} new American menu items.'
        ))
        self.stdout.write(f'📝 Total American items: {MenuItem.objects.filter(name__startswith="American").count()}')
        self.stdout.write('🔍 Search for "American" to test pagination!')
