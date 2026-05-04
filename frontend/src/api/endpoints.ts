/**
 * =============================================================================
 * API ENDPOINTS - api/endpoints.ts
 * =============================================================================
 * 
 * This file contains all API endpoint functions.
 * Each function wraps an Axios call to a specific endpoint.
 * 
 * WHY SEPARATE API FUNCTIONS?
 * ===========================
 * - Single source of truth for API structure
 * - Easy to update if endpoints change
 * - Type-safe requests and responses
 * - Cleaner components (don't need to know endpoint URLs)
 * 
 * NAMING CONVENTION:
 * ==================
 * - get* - GET requests (fetch data)
 * - create* - POST requests (create new)
 * - update* - PUT/PATCH requests (modify existing)
 * - delete* - DELETE requests (remove)
 * - *List - Returns paginated list
 * - *All - Returns all items (no pagination)
 */

import api from './axios';
import type {
  User,
  UserCreateData,
  UserUpdateData,
  Category,
  CategoryCreateData,
  MenuItem,
  MenuItemCreateData,
  Table,
  TableCreateData,
  Order,
  OrderCreateData,
  OrderStatus,
  TableStatus,
  DashboardStats,
  LoginCredentials,
  AuthTokens,
  PaginatedResponse,
} from '../types';

// =============================================================================
// AUTH ENDPOINTS
// =============================================================================

/**
 * Login with username and password
 * Returns JWT tokens and user data
 */
export const login = async (credentials: LoginCredentials): Promise<AuthTokens> => {
  const response = await api.post<AuthTokens>('/auth/login/', credentials);
  return response.data;
};

/**
 * Refresh access token using refresh token
 * Called automatically by interceptor, but exposed here if needed
 */
export const refreshToken = async (refresh: string): Promise<{ access: string; refresh: string }> => {
  const response = await api.post('/auth/refresh/', { refresh });
  return response.data;
};

// =============================================================================
// USER ENDPOINTS
// =============================================================================

/**
 * Get paginated list of users
 * 
 * @param page - Page number (1-indexed)
 * @param search - Optional search query
 * @param filters - Optional filters (role, is_active)
 */
export const getUsers = async (
  page: number = 1,
  search?: string,
  filters?: { role?: string; is_active?: boolean }
): Promise<PaginatedResponse<User>> => {
  const params = new URLSearchParams();
  params.append('page', String(page));
  if (search) params.append('search', search);
  if (filters?.role) params.append('role', filters.role);
  if (filters?.is_active !== undefined) params.append('is_active', String(filters.is_active));
  
  const response = await api.get<PaginatedResponse<User>>(`/users/?${params}`);
  return response.data;
};

/**
 * Get current logged-in user
 */
export const getCurrentUser = async (): Promise<User> => {
  const response = await api.get<User>('/users/me/');
  return response.data;
};

/**
 * Get user by ID
 */
export const getUser = async (id: number): Promise<User> => {
  const response = await api.get<User>(`/users/${id}/`);
  return response.data;
};

/**
 * Create new user
 */
export const createUser = async (data: UserCreateData): Promise<User> => {
  const response = await api.post<User>('/users/', data);
  return response.data;
};

/**
 * Update user
 */
export const updateUser = async (id: number, data: UserUpdateData): Promise<User> => {
  const response = await api.patch<User>(`/users/${id}/`, data);
  return response.data;
};

/**
 * Delete user
 */
export const deleteUser = async (id: number): Promise<void> => {
  await api.delete(`/users/${id}/`);
};

// =============================================================================
// CATEGORY ENDPOINTS
// =============================================================================

/**
 * Get all categories (no pagination)
 */
export const getCategories = async (): Promise<Category[]> => {
  const response = await api.get<Category[]>('/categories/');
  return response.data;
};

/**
 * Create category
 */
export const createCategory = async (data: CategoryCreateData): Promise<Category> => {
  const response = await api.post<Category>('/categories/', data);
  return response.data;
};

/**
 * Update category
 */
export const updateCategory = async (id: number, data: Partial<CategoryCreateData>): Promise<Category> => {
  const response = await api.patch<Category>(`/categories/${id}/`, data);
  return response.data;
};

/**
 * Delete category
 */
export const deleteCategory = async (id: number): Promise<void> => {
  await api.delete(`/categories/${id}/`);
};

// =============================================================================
// MENU ITEM ENDPOINTS
// =============================================================================

/**
 * Get paginated list of menu items
 * 
 * IMPORTANT FOR LEARNING PAGINATION:
 * - page: Which page to fetch (1-indexed)
 * - search: Text search in name/description
 * - category: Filter by category ID
 * - is_available: Filter by availability
 * - ordering: Sort field (prefix with - for descending)
 * 
 * The response contains:
 * - count: Total items across ALL pages
 * - next: URL of next page (null if last page)
 * - previous: URL of previous page (null if first page)
 * - results: Array of items for THIS page
 */
