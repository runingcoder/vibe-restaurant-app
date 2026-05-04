/**
 * =============================================================================
 * SIDEBAR COMPONENT - components/Sidebar/Sidebar.tsx
 * =============================================================================
 * 
 * Navigation sidebar with:
 * - Logo/brand
 * - Navigation links
 * - Collapse toggle
 * 
 * REACT ROUTER NAVLINK:
 * =====================
 * NavLink is like Link but knows if its path matches the current URL.
 * This lets us style active links differently.
 * 
 * The className can be a function that receives { isActive } parameter.
 */

import { NavLink } from 'react-router-dom';
import { useSidebar } from '../../stores/uiStore';

/**
 * Navigation items configuration
 * Each item has:
 * - path: URL to navigate to
 * - label: Display text
 * - emoji: Icon emoji
 */
const navItems = [
  { path: '/dashboard', label: 'Dashboard', emoji: '📊' },
  { path: '/dashboard/menu-items', label: 'Menu Items', emoji: '🍽️' },
  { path: '/dashboard/orders', label: 'Orders', emoji: '📝' },
  { path: '/dashboard/tables', label: 'Tables', emoji: '🪑' },
  { path: '/dashboard/staff', label: 'Staff', emoji: '👥' },
];

function Sidebar() {
  const { collapsed, toggle } = useSidebar();

  return (
    <aside
      className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 
                  flex flex-col transition-all duration-300 z-50 ${
                    collapsed ? 'w-20' : 'w-64'
                  }`}
    >
      {/* LOGO / BRAND */}
      <div className="h-16 flex items-center justify-center border-b border-gray-200">
        <span className="text-3xl">🍜</span>
        {!collapsed && (
          <span className="ml-2 text-xl font-bold text-yummy-orange">
            Yummy
          </span>
        )}
      </div>

      {/* NAVIGATION LINKS */}
      <nav className="flex-1 py-4 px-3">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            /**
             * NavLink className as function
             * 
             * NavLink passes { isActive } to the className function
             * We use this to add different styles for active vs inactive links
             */
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 
               transition-colors duration-200 ${
                 isActive
                   ? 'bg-yummy-orange text-white'
                   : 'text-gray-600 hover:bg-gray-100'
               }`
            }
            /**
             * end prop
             * 
             * For the dashboard path, we need 'end' so it only matches
             * exactly /dashboard, not /dashboard/menu-items etc.
             * Without 'end', /dashboard would be "active" for all child routes.
             */
            end={item.path === '/dashboard'}
          >
            <span className="text-xl">{item.emoji}</span>
            {!collapsed && (
              <span className="font-medium">{item.label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* COLLAPSE TOGGLE BUTTON */}
      <div className="p-3 border-t border-gray-200">
        <button
          onClick={toggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 
                     text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <span className="text-xl">{collapsed ? '→' : '←'}</span>
          {!collapsed && <span className="text-sm">Collapse</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
