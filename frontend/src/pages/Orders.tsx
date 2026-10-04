/**
 * =============================================================================
 * ORDERS PAGE - pages/Orders.tsx
 * =============================================================================
 * 
 * Order management with status updates and order creation.
 */

import { useState } from 'react';
import { 
  useOrders, 
  useTables,
  useCategories,
  useCreateOrder,
  useUpdateOrderStatus,
  useDeleteOrder,
} from '../hooks/useApi';
import { getAllMenuItems } from '../api/endpoints';
import { useQuery } from '@tanstack/react-query';
import { useModal, useConfirmDialog } from '../stores/uiStore';
import Modal from '../components/Modal/Modal';
import Pagination from '../components/Pagination';
import { LoadingPage, LoadingButton } from '../components/LoadingSpinner';
import type { Order, OrderStatus, MenuItem } from '../types';

/**
 * Order Status Badge with color coding
 */
function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    preparing: 'bg-purple-100 text-purple-800',
    ready: 'bg-green-100 text-green-800',
    served: 'bg-gray-100 text-gray-800',
    paid: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`badge ${styles[status]}`}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

/**
 * Status transition buttons
 */
const statusFlow: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'served', 'paid'];

function StatusActions({ order, onUpdate }: { order: Order; onUpdate: (status: OrderStatus) => void }) {
  const currentIndex = statusFlow.indexOf(order.status);
  
  if (order.status === 'cancelled' || order.status === 'paid') {
    return <span className="text-sm text-gray-500">Order complete</span>;
  }

  const nextStatus = statusFlow[currentIndex + 1];

  return (
    <div className="flex gap-2">
      {nextStatus && (
        <button
          onClick={() => onUpdate(nextStatus)}
          className="px-3 py-1 text-sm bg-green-100 text-green-700 
                     rounded-lg hover:bg-green-200 transition-colors"
        >
          → {nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}
        </button>
      )}
      <button
        onClick={() => onUpdate('cancelled')}
        className="px-3 py-1 text-sm bg-red-100 text-red-700 
                   rounded-lg hover:bg-red-200 transition-colors"
      >
        Cancel
      </button>
    </div>
  );
}

/**
 * ORDER DETAIL MODAL
 */
function OrderDetailModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const updateStatus = useUpdateOrderStatus();

  const handleStatusUpdate = (status: OrderStatus) => {
    updateStatus.mutate({ id: order.id, status });
  };

  return (
    <div>
      {/* ORDER HEADER */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-xl font-bold">Order #{order.id}</h3>
          <p className="text-gray-600">
            Table {order.table_number || 'N/A'} • {order.waiter_name || 'Unknown waiter'}
          </p>
          <p className="text-sm text-gray-500">
            {new Date(order.created_at).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* ORDER ITEMS */}
      <div className="mb-6">
        <h4 className="font-semibold mb-3">Items</h4>
        <div className="space-y-2">
          {order.items.map((item) => (
            <div 
              key={item.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{item.menu_item_emoji}</span>
                <div>
                  <p className="font-medium">{item.menu_item_name}</p>
                  <p className="text-sm text-gray-600">
                    ${Number(item.unit_price).toFixed(2)} × {item.quantity}
                  </p>
                </div>
              </div>
              <p className="font-medium">${Number(item.subtotal).toFixed(2)}</p>
            </div>
          ))}
        </div>
      </div>

      {/* TOTAL */}
      <div className="flex justify-between items-center p-4 bg-yummy-orange/10 rounded-lg mb-6">
        <span className="font-semibold text-lg">Total</span>
        <span className="text-2xl font-bold text-yummy-orange">
          ${Number(order.total).toFixed(2)}
        </span>
      </div>

      {/* NOTES */}
      {order.notes && (
        <div className="mb-6">
          <h4 className="font-semibold mb-2">Notes</h4>
          <p className="text-gray-600 bg-gray-50 p-3 rounded-lg">{order.notes}</p>
        </div>
      )}

      {/* STATUS ACTIONS */}
      <div className="flex justify-between items-center pt-4 border-t">
        <span className="text-sm text-gray-600">Update Status:</span>
        <StatusActions order={order} onUpdate={handleStatusUpdate} />
      </div>

      {/* CLOSE BUTTON */}
      <div className="flex justify-end mt-6">
        <button onClick={onClose} className="btn-secondary">
          Close
        </button>
      </div>
    </div>
  );
}

/**
 * CREATE ORDER MODAL
 */
function CreateOrderModal({ onClose }: { onClose: () => void }) {
  const [selectedTable, setSelectedTable] = useState<number>(0);
  const [selectedItems, setSelectedItems] = useState<Array<{
    menu_item_id: number;
    quantity: number;
    name: string;
    price: number;
    emoji: string;
  }>>([]);
  const [notes, setNotes] = useState('');

  const { data: tables } = useTables('available');
  
  /**
   * CREATE ORDER MUTATION
   * Uses useCreateOrder hook which calls POST /api/orders/
   * On success, it invalidates orders, tables, and dashboard queries
   */
  const createOrderMutation = useCreateOrder();
  const { data: menuItems } = useQuery({
    queryKey: ['menuItems', 'all'],
    queryFn: getAllMenuItems,
  });
  const { data: categories } = useCategories();

  const handleAddItem = (item: MenuItem) => {
    const existing = selectedItems.find(i => i.menu_item_id === item.id);
    if (existing) {
      setSelectedItems(prev => 
        prev.map(i => 
          i.menu_item_id === item.id 
            ? { ...i, quantity: i.quantity + 1 }
            : i
        )
      );
    } else {
      setSelectedItems(prev => [...prev, {
        menu_item_id: item.id,
        quantity: 1,
        name: item.name,
        price: Number(item.price),
        emoji: item.image_emoji,
      }]);
    }
  };

  const handleRemoveItem = (menuItemId: number) => {
    setSelectedItems(prev => prev.filter(i => i.menu_item_id !== menuItemId));
  };

  const handleUpdateQuantity = (menuItemId: number, delta: number) => {
    setSelectedItems(prev => 
      prev.map(i => 
        i.menu_item_id === menuItemId 
          ? { ...i, quantity: Math.max(1, i.quantity + delta) }
          : i
      )
    );
  };

  const total = selectedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  /**
   * HANDLE ORDER SUBMISSION
   * Transforms local state into the API format and calls mutation
   */
  const handleCreateOrder = async () => {
    if (selectedTable === 0 || selectedItems.length === 0) return;
    
    try {
      await createOrderMutation.mutateAsync({
        table: selectedTable,
        notes: notes || undefined,
        items: selectedItems.map(item => ({
          menu_item_id: item.menu_item_id,
          quantity: item.quantity,
        })),
      });
      onClose(); // Close modal on success
    } catch {
      // Error is already handled by the mutation's onError
    }
  };

  // Group menu items by category
  const itemsByCategory = (menuItems || [])
    .filter(item => item.is_available)
    .reduce((acc, item) => {
      const cat = categories?.find(c => c.id === item.category);
      const catName = cat?.name || 'Other';
      if (!acc[catName]) acc[catName] = [];
      acc[catName].push(item);
      return acc;
    }, {} as Record<string, MenuItem[]>);

  return (
    <div className="flex flex-col h-[70vh]">
      <div className="flex gap-6 flex-1 min-h-0">
        {/* LEFT: Menu Items */}
        <div className="flex-1 overflow-auto">
          <h4 className="font-semibold mb-3">Menu Items</h4>
          <div className="space-y-4">
            {Object.entries(itemsByCategory).map(([category, items]) => (
              <div key={category}>
                <h5 className="text-sm font-medium text-gray-600 mb-2">{category}</h5>
                <div className="grid grid-cols-2 gap-2">
                  {items.map(item => (
                    <button
                      key={item.id}
                      onClick={() => handleAddItem(item)}
                      className="flex items-center gap-2 p-2 text-left bg-gray-50 
                                 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <span>{item.image_emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <p className="text-xs text-gray-600">${Number(item.price).toFixed(2)}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: Order Summary */}
        <div className="w-72 flex flex-col">
          <h4 className="font-semibold mb-3">Order Summary</h4>
          
          {/* Table Selection */}
          <div className="mb-4">
            <label className="label">Table</label>
            <select
              value={selectedTable}
              onChange={(e) => setSelectedTable(Number(e.target.value))}
              className="input"
            >
              <option value={0}>Select table...</option>
              {tables?.map(table => (
                <option key={table.id} value={table.id}>
                  Table {table.number} ({table.capacity} seats)
                </option>
              ))}
            </select>
          </div>

          {/* Selected Items */}
          <div className="flex-1 overflow-auto mb-4">
            {selectedItems.length === 0 ? (
              <p className="text-gray-500 text-sm">No items added yet</p>
            ) : (
              <div className="space-y-2">
                {selectedItems.map(item => (
                  <div key={item.menu_item_id} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                    <span>{item.emoji}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-gray-600">
                        ${item.price.toFixed(2)} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleUpdateQuantity(item.menu_item_id, -1)}
                        className="w-6 h-6 text-sm bg-gray-200 rounded hover:bg-gray-300"
                      >
                        -
                      </button>
                      <span className="w-6 text-center text-sm">{item.quantity}</span>
                      <button
                        onClick={() => handleUpdateQuantity(item.menu_item_id, 1)}
                        className="w-6 h-6 text-sm bg-gray-200 rounded hover:bg-gray-300"
                      >
                        +
                      </button>
                      <button
                        onClick={() => handleRemoveItem(item.menu_item_id)}
                        className="w-6 h-6 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200 ml-1"
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="mb-4">
            <label className="label">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="input text-sm"
              rows={2}
              placeholder="Special requests..."
            />
          </div>

          {/* Total */}
          <div className="p-3 bg-yummy-orange/10 rounded-lg mb-4">
            <div className="flex justify-between items-center">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold text-yummy-orange">
                ${total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end gap-3 pt-4 border-t mt-4">
        <button onClick={onClose} className="btn-secondary">Cancel</button>
        <button
          onClick={handleCreateOrder}
          disabled={selectedTable === 0 || selectedItems.length === 0 || createOrderMutation.isPending}
          className="btn-primary disabled:opacity-50"
        >
          {createOrderMutation.isPending ? 'Creating...' : 'Create Order'}
        </button>
      </div>
    </div>
  );
}

/**
 * MAIN ORDERS PAGE
 */
function Orders() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | undefined>();

  const { data, isLoading } = useOrders({ page, status: statusFilter });
  const { activeModal, modalData, openModal, closeModal } = useModal();
  const { show: showConfirm } = useConfirmDialog();
  const deleteMutation = useDeleteOrder();

  const handleDelete = (order: Order) => {
    showConfirm({
      title: 'Delete Order',
      message: `Are you sure you want to delete Order #${order.id}?`,
      variant: 'danger',
      confirmText: 'Delete',
      onConfirm: () => deleteMutation.mutate(order.id),
      onCancel: () => {},
    });
  };

  if (isLoading && !data) {
    return <LoadingPage />;
  }

  const orders = data?.results || [];
  const totalCount = data?.count || 0;

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Orders</h2>
          <p className="text-gray-600">{totalCount} orders total</p>
        </div>
        <button
          onClick={() => openModal('create-order')}
          className="btn-primary"
        >
          + New Order
        </button>
      </div>

      {/* STATUS FILTER */}
      <div className="card mb-6">
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => { setStatusFilter(undefined); setPage(1); }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              !statusFilter ? 'bg-yummy-orange text-white' : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            All
          </button>
          {statusFlow.map((status) => (
            <button
              key={status}
              onClick={() => { setStatusFilter(status); setPage(1); }}
              className={`px-4 py-2 rounded-lg transition-colors capitalize ${
                statusFilter === status 
                  ? 'bg-yummy-orange text-white' 
                  : 'bg-gray-100 hover:bg-gray-200'
              }`}
            >
              {status}
            </button>
          ))}
          <button
            onClick={() => { setStatusFilter('cancelled'); setPage(1); }}
            className={`px-4 py-2 rounded-lg transition-colors ${
              statusFilter === 'cancelled' 
                ? 'bg-yummy-orange text-white' 
                : 'bg-gray-100 hover:bg-gray-200'
            }`}
          >
            Cancelled
          </button>
        </div>
      </div>

      {/* ORDERS LIST */}
      {orders.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-4xl">📝</span>
          <p className="text-gray-600 mt-4">No orders found</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div>
                    <h3 className="font-semibold">Order #{order.id}</h3>
                    <p className="text-sm text-gray-600">
                      Table {order.table_number || 'N/A'}
                    </p>
                  </div>
                  <div className="text-sm text-gray-600">
                    <p>{order.item_count} items</p>
                    <p className="font-medium">${Number(order.total).toFixed(2)}</p>
                  </div>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="flex items-center gap-3">
                  <p className="text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleTimeString()}
                  </p>
                  <button
                    onClick={() => openModal('view-order', order)}
                    className="btn-secondary text-sm"
                  >
                    View
                  </button>
                  <button
                    onClick={() => handleDelete(order)}
                    className="px-3 py-1.5 text-sm bg-red-100 text-red-700 
                               rounded-lg hover:bg-red-200 transition-colors"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PAGINATION */}
      <Pagination
        currentPage={page}
        totalCount={totalCount}
        pageSize={10}
        onPageChange={setPage}
      />

      {/* VIEW ORDER MODAL */}
      <Modal
        isOpen={activeModal === 'view-order'}
        onClose={closeModal}
        title="Order Details"
        size="lg"
      >
        {modalData && (
          <OrderDetailModal order={modalData as Order} onClose={closeModal} />
        )}
      </Modal>

      {/* CREATE ORDER MODAL */}
      <Modal
        isOpen={activeModal === 'create-order'}
        onClose={closeModal}
        title="Create Order"
        size="xl"
      >
        <CreateOrderModal onClose={closeModal} />
      </Modal>
    </div>
  );
}

export default Orders;
