"""
ViewSets for Yummy Restaurant Dashboard
========================================
REST API endpoints using DRF ViewSets
"""

from datetime import date
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.db.models import Sum, Count, Q
from django.utils import timezone
from rest_framework import viewsets, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django_filters.rest_framework import DjangoFilterBackend
from drf_yasg.utils import swagger_auto_schema
from drf_yasg import openapi

from .models import Category, MenuItem, Table, Order, OrderItem
from .serializers import (
    UserSerializer, UserCreateSerializer, UserUpdateSerializer,
    ChangePasswordSerializer, CategorySerializer, MenuItemSerializer,
    TableSerializer, OrderSerializer, OrderCreateSerializer,
    OrderUpdateSerializer, DashboardStatsSerializer
)

User = get_user_model()


# =============================================================================
# Custom Token Serializer (includes user data in login response)
# =============================================================================

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Add user data to token response"""
    
    def validate(self, attrs):
        data = super().validate(attrs)
        # Add user info to response
        data['user'] = UserSerializer(self.user).data
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    """Custom login view that returns user data with tokens"""
    serializer_class = CustomTokenObtainPairSerializer


# =============================================================================
# User ViewSet
# =============================================================================

class UserViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing users (staff members).
    
    Endpoints:
    - GET /api/users/ - List all users (with pagination)
    - POST /api/users/ - Create new user
    - GET /api/users/{id}/ - Get user details
    - PUT /api/users/{id}/ - Update user
    - DELETE /api/users/{id}/ - Delete user
    - GET /api/users/me/ - Get current logged-in user
    - POST /api/users/{id}/change_password/ - Change password
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer  # Default for GET requests
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['username', 'email', 'first_name', 'last_name']
    filterset_fields = ['role', 'is_active']
    ordering_fields = ['username', 'date_joined', 'role']
    ordering = ['-date_joined']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return UserUpdateSerializer
        return UserSerializer
    
    @swagger_auto_schema(request_body=UserCreateSerializer)
    def create(self, request, *args, **kwargs):
        """Create a new user"""
        return super().create(request, *args, **kwargs)
    
    @swagger_auto_schema(request_body=UserUpdateSerializer)
    def update(self, request, *args, **kwargs):
        """Update a user"""
        return super().update(request, *args, **kwargs)
    
    @swagger_auto_schema(request_body=UserUpdateSerializer)
    def partial_update(self, request, *args, **kwargs):
        """Partially update a user"""
        return super().partial_update(request, *args, **kwargs)
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current authenticated user"""
        serializer = UserSerializer(request.user)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def change_password(self, request, pk=None):
        """Change user password"""
        user = self.get_object()
        serializer = ChangePasswordSerializer(data=request.data)
        
        if serializer.is_valid():
            if not user.check_password(serializer.data['old_password']):
                return Response(
                    {'old_password': 'Wrong password'},
                    status=status.HTTP_400_BAD_REQUEST
                )
            user.set_password(serializer.data['new_password'])
            user.save()
            return Response({'status': 'Password changed successfully'})
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


# =============================================================================
# Category ViewSet
# =============================================================================

class CategoryViewSet(viewsets.ModelViewSet):
    """
    ViewSet for menu categories.
    
    Endpoints:
    - GET /api/categories/ - List all categories
    - POST /api/categories/ - Create category
    - GET /api/categories/{id}/ - Get category details
    - PUT /api/categories/{id}/ - Update category
    - DELETE /api/categories/{id}/ - Delete category
    """
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name']
    pagination_class = None  # Return all categories (usually few)


# =============================================================================
# Menu Item ViewSet
# =============================================================================

