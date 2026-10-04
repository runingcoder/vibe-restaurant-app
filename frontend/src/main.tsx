/**
 * =============================================================================
 * MAIN ENTRY POINT - main.tsx
 * =============================================================================
 * 
 * This is the root of our React application. Here we:
 * 1. Import React and ReactDOM to render our app
 * 2. Set up React Query's QueryClientProvider for data fetching
 * 3. Set up React Router's BrowserRouter for navigation
 * 4. Import global styles (Tailwind CSS)
 * 
 * LEARNING NOTE:
 * - React 18 uses createRoot() instead of the old ReactDOM.render()
 * - StrictMode helps catch common bugs during development
 * - The order of providers matters! Inner providers can access outer ones.
 */

import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

/**
 * TANSTACK QUERY (React Query) SETUP
 * ==================================
 * QueryClient is the "brain" of React Query. It:
 * - Manages all cached data
 * - Handles background refetching
 * - Manages query states (loading, error, success)
 * 
 * We create ONE instance and share it with the entire app via QueryClientProvider.
 * 
 * defaultOptions:
 * - staleTime: How long data is considered "fresh" (won't refetch)
 * - retry: Number of times to retry failed requests
 * - refetchOnWindowFocus: Refetch when user tabs back to the app
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data stays fresh for 1 minute - won't refetch during this time
      staleTime: 1000 * 60 * 1,
      
      // Retry failed requests once
      retry: 1,
      
      // Don't refetch when window regains focus (can be annoying during dev)
      refetchOnWindowFocus: false,
    },
  },
})

/**
 * RENDERING THE APP
 * =================
 * We wrap our App in several providers (like layers of an onion):
 * 
 * 1. StrictMode - Development checks (double-renders to catch bugs)
 * 2. BrowserRouter - Enables URL-based navigation (react-router-dom)
 * 3. QueryClientProvider - Enables useQuery/useMutation hooks
 * 4. Toaster - Toast notification container (react-hot-toast)
 * 
 * The App component contains our actual routes and UI.
 */
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* BrowserRouter enables <Link>, useNavigate(), and route matching */}
    <BrowserRouter>
      {/* QueryClientProvider shares the queryClient with all child components */}
      <QueryClientProvider client={queryClient}>
        {/* Our main application */}
        <App />
        
        {/* 
          TANSTACK QUERY DEVTOOLS
          =======================
          This adds a floating icon (🔧) in the bottom-left corner.
          Click it to see:
          - All cached queries and their keys
          - Cache state (fresh, stale, fetching)
          - Actual data stored in each query
          - Mutations history
          
          Only shows in development mode!
        */}
        <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-left" />
        
        {/* Toast notification container - renders toasts at top-right */}
        <Toaster 
          position="top-right"
          toastOptions={{
            // Default styles for all toasts
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            // Custom styles for success/error toasts
            success: {
              style: {
                background: '#10B981',
              },
            },
            error: {
              style: {
                background: '#EF4444',
              },
            },
          }}
        />
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
