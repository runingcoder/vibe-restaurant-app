/**
 * =============================================================================
 * AUTH STORE - stores/authStore.ts
 * =============================================================================
 * 
 * This is a ZUSTAND store for managing authentication state.
 * 
 * WHAT IS ZUSTAND?
 * ================
 * Zustand is a lightweight state management library. Think of it as a simpler
 * alternative to Redux. It creates a "store" that holds state and functions
 * to modify that state.
 * 
 * WHY ZUSTAND?
 * ============
 * - Simple API: Just create a store with create() and use it with useStore()
 * - No boilerplate: No reducers, actions, or dispatchers like Redux
 * - TypeScript friendly: Great type inference out of the box
 * - Small bundle size: ~1KB gzipped
 * - Works outside React: Can access state in Axios interceptors
 * 
 * HOW IT WORKS:
 * =============
 * 1. create() takes a function that returns your state and actions
 * 2. The function receives "set" to update state and "get" to read current state
 * 3. Use the returned hook (useAuthStore) in components to access state
 * 4. When state changes, components using that state automatically re-render
 * 
 * PERSIST MIDDLEWARE:
 * ==================
 * We use Zustand's persist middleware to save tokens to localStorage.
 * This keeps users logged in even after refreshing the page.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, AuthTokens } from '../types';

// =============================================================================
// TYPE DEFINITIONS
// =============================================================================

/**
 * Shape of our auth store
 * - State: user, tokens, isAuthenticated
 * - Actions: login, logout, setTokens, updateUser
 */
interface AuthState {
  // STATE
  user: User | null;           // Current logged-in user
  accessToken: string | null;  // JWT access token (short-lived, 16h)
  refreshToken: string | null; // JWT refresh token (long-lived, 5d)
  isAuthenticated: boolean;    // Convenience flag for checking auth status
  
  // ACTIONS (functions that modify state)
  login: (authData: AuthTokens) => void;
  logout: () => void;
  setTokens: (access: string, refresh: string) => void;
  updateUser: (user: User) => void;
}

// =============================================================================
// CREATE THE STORE
// =============================================================================

/**
 * useAuthStore hook
 * 
 * Usage in components:
 * 
 * // Get specific state
 * const user = useAuthStore((state) => state.user);
 * const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
 * 
 * // Get actions
 * const login = useAuthStore((state) => state.login);
 * const logout = useAuthStore((state) => state.logout);
 * 
 * // Get multiple values (use shallow comparison for performance)
 * const { user, logout } = useAuthStore((state) => ({ user: state.user, logout: state.logout }));
 * 
 * IMPORTANT: Selecting specific state prevents unnecessary re-renders!
 * If you use useAuthStore() without a selector, the component re-renders
 * whenever ANY part of the store changes.
 */
export const useAuthStore = create<AuthState>()(
  /**
   * persist() middleware wraps our store and:
   * 1. Saves specified state to localStorage on every change
   * 2. Loads state from localStorage when the app starts
   * 3. Handles serialization/deserialization automatically
   */
  persist(
    // This is the store creator function
    // - set: Function to update state
    // - get: Function to read current state (useful in actions)
    (set, get) => ({
      // =======================================================================
      // INITIAL STATE
      // =======================================================================
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      // =======================================================================
      // ACTIONS
      // =======================================================================
      
      /**
       * LOGIN ACTION
       * Called after successful /api/auth/login/ response
       * Sets all auth state at once
       * 
       * @param authData - Response from login API containing tokens and user
       */
      login: (authData: AuthTokens) => {
        set({
          user: authData.user,
          accessToken: authData.access,
          refreshToken: authData.refresh,
          isAuthenticated: true,
        });
        console.log('🔐 User logged in:', authData.user.username);
      },

      /**
       * LOGOUT ACTION
       * Clears all auth state
       * Called when user clicks logout or when refresh token fails
       */
      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        });
        console.log('🔓 User logged out');
      },

      /**
       * SET TOKENS ACTION
       * Called after successful token refresh
       * Updates only the tokens, keeps user data
       * 
       * @param access - New access token
       * @param refresh - New refresh token (rotation enabled)
       */
      setTokens: (access: string, refresh: string) => {
        set({
          accessToken: access,
          refreshToken: refresh,
        });
        console.log('🔄 Tokens refreshed');
      },

      /**
       * UPDATE USER ACTION
       * Updates user data without touching tokens
       * Useful after profile updates
       * 
       * @param user - Updated user data
       */
      updateUser: (user: User) => {
        set({ user });
      },
    }),
    {
      // PERSIST OPTIONS
      name: 'yummy-auth', // localStorage key name
      
      /**
       * partialize - Choose what to persist
       * We save everything except computed values
       * isAuthenticated is derived, but we save it for quick checks
       */
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// =============================================================================
// NON-HOOK ACCESS (for Axios interceptors)
// =============================================================================

/**
 * Get current state without using a hook
 * 
 * IMPORTANT: This is for use OUTSIDE of React components!
 * Inside components, always use useAuthStore().
 * 
 * We need this in Axios interceptors because:
 * 1. Interceptors are plain functions, not React components
 * 2. They can't use hooks
 * 3. They need to read/write tokens for authentication
 * 
 * Usage:
 * const { accessToken } = getAuthState();
 * authActions.logout();
 */
export const getAuthState = () => useAuthStore.getState();
export const authActions = {
  login: (authData: AuthTokens) => useAuthStore.getState().login(authData),
  logout: () => useAuthStore.getState().logout(),
  setTokens: (access: string, refresh: string) => useAuthStore.getState().setTokens(access, refresh),
};
