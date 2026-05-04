/**
 * =============================================================================
 * CUSTOM HOOKS - hooks/useApi.ts
 * =============================================================================
 * 
 * This file contains custom hooks that wrap TanStack Query (React Query).
 * 
 * WHAT IS TANSTACK QUERY?
 * =======================
 * TanStack Query is a data-fetching library that handles:
 * - Caching: Store fetched data so we don't refetch unnecessarily
 * - Deduplication: Multiple components requesting same data = 1 request
 * - Background updates: Silently refresh data when it becomes stale
 * - Loading & error states: Built-in state management for async operations
 * - Mutations: Handle create/update/delete with cache updates
 * - Pagination: Built-in support for paginated data
 * 
 * KEY CONCEPTS:
 * =============
 * 
 * 1. QUERY KEY
 *    - Unique identifier for cached data
 *    - Array format: ['users', { page: 1 }]
 *    - If key changes, data is refetched
 *    - Used to invalidate/update specific data
 * 
 * 2. QUERY FUNCTION
 *    - Async function that fetches data
 *    - Must return the data or throw an error
 *    - Receives queryKey as parameter
 * 
 * 3. useQuery RETURNS:
 *    - data: The fetched data (undefined until loaded)
 *    - isLoading: True during first fetch (no data yet)
 *    - isFetching: True during any fetch (including refetches)
 *    - isError: True if query failed
 *    - error: The error object
 *    - refetch: Function to manually refetch
 * 
 * 4. useMutation RETURNS:
 *    - mutate: Function to trigger the mutation (fire-and-forget)
 *    - mutateAsync: Function that returns a promise (await-able)
 *    - isLoading: True during mutation
 *    - isError/isSuccess: Status flags
 *    - reset: Clear mutation state
 */

import { 
  useQuery, 
  useMutation, 
  useQueryClient,
  UseQueryOptions,
  UseMutationOptions,
} from '@tanstack/react-query';
import toast from 'react-hot-toast';

import * as api from '../api/endpoints';
import { getErrorMessage } from '../api/axios';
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
  PaginatedResponse,
} from '../types';

// =============================================================================
// QUERY KEY FACTORY
// =============================================================================

/**
 * Centralized query keys for cache management
 * 
 * WHY USE A KEY FACTORY?
 * - Consistent keys across the app
 * - Type-safe key references
 * - Easy to invalidate related queries
 * 
 * STRUCTURE:
 * - all: Base key for the entity (invalidates everything for that entity)
 * - lists: All list queries
 * - list(filters): Specific list with filters
 * - details: All detail queries
 * - detail(id): Specific detail
 */
export const queryKeys = {
  // User keys
  users: {
    all: ['users'] as const,
    lists: () => [...queryKeys.users.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.users.lists(), filters] as const,
    details: () => [...queryKeys.users.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.users.details(), id] as const,
    me: () => [...queryKeys.users.all, 'me'] as const,
  },
  
  // Category keys
  categories: {
    all: ['categories'] as const,
  },
  
  // Menu item keys
  menuItems: {
    all: ['menuItems'] as const,
    lists: () => [...queryKeys.menuItems.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.menuItems.lists(), filters] as const,
    details: () => [...queryKeys.menuItems.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.menuItems.details(), id] as const,
  },
  
  // Table keys
  tables: {
    all: ['tables'] as const,
    list: (status?: TableStatus) => [...queryKeys.tables.all, { status }] as const,
  },
  
  // Order keys
  orders: {
    all: ['orders'] as const,
    lists: () => [...queryKeys.orders.all, 'list'] as const,
    list: (filters: Record<string, unknown>) => [...queryKeys.orders.lists(), filters] as const,
    details: () => [...queryKeys.orders.all, 'detail'] as const,
    detail: (id: number) => [...queryKeys.orders.details(), id] as const,
  },
  
  // Dashboard keys
  dashboard: {
    all: ['dashboard'] as const,
    stats: () => [...queryKeys.dashboard.all, 'stats'] as const,
    recentOrders: () => [...queryKeys.dashboard.all, 'recentOrders'] as const,
  },
};

// =============================================================================
// USER HOOKS
// =============================================================================

/**
 * Hook to fetch paginated users list
 * 
 * @example
 * const { data, isLoading } = useUsers({ page: 1, search: 'john' });
 * 
 * // data.results - array of users for this page
 * // data.count - total users across all pages
 * // data.next - URL of next page (or null)
 */
export function useUsers(params: {
  page?: number;
  search?: string;
  role?: string;
  is_active?: boolean;
} = {}) {
  const { page = 1, search, role, is_active } = params;
  
  return useQuery({
    // Query key includes all parameters - changes trigger refetch
    queryKey: queryKeys.users.list({ page, search, role, is_active }),
    
    // Query function - what to call to get data
    queryFn: () => api.getUsers(page, search, { role, is_active }),
    
    // Keep previous data while fetching new page (smooth pagination)
    placeholderData: (previousData) => previousData,
  });
}

/**
 * Hook to fetch current logged-in user
 */
export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.users.me(),
    queryFn: api.getCurrentUser,
  });
}