class MenuItemViewSet(viewsets.ModelViewSet):
    """
    ViewSet for menu items with filtering and pagination.
    
    Endpoints:
    - GET /api/menu-items/ - List items (paginated)
    - POST /api/menu-items/ - Create item
    - GET /api/menu-items/{id}/ - Get item details
    - PUT /api/menu-items/{id}/ - Update item
    - DELETE /api/menu-items/{id}/ - Delete item
    - POST /api/menu-items/{id}/toggle_availability/ - Toggle availability
    """
    queryset = MenuItem.objects.select_related('category').all()
    serializer_class = MenuItemSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description']
    filterset_fields = ['category', 'is_available']
    ordering_fields = ['name', 'price', 'created_at']
    ordering = ['category', 'name']
    
    @swagger_auto_schema(request_body=MenuItemSerializer)
    def create(self, request, *args, **kwargs):
        """Create a new menu item"""
        return super().create(request, *args, **kwargs)
    
    @swagger_auto_schema(request_body=MenuItemSerializer)
    def update(self, request, *args, **kwargs):
        """Update a menu item"""
        return super().update(request, *args, **kwargs)
    
    @action(detail=True, methods=['post'])
    def toggle_availability(self, request, pk=None):
        """Toggle menu item availability"""
        item = self.get_object()
        item.is_available = not item.is_available
        item.save()
        return Response(MenuItemSerializer(item).data)


# =============================================================================
# Table ViewSet
# =============================================================================

