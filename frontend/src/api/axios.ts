/**
 * =============================================================================
 * AXIOS CONFIGURATION - api/axios.ts
 * =============================================================================
 * 
 * This file sets up Axios with JWT authentication interceptors.
 * 
 * WHAT ARE AXIOS INTERCEPTORS?
 * ============================
 * Interceptors are functions that run BEFORE a request is sent or AFTER
 * a response is received. They let us modify requests/responses globally.
 * 
 * REQUEST INTERCEPTOR:
 * - Runs before EVERY request
 * - We use it to automatically attach the JWT access token to requests
 * - No need to manually add Authorization header to each API call
 * 
 * RESPONSE INTERCEPTOR:
 * - Runs after EVERY response (including errors)
 * - We use it to handle 401 errors (expired token)
 * - Automatically refreshes the token and retries the failed request
 * 
 * JWT TOKEN FLOW:
 * ===============
 * 1. User logs in → Receives access token (16h) + refresh token (5d)
 * 2. Access token is sent with every API request
 * 3. When access token expires, API returns 401 error
 * 4. Interceptor catches 401, uses refresh token to get new access token
 * 5. Original request is retried with new access token
 * 6. If refresh also fails → User is logged out
 * 
 * This happens AUTOMATICALLY - the user doesn't notice token refreshes!
 */

import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getAuthState, authActions } from '../stores/authStore';

// =============================================================================
// CREATE AXIOS INSTANCE
// =============================================================================

/**
 * Create a custom Axios instance with base configuration
 * 
 * Why create an instance instead of using axios directly?
 * - Centralized configuration (baseURL, headers, timeout)
 * - Attached interceptors only affect this instance
 * - Easier testing and mocking
 */
const api = axios.create({
  // Base URL for all requests - comes from environment variable
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  
  // Request timeout (30 seconds)
  timeout: 30000,
  
  // Default headers for all requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// =============================================================================
// REQUEST INTERCEPTOR - Attach JWT Token
// =============================================================================

/**
 * This interceptor runs BEFORE every request is sent.
 * It automatically adds the Authorization header with the JWT token.
 * 
 * HOW IT WORKS:
 * 1. Get current access token from Zustand store
 * 2. If token exists, add it to request headers
 * 3. Return the modified config
 * 
 * NOTE: We access the store directly (not via hook) because interceptors
 * are plain functions, not React components.
 */
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Get access token from auth store
    const { accessToken } = getAuthState();
    
    // If we have a token, add it to the Authorization header
    // Format: "Bearer <token>" (JWT standard)
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    
    return config;
  },
  (error) => {
    // Request error (e.g., network error before request was sent)
    return Promise.reject(error);
  }
);

// =============================================================================
// RESPONSE INTERCEPTOR - Handle Token Refresh
// =============================================================================

/**
 * Flag to prevent multiple simultaneous refresh attempts
 * If a refresh is in progress, we queue other failed requests
 */
let isRefreshing = false;

/**
 * Queue of callbacks waiting for the refresh to complete
 * Each callback will be called with the new access token
 */
let refreshQueue: Array<(token: string) => void> = [];

/**
 * Process queued requests after token refresh
 * @param token - New access token
 */
const processQueue = (token: string | null) => {
  refreshQueue.forEach((callback) => {
    if (token) {
      callback(token);
    }
  });
  refreshQueue = [];
};

/**
 * Response interceptor for handling 401 errors and token refresh
 * 
 * FLOW:
 * 1. Response comes back
 * 2. If successful (2xx), pass it through
 * 3. If 401 error:
 *    a. Check if we have a refresh token
 *    b. If not, logout (user needs to log in again)
 *    c. If yes, call refresh endpoint
 *    d. If refresh succeeds, retry original request
 *    e. If refresh fails, logout
 * 4. For other errors, pass them through
 */
api.interceptors.response.use(
  // Success handler - just pass through the response
  (response) => response,
  
  // Error handler - handle 401 and token refresh
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };
    
    // Check if error is 401 (Unauthorized) and we haven't already retried
    if (error.response?.status === 401 && !originalRequest._retry) {
      // Skip refresh for auth endpoints (login, refresh)
      const isAuthEndpoint = originalRequest.url?.includes('/auth/');
      if (isAuthEndpoint) {
        return Promise.reject(error);
      }
      
      // Get refresh token from store
      const { refreshToken } = getAuthState();
      
      // No refresh token - can't refresh, logout
      if (!refreshToken) {
        console.log('❌ No refresh token available, logging out');
        authActions.logout();
        return Promise.reject(error);
      }
      
      // If already refreshing, queue this request
      if (isRefreshing) {
        console.log('🔄 Token refresh in progress, queueing request');
        return new Promise((resolve) => {
          refreshQueue.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }
      
      // Start refresh process
      originalRequest._retry = true;
      isRefreshing = true;
      console.log('🔄 Access token expired, refreshing...');
      
      try {
        // Call refresh endpoint
        // Note: Using axios directly, not our instance (to avoid interceptors)
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/auth/refresh/`,
          { refresh: refreshToken }
        );
        
        const { access, refresh } = response.data;
        
        // Update tokens in store
        authActions.setTokens(access, refresh);
        
        // Process queued requests with new token
        processQueue(access);
        
        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
        
      } catch (refreshError) {
        // Refresh failed - token invalid or expired
        console.log('❌ Token refresh failed, logging out');
        processQueue(null);
        authActions.logout();
        return Promise.reject(refreshError);
        
      } finally {
        isRefreshing = false;
      }
    }
    
    // For non-401 errors, just reject with the error
    return Promise.reject(error);
  }
);

// =============================================================================
// EXPORT THE CONFIGURED INSTANCE
// =============================================================================

export default api;

// =============================================================================
// HELPER: Extract error message from API response
// =============================================================================

/**
 * Extract a human-readable error message from an Axios error
 * 
 * @param error - The error from a catch block
 * @returns A string message to show the user
 * 
 * @example
 * try {
 *   await api.post('/endpoint', data);
 * } catch (error) {
 *   toast.error(getErrorMessage(error));
 * }
 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    // API returned an error response
    const data = error.response?.data;
    
    // Check common error formats from DRF
    if (typeof data === 'string') return data;
    if (data?.detail) return data.detail;
    if (data?.message) return data.message;
    if (data?.non_field_errors) return data.non_field_errors[0];
    
    // Field-specific errors (e.g., { username: ['This field is required'] })
    if (typeof data === 'object' && data !== null) {
      const firstKey = Object.keys(data)[0];
      const firstError = data[firstKey];
      if (Array.isArray(firstError)) return `${firstKey}: ${firstError[0]}`;
      if (typeof firstError === 'string') return `${firstKey}: ${firstError}`;
    }
    
    // Fallback to HTTP status text
    return error.response?.statusText || 'An error occurred';
  }
  
  // Non-Axios error (e.g., network error)
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
}
