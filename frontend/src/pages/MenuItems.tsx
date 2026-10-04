/**
 * =============================================================================
 * MENU ITEMS PAGE - pages/MenuItems.tsx
 * =============================================================================
 * 
 * CRUD page for menu items with pagination, search, and filtering.
 * 
 * THIS FILE DEMONSTRATES:
 * =======================
 * 1. PAGINATION with useQuery
 *    - Track page state locally
 *    - Pass page to API call
 *    - Display pagination controls
 * 
 * 2. SEARCH & FILTERING
 *    - Debounced search input
 *    - Filter by category
 *    - All filters passed to API
 * 
 * 3. CRUD OPERATIONS
 *    - Create: Open modal, submit form, invalidate cache
 *    - Read: useQuery with pagination
 *    - Update: Open modal with data, submit, invalidate
 *    - Delete: Confirm dialog, delete, invalidate
 * 
 * 4. MODAL PATTERN
 *    - Using global UI store for modal state
 *    - Passing data to edit modals
 */

import { useState, useEffect } from 'react';
import { 
  useMenuItems, 
  useCategories, 
  useCreateMenuItem, 
  useUpdateMenuItem, 
  useDeleteMenuItem,
  useToggleMenuItemAvailability,
} from '../hooks/useApi';
import { useModal, useConfirmDialog } from '../stores/uiStore';
import { menuItemSchema, validateForm } from '../schemas';
import Modal from '../components/Modal/Modal';
import Pagination from '../components/Pagination';
import { LoadingPage, LoadingButton } from '../components/LoadingSpinner';
import type { MenuItem, MenuItemCreateData } from '../types';

/**
 * MENU ITEM FORM COMPONENT
 * 
 * Reused for both create and edit.
 * - If initialData is provided, it's edit mode
 * - If not, it's create mode
 */
interface MenuItemFormProps {
  initialData?: MenuItem;
  onClose: () => void;
}

function MenuItemForm({ initialData, onClose }: MenuItemFormProps) {
  const isEditMode = !!initialData;
  
  /**
   * FORM STATE
   * Initialize with existing data for edit, empty for create
   * 
   * NOTE ON PRICE: We use a string for price in form state to avoid the
   * leading zero issue with number inputs. When the user types "5.99",
   * using a number would show "05.99" because of how React handles
   * controlled number inputs. We convert to number only on submit.
   */
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    // Use string for price to avoid leading zero issue
    price: initialData?.price?.toString() || '',
    category: initialData?.category || 0,
    image_emoji: initialData?.image_emoji || '🍽️',
    is_available: initialData?.is_available ?? true,
    preparation_time: initialData?.preparation_time || 15,
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Get categories for dropdown
  const { data: categories } = useCategories();
  
  // Mutations
  const createMutation = useCreateMenuItem();
  const updateMutation = useUpdateMenuItem();
  
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    
    /**
     * HANDLING DIFFERENT INPUT TYPES:
     * - checkbox: use the checked property
     * - number (except price): convert to number
     * - price: keep as string to avoid leading zero issue
     * - text/select: use value as-is
     */
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' 
        ? (e.target as HTMLInputElement).checked 
        // Keep price as string to avoid leading zero issue
        : name === 'price'
          ? value
          : type === 'number' 
            ? Number(value) 
            : value,
    }));
    
    // Clear field error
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
    
    // Convert price from string to number before validation
    const dataToValidate = {
      ...formData,
      price: formData.price === '' ? 0 : parseFloat(formData.price),
    };
    
    // Validate
    const result = validateForm(menuItemSchema, dataToValidate);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    
    try {
      if (isEditMode && initialData) {
        // Update existing
        await updateMutation.mutateAsync({ id: initialData.id, data: result.data });
      } else {
        // Create new
        await createMutation.mutateAsync(result.data);
      }
      onClose();
    } catch {
      // Error handled by mutation hook (shows toast)
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-4">
        {/* NAME */}
        <div className="col-span-2">
          <label className="label">Name</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            className={`input ${errors.name ? 'border-red-500' : ''}`}
            placeholder="e.g., Margherita Pizza"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
        </div>

        {/* CATEGORY */}
        <div>
          <label className="label">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={`input ${errors.category ? 'border-red-500' : ''}`}
          >
            <option value={0}>Select category...</option>
            {categories?.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.emoji} {cat.name}
              </option>
            ))}
          </select>
          {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
        </div>

        {/* PRICE */}
        <div>
          <label className="label">Price ($)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleChange}
            className={`input ${errors.price ? 'border-red-500' : ''}`}
            step="0.01"
            min="0"
          />
          {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price}</p>}
        </div>

        {/* EMOJI */}
        <div>
          <label className="label">Emoji Icon</label>
          <input
            type="text"
            name="image_emoji"
            value={formData.image_emoji}
            onChange={handleChange}
            className="input"
            placeholder="🍕"
          />
        </div>

        {/* PREP TIME */}
        <div>
          <label className="label">Prep Time (minutes)</label>
          <input
            type="number"
            name="preparation_time"
            value={formData.preparation_time}
            onChange={handleChange}
            className="input"
            min="1"
          />
        </div>

        {/* DESCRIPTION */}
        <div className="col-span-2">
          <label className="label">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            className="input"
            rows={3}
            placeholder="Describe this dish..."
          />
        </div>

        {/* AVAILABLE */}
        <div className="col-span-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="is_available"
              checked={formData.is_available}
              onChange={handleChange}
              className="w-4 h-4 text-yummy-orange rounded"
            />
            <span>Available for ordering</span>
          </label>
        </div>
      </div>

      {/* BUTTONS */}
      <div className="flex justify-end gap-3 mt-6">
        <button type="button" onClick={onClose} className="btn-secondary">
          Cancel
        </button>
        <LoadingButton type="submit" isLoading={isLoading} className="btn-primary">
          {isEditMode ? 'Update Item' : 'Create Item'}
        </LoadingButton>
      </div>
    </form>
  );
}