export const getMenuItems = async (
  page: number = 1,
  search?: string,
  filters?: { category?: number; is_available?: boolean },
  ordering?: string
): Promise<PaginatedResponse<MenuItem>> => {
  const params = new URLSearchParams();
  params.append('page', String(page));
  if (search) params.append('search', search);
  if (filters?.category) params.append('category', String(filters.category));
  if (filters?.is_available !== undefined) params.append('is_available', String(filters.is_available));
  if (ordering) params.append('ordering', ordering);
  
  const response = await api.get<PaginatedResponse<MenuItem>>(`/menu-items/?${params}`);
  return response.data;
};

/**
 * Get all menu items (no pagination) - useful for dropdowns
 */
export const getAllMenuItems = async (): Promise<MenuItem[]> => {
  // DRF returns paginated by default, we can request a large page
  const response = await api.get<PaginatedResponse<MenuItem>>('/menu-items/?page_size=1000');
  return response.data.results;
};

/**
 * Get single menu item by ID
 */
export const getMenuItem = async (id: number): Promise<MenuItem> => {
  const response = await api.get<MenuItem>(`/menu-items/${id}/`);
  return response.data;
};

/**
 * Create menu item
 */
export const createMenuItem = async (data: MenuItemCreateData): Promise<MenuItem> => {
  const response = await api.post<MenuItem>('/menu-items/', data);
  return response.data;
};

/**
 * Update menu item
 */
export const updateMenuItem = async (id: number, data: Partial<MenuItemCreateData>): Promise<MenuItem> => {
  const response = await api.patch<MenuItem>(`/menu-items/${id}/`, data);
  return response.data;
};

/**
 * Delete menu item
 */
export const deleteMenuItem = async (id: number): Promise<void> => {
  await api.delete(`/menu-items/${id}/`);
};

/**
 * Toggle menu item availability
 */
export const toggleMenuItemAvailability = async (id: number): Promise<MenuItem> => {
  const response = await api.post<MenuItem>(`/menu-items/${id}/toggle_availability/`);
  return response.data;
};

// =============================================================================
// TABLE ENDPOINTS
// =============================================================================

/**
 * Get all tables (no pagination)
 */
export const getTables = async (status?: TableStatus): Promise<Table[]> => {
  const params = status ? `?status=${status}` : '';
  const response = await api.get<Table[]>(`/tables/${params}`);
  return response.data;
};

/**
 * Create table
 */
export const createTable = async (data: TableCreateData): Promise<Table> => {
  const response = await api.post<Table>('/tables/', data);
  return response.data;
};

/**
 * Update table
 */
export const updateTable = async (id: number, data: Partial<TableCreateData>): Promise<Table> => {
  const response = await api.patch<Table>(`/tables/${id}/`, data);
  return response.data;
};

/**
 * Delete table
 */
export const deleteTable = async (id: number): Promise<void> => {
  await api.delete(`/tables/${id}/`);
};

/**
 * Update table status
 */
export const updateTableStatus = async (id: number, status: TableStatus): Promise<Table> => {
  const response = await api.post<Table>(`/tables/${id}/update_status/`, { status });
  return response.data;
};

// =============================================================================
// ORDER ENDPOINTS
// =============================================================================

/**
 * Get paginated list of orders
 */
export const getOrders = async (
  page: number = 1,
  filters?: { status?: OrderStatus; table?: number }
): Promise<PaginatedResponse<Order>> => {
  const params = new URLSearchParams();
  params.append('page', String(page));
  if (filters?.status) params.append('status', filters.status);
  if (filters?.table) params.append('table', String(filters.table));
  
  const response = await api.get<PaginatedResponse<Order>>(`/orders/?${params}`);
  return response.data;
};

/**
 * Get single order by ID
 */
export const getOrder = async (id: number): Promise<Order> => {
  const response = await api.get<Order>(`/orders/${id}/`);
  return response.data;
};

/**
 * Create new order
 */
export const createOrder = async (data: OrderCreateData): Promise<Order> => {
  const response = await api.post<Order>('/orders/', data);
  return response.data;
};

/**
 * Update order status
 */
export const updateOrderStatus = async (id: number, status: OrderStatus): Promise<Order> => {
  const response = await api.post<Order>(`/orders/${id}/update_status/`, { status });
  return response.data;
};

/**
 * Add item to existing order
 */
export const addOrderItem = async (
  orderId: number,
  data: { menu_item_id: number; quantity: number; notes?: string }
): Promise<Order> => {
  const response = await api.post<Order>(`/orders/${orderId}/add_item/`, data);
  return response.data;
};

/**
 * Remove item from order
 */
export const removeOrderItem = async (orderId: number, itemId: number): Promise<Order> => {
  const response = await api.delete<Order>(`/orders/${orderId}/remove_item/`, {
    data: { item_id: itemId }
  });
  return response.data;
};

/**
 * Delete order
 */
export const deleteOrder = async (id: number): Promise<void> => {
  await api.delete(`/orders/${id}/`);
};

// =============================================================================
// DASHBOARD ENDPOINTS
// =============================================================================

/**
 * Get dashboard statistics
 */
export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get<DashboardStats>('/dashboard/stats/');
  return response.data;
};

/**
 * Get recent orders for dashboard
 */
export const getRecentOrders = async (): Promise<Order[]> => {
  const response = await api.get<Order[]>('/dashboard/recent_orders/');
  return response.data;
};
