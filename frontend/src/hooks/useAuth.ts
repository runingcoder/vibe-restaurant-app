/**
 * =============================================================================
 * AUTH HOOK - hooks/useAuth.ts
 * =============================================================================
 * 
 * Custom hook that combines authentication logic:
 * - Login mutation
 * - Logout function
 * - Auth state from Zustand
 * 
 * This provides a single interface for auth operations in components.
 */

import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { login as loginApi } from '../api/endpoints';
import { getErrorMessage } from '../api/axios';
import { useAuthStore } from '../stores/authStore';
import type { LoginCredentials } from '../types';

/**
 * useAuth hook
 * 
 * Provides:
 * - user: Current logged-in user (or null)
 * - isAuthenticated: Boolean auth status
 * - login: Mutation function for logging in
 * - logout: Function to log out and redirect
 * - isLoggingIn: Loading state for login
 * 
 * @example
 * function LoginPage() {
 *   const { login, isLoggingIn } = useAuth();
 * 
 *   const handleSubmit = (data) => {
 *     login(data); // Automatically redirects on success
 *   };
 * 
 *   return (
 *     <button onClick={handleSubmit} disabled={isLoggingIn}>
 *       {isLoggingIn ? 'Logging in...' : 'Login'}
 *     </button>
 *   );
 * }
 */
export function useAuth() {
  const navigate = useNavigate();
  
  // Get auth state and actions from Zustand store
  // Using individual selectors prevents unnecessary re-renders
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const storeLogin = useAuthStore((state) => state.login);
  const storeLogout = useAuthStore((state) => state.logout);

  /**
   * Login mutation
   * 
   * When called:
   * 1. Sends credentials to /api/auth/login/
   * 2. On success: Stores tokens in Zustand, shows toast, redirects to dashboard
   * 3. On error: Shows error toast
   */
  const loginMutation = useMutation({
    mutationFn: (credentials: LoginCredentials) => loginApi(credentials),
    
    onSuccess: (authData) => {
      // Store auth data in Zustand (persisted to localStorage)
      storeLogin(authData);
      
      toast.success(`Welcome back, ${authData.user.first_name || authData.user.username}! 🎉`);
      
      // Redirect to dashboard
      navigate('/dashboard');
    },
    
    onError: (error) => {
      toast.error(getErrorMessage(error));
    },
  });

  /**
   * Logout function
   * Clears auth state and redirects to login page
   */
  const logout = () => {
    storeLogout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return {
    // State
    user,
    isAuthenticated,
    
    // Actions
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    logout,
    
    // Loading states
    isLoggingIn: loginMutation.isPending,
  };
}
