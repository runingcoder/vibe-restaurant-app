/**
 * =============================================================================
 * APP COMPONENT - App.tsx
 * =============================================================================
 * 
 * This is the main application component that sets up routing.
 * 
 * REACT ROUTER v6 CONCEPTS:
 * =========================
 * 
 * <Routes> - Container for all route definitions
 * <Route> - Defines a URL path and what to render
 * 
 * ROUTE STRUCTURE:
 * - path: URL pattern to match
 * - element: React component to render
 * - children: Nested routes (rendered inside parent's <Outlet>)
 * 
 * NESTED ROUTES:
 * We use nested routes for the dashboard layout:
 * - /dashboard renders DashboardLayout (with Sidebar)
 * - /dashboard/menu-items renders MenuItems inside DashboardLayout
 * 
 * The parent route uses <Outlet> to render child routes.
 * 
 * PROTECTED ROUTES:
 * We wrap authenticated routes in a ProtectedRoute component
 * that redirects to /login if not authenticated.
 */

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import MenuItems from './pages/MenuItems';
import Orders from './pages/Orders';
import Tables from './pages/Tables';
import Staff from './pages/Staff';

// Layout
import DashboardLayout from './components/Layout/DashboardLayout';

// Components
import ConfirmDialog from './components/ConfirmDialog';

/**
 * Protected Route Wrapper
 * 
 * HOW IT WORKS:
 * 1. Check if user is authenticated (from Zustand store)
 * 2. If yes: render children (the protected page)
 * 3. If no: redirect to login page
 * 
 * The `replace` prop replaces the current history entry,
 * so the user can't click "back" to get to the protected page.
 * 
 * @example
 * <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
 *   <Route path="dashboard" element={<Dashboard />} />
 * </Route>
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (!isAuthenticated) {
    // Not logged in - redirect to login
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

/**
 * Public Route Wrapper (for login page)
 * 
 * If user is already logged in, redirect to dashboard.
 * Prevents accessing login page when already authenticated.
 */
function PublicRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (isAuthenticated) {
    // Already logged in - redirect to dashboard
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

/**
 * Main App Component
 */
function App() {
  return (
    <>
      <Routes>
        {/* 
          ROOT REDIRECT
          When user visits /, redirect based on auth status 
        */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* 
          LOGIN PAGE (Public)
          Wrapped in PublicRoute to redirect if already logged in 
        */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        
        {/* 
          DASHBOARD ROUTES (Protected)
          All nested under DashboardLayout which provides the sidebar
          
          NESTED ROUTING:
          - Parent route: /dashboard with DashboardLayout
          - Child routes: Rendered inside DashboardLayout's <Outlet>
          
          Example URLs:
          - /dashboard → Dashboard component
          - /dashboard/menu-items → MenuItems component
          - /dashboard/orders → Orders component
        */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard home */}
          <Route path="/dashboard" element={<Dashboard />} />
          
          {/* Menu Items management */}
          <Route path="/dashboard/menu-items" element={<MenuItems />} />
          
          {/* Orders management */}
          <Route path="/dashboard/orders" element={<Orders />} />
          
          {/* Tables management */}
          <Route path="/dashboard/tables" element={<Tables />} />
          
          {/* Staff management */}
          <Route path="/dashboard/staff" element={<Staff />} />
        </Route>
        
        {/* 
          404 - CATCH ALL
          Any unmatched route redirects to dashboard (or login if not auth) 
        */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      
      {/* Global confirm dialog - rendered outside routes */}
      <ConfirmDialog />
    </>
  );
}

export default App;
