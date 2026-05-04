"""
Models for Yummy Restaurant Dashboard
=====================================
Custom User model with role-based access + Restaurant entities
"""

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom User model with restaurant-specific roles.
    Extends Django's AbstractUser to add role field.
    """
    class Role(models.TextChoices):
        ADMIN = 'admin', 'Admin'
        MANAGER = 'manager', 'Manager'
        WAITER = 'waiter', 'Waiter'
        CHEF = 'chef', 'Chef'
    
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.WAITER
    )
    phone = models.CharField(max_length=20, blank=True)
    avatar_emoji = models.CharField(max_length=10, default='👤')
    
    class Meta:
        ordering = ['-date_joined']
    
    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"


class Category(models.Model):
    """Menu item categories like Pizza, Drinks, Desserts"""
    name = models.CharField(max_length=100, unique=True)
    emoji = models.CharField(max_length=10, default='🍽️')
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['name']
    
    def __str__(self):
        return f"{self.emoji} {self.name}"


class MenuItem(models.Model):
    """Individual menu items (dishes, drinks, etc.)"""
    name = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='items'
    )
    image_emoji = models.CharField(max_length=10, default='🍽️')
    is_available = models.BooleanField(default=True)
    preparation_time = models.PositiveIntegerField(
        default=15,
        help_text='Preparation time in minutes'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['category', 'name']
    
    def __str__(self):
        return f"{self.image_emoji} {self.name} - ${self.price}"


class Table(models.Model):
    """Restaurant tables"""
    class Status(models.TextChoices):
        AVAILABLE = 'available', 'Available'
        OCCUPIED = 'occupied', 'Occupied'
        RESERVED = 'reserved', 'Reserved'
        MAINTENANCE = 'maintenance', 'Maintenance'
    
    number = models.PositiveIntegerField(unique=True)
    capacity = models.PositiveIntegerField(default=4)
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.AVAILABLE
    )
    location = models.CharField(
        max_length=50,
        blank=True,
        help_text='e.g., Window, Patio, Main Hall'
    )
    
    class Meta:
        ordering = ['number']
    
    def __str__(self):
        return f"Table {self.number} ({self.capacity} seats)"


class Order(models.Model):
    """Customer orders"""
    class Status(models.TextChoices):
        PENDING = 'pending', 'Pending'
        CONFIRMED = 'confirmed', 'Confirmed'
        PREPARING = 'preparing', 'Preparing'
        READY = 'ready', 'Ready'
        SERVED = 'served', 'Served'
        PAID = 'paid', 'Paid'
        CANCELLED = 'cancelled', 'Cancelled'
    
    table = models.ForeignKey(
        Table,
        on_delete=models.SET_NULL,
        null=True,
        related_name='orders'
    )
    waiter = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        related_name='orders_taken'
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )
    notes = models.TextField(blank=True)
    total = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Order #{self.id} - Table {self.table.number if self.table else 'N/A'}"
    
    def calculate_total(self):
        """Calculate and update total from order items"""
        self.total = sum(
            item.quantity * item.unit_price 
            for item in self.items.all()
        )
        self.save(update_fields=['total'])
        return self.total


class OrderItem(models.Model):
    """Individual items within an order"""
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name='items'
    )
    menu_item = models.ForeignKey(
        MenuItem,
        on_delete=models.SET_NULL,
        null=True
    )
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    notes = models.CharField(max_length=200, blank=True)
    
    class Meta:
        ordering = ['id']
    
    def __str__(self):
        return f"{self.quantity}x {self.menu_item.name if self.menu_item else 'Unknown'}"
    
    @property
    def subtotal(self):
        return self.quantity * self.unit_price
    
    def save(self, *args, **kwargs):
        # Auto-set unit_price from menu_item if not provided
        if not self.unit_price and self.menu_item:
            self.unit_price = self.menu_item.price
        super().save(*args, **kwargs)
