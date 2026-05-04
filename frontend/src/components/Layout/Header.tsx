/**
 * =============================================================================
 * HEADER COMPONENT - components/Layout/Header.tsx
 * =============================================================================
 * 
 * Top header bar showing:
 * - Page title / breadcrumbs
 * - User info and logout button
 */

import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

/**
 * Map routes to page titles
 */
const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/dashboard/menu-items': 'Menu Items',
  '/dashboard/orders': 'Orders',
  '/dashboard/tables': 'Tables',
  '/dashboard/staff': 'Staff',
};

function Header() {
  const location = useLocation();
  const { user, logout } = useAuth();

  // Get current page title based on URL
  const pageTitle = pageTitles[location.pathname] || 'Dashboard';

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
      {/* LEFT: Page Title */}
      <div>
        <h1 className="text-xl font-semibold text-gray-800">{pageTitle}</h1>
      </div>

      {/* RIGHT: User Info & Actions */}
      <div className="flex items-center gap-4">
        {/* User Info */}
        {user && (
          <div className="flex items-center gap-3">
            <span className="text-2xl">{user.avatar_emoji}</span>
            <div className="text-right">
              <p className="text-sm font-medium text-gray-700">
                {user.first_name || user.username}
              </p>
              <p className="text-xs text-gray-500">{user.role_display}</p>
            </div>
          </div>
        )}

        {/* Logout Button */}
        <button
          onClick={logout}
          className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 
                     hover:bg-gray-100 rounded-lg transition-colors"
        >
          Logout
        </button>
      </div>
    </header>
  );
}

export default Header;