/**
 * MAIN MENU ITEMS PAGE
 */
function MenuItems() {
  /**
   * LOCAL STATE FOR PAGINATION & FILTERS
   * 
   * These are passed to useMenuItems which includes them in the query key.
   * When any of these change, the query automatically refetches.
   */
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<number | undefined>();
  const [availableFilter, setAvailableFilter] = useState<boolean | undefined>();
  
  /**
   * DEBOUNCED SEARCH
   * 
   * We don't want to make an API call on every keystroke.
   * Instead, we wait 300ms after the user stops typing.
   * 
   * The actual search value sent to API is stored in searchDebounced.
   * search is the input value (updates immediately).
   */
  const [searchDebounced, setSearchDebounced] = useState('');
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchDebounced(search);
      setPage(1); // Reset to page 1 when search changes
    }, 300);
    
    return () => clearTimeout(timer);
  }, [search]);

  /**
   * FETCH MENU ITEMS
   * 
   * Parameters change → Query key changes → Data refetches
   * This is the reactive nature of React Query!
   */
  const { data, isLoading } = useMenuItems({
    page,
    search: searchDebounced,
    category: categoryFilter,
    is_available: availableFilter,
  });

  // Categories for filter dropdown
  const { data: categories } = useCategories();
  
  // UI state
  const { activeModal, modalData, openModal, closeModal } = useModal();
  const { show: showConfirm } = useConfirmDialog();
  
  // Mutations
  const deleteMutation = useDeleteMenuItem();
  const toggleMutation = useToggleMenuItemAvailability();

  /**
   * HANDLE DELETE
   * 
   * Shows confirmation dialog before deleting.
   * The confirm dialog calls onConfirm when user clicks confirm.
   */
  const handleDelete = (item: MenuItem) => {
    showConfirm({
      title: 'Delete Menu Item',
      message: `Are you sure you want to delete "${item.name}"? This cannot be undone.`,
      variant: 'danger',
      confirmText: 'Delete',
      onConfirm: () => deleteMutation.mutate(item.id),
      onCancel: () => {},
    });
  };

  /**
   * HANDLE TOGGLE AVAILABILITY
   * 
   * Quick action to toggle available/unavailable
   */
  const handleToggle = (id: number) => {
    toggleMutation.mutate(id);
  };

  if (isLoading && !data) {
    return <LoadingPage />;
  }

  const menuItems = data?.results || [];
  const totalCount = data?.count || 0;

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Menu Items</h2>
          <p className="text-gray-600">{totalCount} items total</p>
        </div>
        <button
          onClick={() => openModal('create-menu-item')}
          className="btn-primary"
        >
          + Add Item
        </button>
      </div>

      {/* FILTERS BAR */}
      <div className="card mb-6">
        <div className="flex flex-wrap gap-4">
          {/* SEARCH INPUT */}
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu items..."
              className="input"
            />
          </div>
          
          {/* CATEGORY FILTER */}
          <div className="w-48">
            <select
              value={categoryFilter || ''}
              onChange={(e) => {
                setCategoryFilter(e.target.value ? Number(e.target.value) : undefined);
                setPage(1);
              }}
              className="input"
            >
              <option value="">All Categories</option>
              {categories?.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.emoji} {cat.name}
                </option>
              ))}
            </select>
          </div>
          
          {/* AVAILABILITY FILTER */}
          <div className="w-40">
            <select
              value={availableFilter === undefined ? '' : String(availableFilter)}
              onChange={(e) => {
                setAvailableFilter(
                  e.target.value === '' ? undefined : e.target.value === 'true'
                );
                setPage(1);
              }}
              className="input"
            >
              <option value="">All Items</option>
              <option value="true">Available</option>
              <option value="false">Unavailable</option>
            </select>
          </div>

          {/* CLEAR FILTERS BUTTON - Only show when filters are active */}
          {(search || categoryFilter !== undefined || availableFilter !== undefined) && (
            <button
              onClick={() => {
                setSearch('');
                setCategoryFilter(undefined);
                setAvailableFilter(undefined);
                setPage(1);
              }}
              className="px-4 py-2 text-sm text-gray-600 bg-gray-100 
                         hover:bg-gray-200 rounded-lg transition-colors
                         flex items-center gap-2"
            >
              ✕ Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* ITEMS GRID */}
      {menuItems.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-4xl">🍽️</span>
          <p className="text-gray-600 mt-4">No menu items found</p>
          <button
            onClick={() => openModal('create-menu-item')}
            className="btn-primary mt-4"
          >
            Add your first item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {menuItems.map((item) => (
            <div
              key={item.id}
              className={`card relative ${
                !item.is_available ? 'opacity-60' : ''
              }`}
            >
              {/* AVAILABILITY BADGE */}
              {!item.is_available && (
                <span className="absolute top-3 right-3 badge bg-red-100 text-red-800">
                  Unavailable
                </span>
              )}
              
              {/* ITEM CONTENT */}
              <div className="flex items-start gap-4">
                <span className="text-4xl">{item.image_emoji}</span>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{item.name}</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    {item.category_emoji} {item.category_name}
                  </p>
                  <p className="text-lg font-bold text-yummy-orange">
                    ${Number(item.price).toFixed(2)}
                  </p>
                  {item.description && (
                    <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                      {item.description}
                    </p>
                  )}
                </div>
              </div>
              
              {/* ACTIONS */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => handleToggle(item.id)}
                  className="flex-1 py-1.5 text-sm rounded-lg bg-gray-100 
                             hover:bg-gray-200 transition-colors"
                >
                  {item.is_available ? '🔴 Disable' : '🟢 Enable'}
                </button>
                <button
                  onClick={() => openModal('edit-menu-item', item)}
                  className="flex-1 py-1.5 text-sm rounded-lg bg-blue-100 
                             text-blue-700 hover:bg-blue-200 transition-colors"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(item)}
                  className="py-1.5 px-3 text-sm rounded-lg bg-red-100 
                             text-red-700 hover:bg-red-200 transition-colors"
                >
                  🗑️
                </button>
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

      {/* CREATE/EDIT MODAL */}
      <Modal
        isOpen={activeModal === 'create-menu-item' || activeModal === 'edit-menu-item'}
        onClose={closeModal}
        title={activeModal === 'edit-menu-item' ? 'Edit Menu Item' : 'Add Menu Item'}
        size="lg"
      >
        <MenuItemForm
          initialData={modalData as MenuItem | undefined}
          onClose={closeModal}
        />
      </Modal>
    </div>
  );
}

export default MenuItems;