class TableViewSet(viewsets.ModelViewSet):
    """
    ViewSet for restaurant tables.
    
    Endpoints:
    - GET /api/tables/ - List all tables
    - POST /api/tables/ - Create table
    - GET /api/tables/{id}/ - Get table details
    - PUT /api/tables/{id}/ - Update table
    - DELETE /api/tables/{id}/ - Delete table
    - POST /api/tables/{id}/update_status/ - Update table status
    """
    queryset = Table.objects.all()
    serializer_class = TableSerializer
    filter_backends = [DjangoFilterBackend, filters.OrderingFilter]
    filterset_fields = ['status']
    ordering_fields = ['number']
    ordering = ['number']
    pagination_class = None  # Return all tables
    
    @swagger_auto_schema(request_body=TableSerializer)
    def create(self, request, *args, **kwargs):
        """Create a new table"""
        return super().create(request, *args, **kwargs)
    
    @swagger_auto_schema(request_body=TableSerializer)
    def update(self, request, *args, **kwargs):
        """Update a table"""
        return super().update(request, *args, **kwargs)
    
    @swagger_auto_schema(request_body=openapi.Schema(
        type=openapi.TYPE_OBJECT,
        properties={'status': openapi.Schema(type=openapi.TYPE_STRING, enum=['available', 'occupied', 'reserved', 'maintenance'])}
    ))
    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update table status"""
        table = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in dict(Table.Status.choices):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        table.status = new_status
        table.save()
        return Response(TableSerializer(table).data)


# =============================================================================
# Order ViewSet
# =============================================================================

class OrderViewSet(viewsets.ModelViewSet):
    """
    ViewSet for orders with full CRUD + status management.
    
    Endpoints:
    - GET /api/orders/ - List orders (paginated)
    - POST /api/orders/ - Create order
    - GET /api/orders/{id}/ - Get order details
    - PUT /api/orders/{id}/ - Update order
    - DELETE /api/orders/{id}/ - Delete order
    - POST /api/orders/{id}/update_status/ - Update order status
    - POST /api/orders/{id}/add_item/ - Add item to order
    - DELETE /api/orders/{id}/remove_item/ - Remove item from order
    """
    queryset = Order.objects.select_related('table', 'waiter').prefetch_related('items__menu_item').all()
    serializer_class = OrderSerializer  # Default for GET requests
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'table', 'waiter']
    search_fields = ['notes', 'table__number']
    ordering_fields = ['created_at', 'total', 'status']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return OrderCreateSerializer
        elif self.action in ['update', 'partial_update']:
            return OrderUpdateSerializer
        return OrderSerializer
    
    @swagger_auto_schema(request_body=OrderCreateSerializer)
    def create(self, request, *args, **kwargs):
        """Create a new order"""
        return super().create(request, *args, **kwargs)
    
    @swagger_auto_schema(request_body=OrderUpdateSerializer)
    def update(self, request, *args, **kwargs):
        """Update an order"""
        return super().update(request, *args, **kwargs)
    
    @swagger_auto_schema(request_body=OrderUpdateSerializer)
    def partial_update(self, request, *args, **kwargs):
        """Partially update an order"""
        return super().partial_update(request, *args, **kwargs)
    
    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        """Update order status"""
        order = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in dict(Order.Status.choices):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        order.status = new_status
        order.save()
        
        # If order is paid/cancelled, free up the table
        if new_status in ['paid', 'cancelled'] and order.table:
            order.table.status = 'available'
            order.table.save()
        
        return Response(OrderSerializer(order).data)
    
    @action(detail=True, methods=['post'])
    def add_item(self, request, pk=None):
        """Add item to existing order"""
        order = self.get_object()
        menu_item_id = request.data.get('menu_item_id')
        quantity = request.data.get('quantity', 1)
        notes = request.data.get('notes', '')
        
        try:
            menu_item = MenuItem.objects.get(id=menu_item_id)
        except MenuItem.DoesNotExist:
            return Response(
                {'error': 'Menu item not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        OrderItem.objects.create(
            order=order,
            menu_item=menu_item,
            quantity=quantity,
            unit_price=menu_item.price,
            notes=notes
        )
        
        order.calculate_total()
        return Response(OrderSerializer(order).data)
    
    @action(detail=True, methods=['delete'])
    def remove_item(self, request, pk=None):
        """Remove item from order"""
        order = self.get_object()
        item_id = request.data.get('item_id')
        
        try:
            item = order.items.get(id=item_id)
            item.delete()
            order.calculate_total()
        except OrderItem.DoesNotExist:
            return Response(
                {'error': 'Order item not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        return Response(OrderSerializer(order).data)


# =============================================================================
# Dashboard ViewSet (Stats & Analytics)
# =============================================================================

class DashboardViewSet(viewsets.ViewSet):
    """
    Dashboard statistics and analytics.
    
    Endpoints:
    - GET /api/dashboard/stats/ - Get dashboard statistics
    - GET /api/dashboard/recent_orders/ - Get recent orders
    """
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get dashboard statistics"""
        today = timezone.now().date()
        
        # Menu stats
        total_menu_items = MenuItem.objects.count()
        available_menu_items = MenuItem.objects.filter(is_available=True).count()
        
        # Table stats
        total_tables = Table.objects.count()
        available_tables = Table.objects.filter(status='available').count()
        occupied_tables = Table.objects.filter(status='occupied').count()
        
        # Order stats
        pending_orders = Order.objects.filter(
            status__in=['pending', 'confirmed', 'preparing']
        ).count()
        
        today_orders = Order.objects.filter(
            created_at__date=today
        ).exclude(status='cancelled').count()
        
        today_revenue = Order.objects.filter(
            created_at__date=today,
            status='paid'
        ).aggregate(total=Sum('total'))['total'] or Decimal('0.00')
        
        # Staff stats
        total_staff = User.objects.filter(is_active=True).count()
        
        data = {
            'total_menu_items': total_menu_items,
            'available_menu_items': available_menu_items,
            'total_tables': total_tables,
            'available_tables': available_tables,
            'occupied_tables': occupied_tables,
            'pending_orders': pending_orders,
            'today_orders': today_orders,
            'today_revenue': today_revenue,
            'total_staff': total_staff,
        }
        
        serializer = DashboardStatsSerializer(data)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def recent_orders(self, request):
        """Get recent orders (last 10)"""
        orders = Order.objects.select_related('table').order_by('-created_at')[:10]
        serializer = OrderSerializer(orders, many=True)
        return Response(serializer.data)