/**
 * Hook to create a new user
 * 
 * MUTATIONS vs QUERIES:
 * - Queries: Read data (GET requests)
 * - Mutations: Change data (POST, PUT, DELETE)
 * 
 * @example
 * const { mutate, isLoading } = useCreateUser();
 * 
 * // Fire and forget (shows toast on success/error)
 * mutate({ username: 'newuser', ... });
 * 
 * // Or with callbacks
 * mutate(data, {
 *   onSuccess: (user) => console.log('Created:', user),
 *   onError: (error) => console.log('Failed:', error),
 * });
 */
export function useCreateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    // What function to call
    mutationFn: (data: UserCreateData) => api.createUser(data),
    
    // Called on success
    onSuccess: () => {
      // Invalidate users list so it refetches
      // This ensures the new user appears in the list
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      toast.success('User created successfully!');
    },
    
    // Called on error
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

/**
 * Hook to update a user
 */
export function useUpdateUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UserUpdateData }) => 
      api.updateUser(id, data),
    
    onSuccess: (updatedUser) => {
      // Invalidate all user queries to refresh data
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      toast.success('User updated successfully!');
    },
    
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

/**
 * Hook to delete a user
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.deleteUser(id),
    
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all });
      toast.success('User deleted successfully!');
    },
    
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });
}

// =============================================================================
// CATEGORY HOOKS
// =============================================================================

/**
 * Hook to fetch all categories
 */
export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: api.getCategories,
    // Categories rarely change, keep them fresh longer
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CategoryCreateData) => api.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
      toast.success('Category created!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CategoryCreateData> }) =>
      api.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
      toast.success('Category updated!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
      toast.success('Category deleted!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

// =============================================================================
// MENU ITEM HOOKS
// =============================================================================

/**
 * Hook to fetch paginated menu items
 * 
 * PAGINATION EXAMPLE:
 * ===================
 * const [page, setPage] = useState(1);
 * const { data, isLoading } = useMenuItems({ page });
 * 
 * // Calculate total pages
 * const totalPages = Math.ceil((data?.count || 0) / 10);
 * 
 * // Navigation
 * <button onClick={() => setPage(p => p - 1)} disabled={page === 1}>Previous</button>
 * <span>Page {page} of {totalPages}</span>
 * <button onClick={() => setPage(p => p + 1)} disabled={page >= totalPages}>Next</button>
 */
export function useMenuItems(params: {
  page?: number;
  search?: string;
  category?: number;
  is_available?: boolean;
  ordering?: string;
} = {}) {
  const { page = 1, search, category, is_available, ordering } = params;
  
  return useQuery({
    queryKey: queryKeys.menuItems.list({ page, search, category, is_available, ordering }),
    queryFn: () => api.getMenuItems(page, search, { category, is_available }, ordering),
    // Keep previous data while loading new page
    placeholderData: (previousData) => previousData,
  });
}

/**
 * Hook to fetch a single menu item
 */
export function useMenuItem(id: number) {
  return useQuery({
    queryKey: queryKeys.menuItems.detail(id),
    queryFn: () => api.getMenuItem(id),
    // Only fetch if we have an ID
    enabled: !!id,
  });
}

export function useCreateMenuItem() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: MenuItemCreateData) => api.createMenuItem(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all }); // Update item counts
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats() });
      toast.success('Menu item created!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateMenuItem() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<MenuItemCreateData> }) =>
      api.updateMenuItem(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all });
      toast.success('Menu item updated!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteMenuItem() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.deleteMenuItem(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.categories.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats() });
      toast.success('Menu item deleted!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useToggleMenuItemAvailability() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.toggleMenuItemAvailability(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.menuItems.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats() });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

// =============================================================================
// TABLE HOOKS
// =============================================================================

export function useTables(status?: TableStatus) {
  return useQuery({
    queryKey: queryKeys.tables.list(status),
    queryFn: () => api.getTables(status),
  });
}

export function useCreateTable() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: TableCreateData) => api.createTable(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats() });
      toast.success('Table created!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateTable() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<TableCreateData> }) =>
      api.updateTable(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      toast.success('Table updated!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteTable() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.deleteTable(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats() });
      toast.success('Table deleted!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateTableStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: TableStatus }) =>
      api.updateTableStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.stats() });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

// =============================================================================
// ORDER HOOKS
// =============================================================================

export function useOrders(params: {
  page?: number;
  status?: OrderStatus;
  table?: number;
} = {}) {
  const { page = 1, status, table } = params;
  
  return useQuery({
    queryKey: queryKeys.orders.list({ page, status, table }),
    queryFn: () => api.getOrders(page, { status, table }),
    placeholderData: (previousData) => previousData,
  });
}

export function useOrder(id: number) {
  return useQuery({
    queryKey: queryKeys.orders.detail(id),
    queryFn: () => api.getOrder(id),
    enabled: !!id,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: OrderCreateData) => api.createOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      toast.success('Order created!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      api.updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

export function useDeleteOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: number) => api.deleteOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });
      toast.success('Order deleted!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });
}

// =============================================================================
// DASHBOARD HOOKS
// =============================================================================

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats(),
    queryFn: api.getDashboardStats,
    // Refresh stats every minute
    refetchInterval: 60000,
  });
}

export function useRecentOrders() {
  return useQuery({
    queryKey: queryKeys.dashboard.recentOrders(),
    queryFn: api.getRecentOrders,
    // Refresh every 30 seconds
    refetchInterval: 30000,
  });
}
