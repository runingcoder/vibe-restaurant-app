/**
 * =============================================================================
 * TABLES PAGE - pages/Tables.tsx
 * =============================================================================
 * 
 * Table management with visual status indicators.
 */

import { useState } from 'react';
import { 
  useTables, 
  useCreateTable, 
  useUpdateTable, 
  useDeleteTable,
  useUpdateTableStatus,
} from '../hooks/useApi';
import { useModal, useConfirmDialog } from '../stores/uiStore';
import { tableSchema, validateForm } from '../schemas';
import Modal from '../components/Modal/Modal';
import { LoadingPage, LoadingButton } from '../components/LoadingSpinner';
import type { Table, TableStatus, TableCreateData } from '../types';

/**
 * Status colors for tables
 */
const statusStyles: Record<TableStatus, { bg: string; text: string; emoji: string }> = {
  available: { bg: 'bg-green-100', text: 'text-green-800', emoji: '🟢' },
  occupied: { bg: 'bg-red-100', text: 'text-red-800', emoji: '🔴' },
  reserved: { bg: 'bg-yellow-100', text: 'text-yellow-800', emoji: '🟡' },
  maintenance: { bg: 'bg-gray-100', text: 'text-gray-800', emoji: '🔧' },
};

/**
 * TABLE FORM COMPONENT
 */
interface TableFormProps {
  initialData?: Table;
  onClose: () => void;
}

function TableForm({ initialData, onClose }: TableFormProps) {
  const isEditMode = !!initialData;
  
  const [formData, setFormData] = useState<TableCreateData>({
    number: initialData?.number || 0,
    capacity: initialData?.capacity || 4,
    status: initialData?.status || 'available',
    location: initialData?.location || '',
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  const createMutation = useCreateTable();
  const updateMutation = useUpdateTable();
  
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'number' ? Number(value) : value,
    }));
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const result = validateForm(tableSchema, formData);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    
    try {
      if (isEditMode && initialData) {
        await updateMutation.mutateAsync({ id: initialData.id, data: result.data });
      } else {
        await createMutation.mutateAsync(result.data);
      }
      onClose();
    } catch {
      // Error handled by mutation
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-4">
        {/* TABLE NUMBER */}
        <div>
          <label className="label">Table Number</label>
          <input
            type="number"
            name="number"
            value={formData.number}
            onChange={handleChange}
            className={`input ${errors.number ? 'border-red-500' : ''}`}
            min="1"
          />
          {errors.number && <p className="text-red-500 text-sm mt-1">{errors.number}</p>}
        </div>

        {/* CAPACITY */}
        <div>
          <label className="label">Capacity (seats)</label>
          <input
            type="number"
            name="capacity"
            value={formData.capacity}
            onChange={handleChange}
            className={`input ${errors.capacity ? 'border-red-500' : ''}`}
            min="1"
            max="20"
          />
          {errors.capacity && <p className="text-red-500 text-sm mt-1">{errors.capacity}</p>}
        </div>

        {/* LOCATION */}
        <div>
          <label className="label">Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="input"
            placeholder="e.g., Window, Patio"
          />
        </div>

        {/* STATUS */}
        <div>
          <label className="label">Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="input"
          >
            <option value="available">🟢 Available</option>
            <option value="occupied">🔴 Occupied</option>
            <option value="reserved">🟡 Reserved</option>
            <option value="maintenance">🔧 Maintenance</option>
          </select>
        </div>
      </div>

      {/* BUTTONS */}
      <div className="flex justify-end gap-3 mt-6">
        <button type="button" onClick={onClose} className="btn-secondary">
          Cancel
        </button>
        <LoadingButton type="submit" isLoading={isLoading} className="btn-primary">
          {isEditMode ? 'Update Table' : 'Add Table'}
        </LoadingButton>
      </div>
    </form>
  );
}

/**
 * MAIN TABLES PAGE
 */
