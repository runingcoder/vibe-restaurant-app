/**
 * =============================================================================
 * DASHBOARD LAYOUT - components/Layout/DashboardLayout.tsx
 * =============================================================================
 * 
 * This is the main layout wrapper for all dashboard pages.
 * It provides:
 * - Sidebar navigation
 * - Top header bar
 * - Content area where child routes render
 * 
 * REACT ROUTER OUTLET:
 * ====================
 * The <Outlet> component is where child routes render.
 * When you navigate to /dashboard/menu-items, the MenuItems component
 * renders inside the <Outlet> of this layout.
 * 
 * This pattern lets us share layout across multiple pages without
 * repeating the sidebar/header on each page component.
 */

import { Outlet } from 'react-router-dom';
import Sidebar from '../Sidebar/Sidebar';
import Header from './Header';
import { useSidebar } from '../../stores/uiStore';

function DashboardLayout() {
  /**
   * Get sidebar collapsed state from Zustand
   * This hook returns { collapsed, toggle, setCollapsed }
   * We destructure just what we need
   */
  const { collapsed } = useSidebar();

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* 
        SIDEBAR
        Fixed on left side, full height
        Width changes based on collapsed state
      */}
      <Sidebar />

      {/* 
        MAIN CONTENT AREA
        Fills remaining space next to sidebar
        Uses margin-left to account for sidebar width
      */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${
          collapsed ? 'ml-20' : 'ml-64'
        }`}
      >
        {/* TOP HEADER BAR */}
        <Header />

        {/* 
          PAGE CONTENT
          <Outlet> renders the matched child route
          - /dashboard renders Dashboard
          - /dashboard/menu-items renders MenuItems
          etc.
        */}
        <main className="flex-1 p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
