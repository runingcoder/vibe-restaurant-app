/**
 * =============================================================================
 * DASHBOARD PAGE - pages/Dashboard.tsx
 * =============================================================================
 * 
 * Main dashboard with statistics cards and recent orders.
 * 
 * THIS FILE DEMONSTRATES:
 * - useQuery for fetching data
 * - Loading states
 * - Displaying fetched data
 * - Auto-refreshing (refetchInterval)
 */

import { useDashboardStats, useRecentOrders } from '../hooks/useApi';
import { LoadingPage } from '../components/LoadingSpinner';

/**
 * Stat Card Component
 * 
 * Reusable card for displaying a single statistic.
 * Using composition: Dashboard passes different props for different cards.
 */
interface StatCardProps {
  emoji: string;
  label: string;
  value: string | number;
  subtext?: string;
  color?: string;
}

function StatCard({ emoji, label, value, subtext, color = 'bg-white' }: StatCardProps) {
  return (
    <div className={`${color} rounded-xl p-6 shadow-sm border border-gray-100`}>
      <div className="flex items-center gap-4">
        <span className="text-4xl">{emoji}</span>
        <div>
          <p className="text-2xl font-bold text-gray-800">{value}</p>
          <p className="text-gray-600">{label}</p>
          {subtext && <p className="text-sm text-gray-500">{subtext}</p>}
        </div>
      </div>
    </div>
  );
}

/**
 * Order Status Badge
 */
function OrderStatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-purple-100 text-purple-800',
    ready: 'bg-green-100 text-green-800',
    served: 'bg-gray-100 text-gray-800',
    paid: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`badge ${colors[status] || 'bg-gray-100'}`}>
      {status}
    </span>
  );
}

function Dashboard() {
  /**
   * FETCH DASHBOARD STATS
   * 
   * useQuery automatically:
   * - Makes the API call on mount
   * - Caches the result
   * - Provides loading/error states
   * - Refetches when queryKey changes
   * 
   * We configured refetchInterval in the hook, so this data
   * refreshes automatically every 60 seconds.
   */
  const { data: stats, isLoading: statsLoading } = useDashboardStats();

  /**
   * FETCH RECENT ORDERS
   * 
   * Similar to stats, but refreshes every 30 seconds.
   * Different cache key means it's managed separately.
   */
  const { data: recentOrders, isLoading: ordersLoading } = useRecentOrders();

  /**
   * LOADING STATE
   * 
   * While data is loading, show a spinner.
   * In a real app, you might show skeleton loaders instead.
   */
  if (statsLoading) {
    return <LoadingPage />;
  }

  return (
    <div>
      {/* STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          emoji="🍕"
          label="Menu Items"
          value={stats?.total_menu_items || 0}
          subtext={`${stats?.available_menu_items || 0} available`}
        />
        <StatCard
          emoji="📝"
          label="Pending Orders"
          value={stats?.pending_orders || 0}
          subtext={`${stats?.today_orders || 0} today`}
          color="bg-yellow-50"
        />
        <StatCard
          emoji="🪑"
          label="Tables Free"
          value={`${stats?.available_tables || 0}/${stats?.total_tables || 0}`}
          subtext={`${stats?.occupied_tables || 0} occupied`}
        />
        <StatCard
          emoji="💰"
          label="Today's Revenue"
          value={`$${Number(stats?.today_revenue || 0).toFixed(2)}`}
          color="bg-green-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* RECENT ORDERS */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Recent Orders</h2>
          
          {ordersLoading ? (
            <p className="text-gray-500">Loading orders...</p>
          ) : recentOrders?.length === 0 ? (
            <p className="text-gray-500">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {recentOrders?.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium">Order #{order.id}</p>
                    <p className="text-sm text-gray-600">
                      Table {order.table_number || 'N/A'} • {order.item_count} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">${Number(order.total).toFixed(2)}</p>
                    <OrderStatusBadge status={order.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* QUICK ACTIONS */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <a
              href="/dashboard/orders"
              className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg 
                         hover:bg-orange-100 transition-colors"
            >
              <span className="text-2xl">➕</span>
              <span className="font-medium">New Order</span>
            </a>
            <a
              href="/dashboard/menu-items"
              className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg 
                         hover:bg-blue-100 transition-colors"
            >
              <span className="text-2xl">🍔</span>
              <span className="font-medium">Menu Items</span>
            </a>
            <a
              href="/dashboard/tables"
              className="flex items-center gap-3 p-4 bg-green-50 rounded-lg 
                         hover:bg-green-100 transition-colors"
            >
              <span className="text-2xl">🪑</span>
              <span className="font-medium">Tables</span>
            </a>
            <a
              href="/dashboard/staff"
              className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg 
                         hover:bg-purple-100 transition-colors"
            >
              <span className="text-2xl">👥</span>
              <span className="font-medium">Staff</span>
            </a>
          </div>
        </div>
      </div>

      {/* STAFF SUMMARY */}
      <div className="mt-6 card">
        <h2 className="text-lg font-semibold mb-4">Restaurant Overview</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-gray-800">
              {stats?.total_staff || 0}
            </p>
            <p className="text-gray-600">Staff Members</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-gray-800">
              {stats?.total_menu_items || 0}
            </p>
            <p className="text-gray-600">Menu Items</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-gray-800">
              {stats?.total_tables || 0}
            </p>
            <p className="text-gray-600">Tables</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-3xl font-bold text-gray-800">
              {stats?.today_orders || 0}
            </p>
            <p className="text-gray-600">Orders Today</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