function Tables() {
  const [statusFilter, setStatusFilter] = useState<TableStatus | undefined>();
  
  const { data: tables, isLoading } = useTables(statusFilter);
  const { activeModal, modalData, openModal, closeModal } = useModal();
  const { show: showConfirm } = useConfirmDialog();
  
  const deleteMutation = useDeleteTable();
  const updateStatusMutation = useUpdateTableStatus();

  const handleDelete = (table: Table) => {
    showConfirm({
      title: 'Delete Table',
      message: `Are you sure you want to delete Table ${table.number}?`,
      variant: 'danger',
      confirmText: 'Delete',
      onConfirm: () => deleteMutation.mutate(table.id),
      onCancel: () => {},
    });
  };

  const handleStatusChange = (table: Table, status: TableStatus) => {
    updateStatusMutation.mutate({ id: table.id, status });
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  // Group tables by location
  const tablesByLocation = (tables || []).reduce((acc, table) => {
    const loc = table.location || 'Main Area';
    if (!acc[loc]) acc[loc] = [];
    acc[loc].push(table);
    return acc;
  }, {} as Record<string, Table[]>);

  const statusCounts = {
    available: tables?.filter(t => t.status === 'available').length || 0,
    occupied: tables?.filter(t => t.status === 'occupied').length || 0,
    reserved: tables?.filter(t => t.status === 'reserved').length || 0,
    maintenance: tables?.filter(t => t.status === 'maintenance').length || 0,
  };

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Tables</h2>
          <p className="text-gray-600">{tables?.length || 0} tables total</p>
        </div>
        <button
          onClick={() => openModal('create-table')}
          className="btn-primary"
        >
          + Add Table
        </button>
      </div>

      {/* STATUS SUMMARY */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {(['available', 'occupied', 'reserved', 'maintenance'] as TableStatus[]).map((status) => {
          const style = statusStyles[status];
          return (
            <button
              key={status}
              onClick={() => setStatusFilter(statusFilter === status ? undefined : status)}
              className={`p-4 rounded-xl border-2 transition-all ${
                statusFilter === status 
                  ? 'border-yummy-orange' 
                  : 'border-transparent'
              } ${style.bg}`}
            >
              <div className="text-center">
                <span className="text-2xl">{style.emoji}</span>
                <p className="text-2xl font-bold mt-1">{statusCounts[status]}</p>
                <p className={`text-sm capitalize ${style.text}`}>{status}</p>
              </div>
            </button>
          );
        })}
      </div>

      {/* TABLES BY LOCATION */}
      {Object.entries(tablesByLocation).map(([location, locationTables]) => (
        <div key={location} className="mb-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">{location}</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {locationTables.map((table) => {
              const style = statusStyles[table.status];
              return (
                <div
                  key={table.id}
                  className={`relative p-4 rounded-xl border-2 border-gray-100 ${style.bg} 
                             transition-all hover:shadow-md`}
                >
                  {/* TABLE NUMBER */}
                  <div className="text-center mb-3">
                    <span className="text-3xl">🪑</span>
                    <h4 className="text-xl font-bold">Table {table.number}</h4>
                    <p className="text-sm text-gray-600">{table.capacity} seats</p>
                  </div>

                  {/* STATUS BADGE */}
                  <div className="flex justify-center mb-3">
                    <span className={`badge ${style.bg} ${style.text}`}>
                      {style.emoji} {table.status_display}
                    </span>
                  </div>

                  {/* CURRENT ORDER (if occupied) */}
                  {table.current_order && (
                    <div className="text-center text-sm bg-white/50 rounded-lg p-2 mb-3">
                      <p className="font-medium">Order #{table.current_order.id}</p>
                      <p className="text-gray-600">${table.current_order.total}</p>
                    </div>
                  )}

                  {/* QUICK STATUS BUTTONS */}
                  <div className="flex gap-1 mb-2">
                    {(['available', 'occupied', 'reserved'] as TableStatus[]).map((status) => (
                      <button
                        key={status}
                        onClick={() => handleStatusChange(table, status)}
                        disabled={table.status === status}
                        className={`flex-1 py-1 text-xs rounded transition-colors
                                   disabled:opacity-30 disabled:cursor-not-allowed
                                   ${statusStyles[status].bg} hover:opacity-80`}
                        title={`Set ${status}`}
                      >
                        {statusStyles[status].emoji}
                      </button>
                    ))}
                  </div>

                  {/* ACTIONS */}
                  <div className="flex gap-1">
                    <button
                      onClick={() => openModal('edit-table', table)}
                      className="flex-1 py-1 text-xs bg-blue-100 text-blue-700 
                                 rounded hover:bg-blue-200 transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(table)}
                      className="py-1 px-2 text-xs bg-red-100 text-red-700 
                                 rounded hover:bg-red-200 transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* EMPTY STATE */}
      {tables?.length === 0 && (
        <div className="card text-center py-12">
          <span className="text-4xl">🪑</span>
          <p className="text-gray-600 mt-4">No tables yet</p>
          <button
            onClick={() => openModal('create-table')}
            className="btn-primary mt-4"
          >
            Add your first table
          </button>
        </div>
      )}

      {/* CREATE/EDIT MODAL */}
      <Modal
        isOpen={activeModal === 'create-table' || activeModal === 'edit-table'}
        onClose={closeModal}
        title={activeModal === 'edit-table' ? 'Edit Table' : 'Add Table'}
      >
        <TableForm
          initialData={modalData as Table | undefined}
          onClose={closeModal}
        />
      </Modal>
    </div>
  );
}

export default Tables;
