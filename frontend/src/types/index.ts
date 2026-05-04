/**
 * =============================================================================
 * TYPESCRIPT TYPES - types/index.ts
 * =============================================================================
 * 
 * This file contains all TypeScript interfaces for our application.
 * 
 * WHY USE TYPESCRIPT INTERFACES?
 * - Catch errors at compile time (before running the code)
 * - Better IDE autocomplete and documentation
 * - Self-documenting code - you know what shape data should have
 * - Makes refactoring safer
 * 
 * NAMING CONVENTIONS:
 * - Prefix with 'I' is optional (IUser vs User) - we'll skip it for cleaner code
 * - Use PascalCase for type/interface names
 * - Match backend API field names exactly for easy mapping
 */

// =============================================================================
// USER TYPES
// =============================================================================

/**
 * User roles in the restaurant system
 * Using a union type instead of enum for better type inference
 */
export type UserRole = 'admin' | 'manager' | 'waiter' | 'chef';

/**
 * Full user object as returned by the API
 * This matches the Django User model serialized by UserSerializer
 */
export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  role_display: string;  // Human-readable role name from Django
  phone: string;
  avatar_emoji: string;
  is_active: boolean;
  date_joined: string;   // ISO date string
  last_login: string | null;
}

/**
 * Data required to create a new user
 * Note: password_confirm is handled by the form, sent to backend
 */
export interface UserCreateData {
  username: string;
  email: string;
  password: string;
  password_confirm: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  phone?: string;
  avatar_emoji?: string;
}

/**
 * Data for updating an existing user (no password)
 */
export interface UserUpdateData {
  username?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  role?: UserRole;
  phone?: string;
  avatar_emoji?: string;
  is_active?: boolean;
}

// =============================================================================
// CATEGORY TYPES
// =============================================================================

export interface Category {
  id: number;
  name: string;
  emoji: string;
  description: string;
  is_active: boolean;
  item_count: number;
  created_at: string;
}

export interface CategoryCreateData {
  name: string;
  emoji?: string;
  description?: string;
  is_active?: boolean;
}

// =============================================================================
// MENU ITEM TYPES
// =============================================================================

export interface MenuItem {
  id: number;
  name: string;
  description: string;
  price: number;            // Note: Django sends as string, we parse to number
  category: number;         // Foreign key ID
  category_name: string;    // Populated by serializer
  category_emoji: string;
  image_emoji: string;
  is_available: boolean;
  preparation_time: number; // Minutes
  created_at: string;
  updated_at: string;
}

export interface MenuItemCreateData {
  name: string;
  description?: string;
  price: number;
  category: number;
  image_emoji?: string;
  is_available?: boolean;
  preparation_time?: number;
}

// =============================================================================
// TABLE TYPES
// =============================================================================

export type TableStatus = 'available' | 'occupied' | 'reserved' | 'maintenance';

export interface Table {
  id: number;
  number: number;
  capacity: number;
  status: TableStatus;
  status_display: string;
  location: string;
  current_order: {
    id: number;
    status: string;
    total: string;
  } | null;
}

export interface TableCreateData {
  number: number;
  capacity: number;
  status?: TableStatus;
  location?: string;
}

// =============================================================================
// ORDER TYPES
// =============================================================================

export type OrderStatus = 
  | 'pending' 
  | 'confirmed' 
  | 'preparing' 
  | 'ready' 
  | 'served' 
  | 'paid' 
  | 'cancelled';

export interface OrderItem {
  id: number;
  menu_item: number;
  menu_item_name: string;
  menu_item_emoji: string;
  quantity: number;
  unit_price: number;
  notes: string;
  subtotal: number;
}

export interface Order {
  id: number;
  table: number | null;
  table_number: number | null;
  waiter: number | null;
  waiter_name: string | null;
  status: OrderStatus;
  status_display: string;
  notes: string;
  total: number;
  items: OrderItem[];
  item_count: number;
  created_at: string;
  updated_at: string;
}

export interface OrderCreateData {
  table: number;
  notes?: string;
  items: Array<{
    menu_item_id: number;
    quantity: number;
    notes?: string;
  }>;
}

// =============================================================================
// DASHBOARD TYPES
// =============================================================================

export interface DashboardStats {
  total_menu_items: number;
  available_menu_items: number;
  total_tables: number;
  available_tables: number;
  occupied_tables: number;
  pending_orders: number;
  today_orders: number;
  today_revenue: number;
  total_staff: number;
}

// =============================================================================
// AUTH TYPES
// =============================================================================

/**
 * Login request payload
 */
export interface LoginCredentials {
  username: string;
  password: string;
}

/**
 * JWT token response from /api/auth/login/
 * SimpleJWT returns access + refresh tokens, we also get user data
 */
export interface AuthTokens {
  access: string;
  refresh: string;
  user: User;
}

/**
 * Token refresh response
 */
export interface RefreshTokenResponse {
  access: string;
  refresh: string;
}

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

/**
 * Paginated response from Django REST Framework
 * DRF's PageNumberPagination returns this structure
 * 
 * IMPORTANT FOR PAGINATION:
 * - count: Total number of items across ALL pages
 * - next/previous: Full URLs to next/previous pages (or null)
 * - results: Array of items for the current page
 */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

/**
 * Generic API error response
 */
export interface ApiError {
  detail?: string;
  message?: string;
  [key: string]: unknown; // For field-specific errors
}
