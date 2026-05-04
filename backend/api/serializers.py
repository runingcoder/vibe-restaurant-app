"""
Serializers for Yummy Restaurant Dashboard
===========================================
Convert Django models to/from JSON for the API
"""

from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import Category, MenuItem, Table, Order, OrderItem

User = get_user_model()


# =============================================================================
# User Serializers
# =============================================================================

class UserSerializer(serializers.ModelSerializer):
    """Full user details serializer"""
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'role_display', 'phone', 'avatar_emoji',
            'is_active', 'date_joined', 'last_login'
        ]
        read_only_fields = ['date_joined', 'last_login']


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating new users with password"""
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'role', 'phone', 'avatar_emoji'
        ]
    
    def validate(self, attrs):
        if attrs['password'] != attrs.pop('password_confirm'):
            raise serializers.ValidationError({
                'password_confirm': 'Passwords do not match'
            })
        return attrs
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating user (without password)"""
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'phone', 'avatar_emoji', 'is_active'
        ]


class ChangePasswordSerializer(serializers.Serializer):
    """Serializer for password change"""
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, min_length=8)


# =============================================================================
# Category Serializers
# =============================================================================

class CategorySerializer(serializers.ModelSerializer):
    """Category serializer with item count"""
    item_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'emoji', 'description', 'is_active', 'item_count', 'created_at']
    
    def get_item_count(self, obj):
        return obj.items.filter(is_available=True).count()


# =============================================================================
# Menu Item Serializers
# =============================================================================

class MenuItemSerializer(serializers.ModelSerializer):
    """Full menu item serializer"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_emoji = serializers.CharField(source='category.emoji', read_only=True)
    
    class Meta:
        model = MenuItem
        fields = [
            'id', 'name', 'description', 'price', 'category', 
            'category_name', 'category_emoji', 'image_emoji',
            'is_available', 'preparation_time', 'created_at', 'updated_at'
        ]


class MenuItemSimpleSerializer(serializers.ModelSerializer):
    """Simplified menu item for dropdowns/lists"""
    class Meta:
        model = MenuItem
        fields = ['id', 'name', 'price', 'image_emoji', 'is_available']


# =============================================================================
# Table Serializers
# =============================================================================

class TableSerializer(serializers.ModelSerializer):
    """Table serializer with status display"""
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    current_order = serializers.SerializerMethodField()
    
    class Meta:
        model = Table
        fields = [
            'id', 'number', 'capacity', 'status', 'status_display',
            'location', 'current_order'
        ]
    
    def get_current_order(self, obj):
        """Get current active order for this table"""
        active_order = obj.orders.exclude(
            status__in=['paid', 'cancelled']
        ).first()
        if active_order:
            return {
                'id': active_order.id,
                'status': active_order.status,
                'total': str(active_order.total)
            }
        return None


# =============================================================================
# Order Serializers
# =============================================================================

class OrderItemSerializer(serializers.ModelSerializer):
    """Order item serializer"""
    menu_item_name = serializers.CharField(source='menu_item.name', read_only=True)
    menu_item_emoji = serializers.CharField(source='menu_item.image_emoji', read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = OrderItem
        fields = [
            'id', 'menu_item', 'menu_item_name', 'menu_item_emoji',
            'quantity', 'unit_price', 'notes', 'subtotal'
        ]


class OrderSerializer(serializers.ModelSerializer):
    """Full order serializer with nested items"""
    items = OrderItemSerializer(many=True, read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    table_number = serializers.IntegerField(source='table.number', read_only=True)
    waiter_name = serializers.CharField(source='waiter.username', read_only=True)
    item_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Order
        fields = [
            'id', 'table', 'table_number', 'waiter', 'waiter_name',
            'status', 'status_display', 'notes', 'total',
            'items', 'item_count', 'created_at', 'updated_at'
        ]
        read_only_fields = ['total']
    
    def get_item_count(self, obj):
        return obj.items.count()


class OrderCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating orders with items"""
    items = serializers.ListField(
        child=serializers.DictField(),
        write_only=True
    )
    
    class Meta:
        model = Order
        fields = ['id', 'table', 'notes', 'items']
    
    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        # Set waiter to current user
        validated_data['waiter'] = self.context['request'].user
        order = Order.objects.create(**validated_data)
        
        # Create order items
        for item_data in items_data:
            menu_item = MenuItem.objects.get(id=item_data['menu_item_id'])
            OrderItem.objects.create(
                order=order,
                menu_item=menu_item,
                quantity=item_data.get('quantity', 1),
                unit_price=menu_item.price,
                notes=item_data.get('notes', '')
            )
        
        # Calculate total
        order.calculate_total()
        
        # Update table status
        if order.table:
            order.table.status = 'occupied'
            order.table.save()
        
        return order


class OrderUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating order status"""
    class Meta:
        model = Order
        fields = ['status', 'notes']


# =============================================================================
# Dashboard Stats Serializers
# =============================================================================

class DashboardStatsSerializer(serializers.Serializer):
    """Dashboard statistics"""
    total_menu_items = serializers.IntegerField()
    available_menu_items = serializers.IntegerField()
    total_tables = serializers.IntegerField()
    available_tables = serializers.IntegerField()
    occupied_tables = serializers.IntegerField()
    pending_orders = serializers.IntegerField()
    today_orders = serializers.IntegerField()
    today_revenue = serializers.DecimalField(max_digits=10, decimal_places=2)
    total_staff = serializers.IntegerField()
