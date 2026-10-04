/**
 * =============================================================================
 * STAFF PAGE - pages/Staff.tsx
 * =============================================================================
 * 
 * Staff (user) management with role-based display.
 */

import { useState, useEffect } from 'react';
import { 
  useUsers, 
  useCreateUser, 
  useUpdateUser, 
  useDeleteUser,
} from '../hooks/useApi';
import { useModal, useConfirmDialog } from '../stores/uiStore';
import { userCreateSchema, userUpdateSchema, validateForm } from '../schemas';
import Modal from '../components/Modal/Modal';
import Pagination from '../components/Pagination';
import { LoadingPage, LoadingButton } from '../components/LoadingSpinner';
import type { User, UserCreateData, UserUpdateData, UserRole } from '../types';

/**
 * Role badge colors
 */
const roleStyles: Record<UserRole, string> = {
  admin: 'bg-purple-100 text-purple-800',
  manager: 'bg-blue-100 text-blue-800',
  waiter: 'bg-green-100 text-green-800',
  chef: 'bg-orange-100 text-orange-800',
};

/**
 * Emoji options for avatars
 */
const avatarEmojis = ['👤', '👨‍💼', '👩‍💼', '👨‍🍳', '👩‍🍳', '🧑‍🍳', '👔', '👗', '🎭', '😊'];

/**
 * CREATE USER FORM
 */
function CreateUserForm({ onClose }: { onClose: () => void }) {
  const [formData, setFormData] = useState<UserCreateData>({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    role: 'waiter',
    phone: '',
    avatar_emoji: '👤',
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const createMutation = useCreateUser();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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
    
    const result = validateForm(userCreateSchema, formData);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    
    try {
      await createMutation.mutateAsync(result.data);
      onClose();
    } catch {
      // Error handled by mutation
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-4">
        {/* AVATAR EMOJI */}
        <div className="col-span-2">
          <label className="label">Avatar</label>
          <div className="flex gap-2 flex-wrap">
            {avatarEmojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, avatar_emoji: emoji }))}
                className={`w-10 h-10 text-xl rounded-lg border-2 transition-all
                           ${formData.avatar_emoji === emoji 
                             ? 'border-yummy-orange bg-orange-50' 
                             : 'border-gray-200 hover:border-gray-300'}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* FIRST NAME */}
        <div>
          <label className="label">First Name</label>
          <input
            type="text"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            className={`input ${errors.first_name ? 'border-red-500' : ''}`}
          />
          {errors.first_name && <p className="text-red-500 text-sm mt-1">{errors.first_name}</p>}
        </div>

        {/* LAST NAME */}
        <div>
          <label className="label">Last Name</label>
          <input
            type="text"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            className={`input ${errors.last_name ? 'border-red-500' : ''}`}
          />
          {errors.last_name && <p className="text-red-500 text-sm mt-1">{errors.last_name}</p>}
        </div>

        {/* USERNAME */}
        <div>
          <label className="label">Username</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className={`input ${errors.username ? 'border-red-500' : ''}`}
          />
          {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
        </div>

        {/* EMAIL */}
        <div>
          <label className="label">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`input ${errors.email ? 'border-red-500' : ''}`}
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>

        {/* PASSWORD */}
        <div>
          <label className="label">Password</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`input ${errors.password ? 'border-red-500' : ''}`}
          />
          {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
        </div>

        {/* CONFIRM PASSWORD */}
        <div>
          <label className="label">Confirm Password</label>
          <input
            type="password"
            name="password_confirm"
            value={formData.password_confirm}
            onChange={handleChange}
            className={`input ${errors.password_confirm ? 'border-red-500' : ''}`}
          />
          {errors.password_confirm && <p className="text-red-500 text-sm mt-1">{errors.password_confirm}</p>}
        </div>

        {/* ROLE */}
        <div>
          <label className="label">Role</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="input"
          >
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="waiter">Waiter</option>
            <option value="chef">Chef</option>
          </select>
        </div>

        {/* PHONE */}
        <div>
          <label className="label">Phone (optional)</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="input"
          />
        </div>
      </div>

      {/* BUTTONS */}
      <div className="flex justify-end gap-3 mt-6">
        <button type="button" onClick={onClose} className="btn-secondary">
          Cancel
        </button>
        <LoadingButton type="submit" isLoading={createMutation.isPending} className="btn-primary">
          Create User
        </LoadingButton>
      </div>
    </form>
  );
}

/**
 * EDIT USER FORM
 */
function EditUserForm({ user, onClose }: { user: User; onClose: () => void }) {
  const [formData, setFormData] = useState<UserUpdateData>({
    username: user.username,
    email: user.email,
    first_name: user.first_name,
    last_name: user.last_name,
    role: user.role,
    phone: user.phone,
    avatar_emoji: user.avatar_emoji,
    is_active: user.is_active,
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const updateMutation = useUpdateUser();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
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
    
    const result = validateForm(userUpdateSchema, formData);
    if (!result.success) {
      setErrors(result.errors);
      return;
    }
    
    try {
      await updateMutation.mutateAsync({ id: user.id, data: result.data });
      onClose();
    } catch {
      // Error handled by mutation
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="grid grid-cols-2 gap-4">
        {/* AVATAR EMOJI */}
        <div className="col-span-2">
          <label className="label">Avatar</label>
          <div className="flex gap-2 flex-wrap">
            {avatarEmojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, avatar_emoji: emoji }))}
                className={`w-10 h-10 text-xl rounded-lg border-2 transition-all
                           ${formData.avatar_emoji === emoji 
                             ? 'border-yummy-orange bg-orange-50' 
                             : 'border-gray-200 hover:border-gray-300'}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {/* FIRST NAME */}
        <div>
          <label className="label">First Name</label>
          <input
            type="text"
            name="first_name"
            value={formData.first_name}
            onChange={handleChange}
            className="input"
          />
        </div>

        {/* LAST NAME */}
        <div>
          <label className="label">Last Name</label>
          <input
            type="text"
            name="last_name"
            value={formData.last_name}
            onChange={handleChange}
            className="input"
          />
        </div>

        {/* USERNAME */}
        <div>
          <label className="label">Username</label>
          <input
            type="text"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className={`input ${errors.username ? 'border-red-500' : ''}`}
          />
          {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
        </div>

        {/* EMAIL */}
        <div>
          <label className="label">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`input ${errors.email ? 'border-red-500' : ''}`}
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>

        {/* ROLE */}
        <div>
          <label className="label">Role</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className="input"
          >
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="waiter">Waiter</option>
            <option value="chef">Chef</option>
          </select>
        </div>

        {/* PHONE */}
        <div>
          <label className="label">Phone</label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="input"
          />
        </div>

        {/* ACTIVE STATUS */}
        <div className="col-span-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              name="is_active"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-4 h-4 text-yummy-orange rounded"
            />
            <span>Active account</span>
          </label>
        </div>
      </div>

      {/* BUTTONS */}
      <div className="flex justify-end gap-3 mt-6">
        <button type="button" onClick={onClose} className="btn-secondary">
          Cancel
        </button>
        <LoadingButton type="submit" isLoading={updateMutation.isPending} className="btn-primary">
          Update User
        </LoadingButton>
      </div>
    </form>
  );
}

/**
 * MAIN STAFF PAGE
 */
function Staff() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('');
  
  const [searchDebounced, setSearchDebounced] = useState('');
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchDebounced(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useUsers({
    page,
    search: searchDebounced,
    role: roleFilter || undefined,
  });

  const { activeModal, modalData, openModal, closeModal } = useModal();
  const { show: showConfirm } = useConfirmDialog();
  const deleteMutation = useDeleteUser();

  const handleDelete = (user: User) => {
    showConfirm({
      title: 'Delete User',
      message: `Are you sure you want to delete "${user.username}"? This cannot be undone.`,
      variant: 'danger',
      confirmText: 'Delete',
      onConfirm: () => deleteMutation.mutate(user.id),
      onCancel: () => {},
    });
  };

  if (isLoading && !data) {
    return <LoadingPage />;
  }

  const users = data?.results || [];
  const totalCount = data?.count || 0;

  return (
    <div>
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Staff</h2>
          <p className="text-gray-600">{totalCount} team members</p>
        </div>
        <button
          onClick={() => openModal('create-user')}
          className="btn-primary"
        >
          + Add Staff
        </button>
      </div>

      {/* FILTERS */}
      <div className="card mb-6">
        <div className="flex gap-4">
          {/* SEARCH */}
          <div className="flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or username..."
              className="input"
            />
          </div>
          
          {/* ROLE FILTER */}
          <div className="w-40">
            <select
              value={roleFilter}
              onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}
              className="input"
            >
              <option value="">All Roles</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="waiter">Waiter</option>
              <option value="chef">Chef</option>
            </select>
          </div>

          {/* CLEAR FILTERS BUTTON - Only show when filters are active */}
          {(search || roleFilter) && (
            <button
              onClick={() => {
                setSearch('');
                setRoleFilter('');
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

      {/* STAFF GRID */}
      {users.length === 0 ? (
        <div className="card text-center py-12">
          <span className="text-4xl">👥</span>
          <p className="text-gray-600 mt-4">No staff members found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {users.map((user) => (
            <div
              key={user.id}
              className={`card ${!user.is_active ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start gap-4">
                {/* AVATAR */}
                <div className="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center text-3xl">
                  {user.avatar_emoji}
                </div>
                
                {/* INFO */}
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-800">
                      {user.first_name} {user.last_name}
                    </h3>
                    {!user.is_active && (
                      <span className="badge bg-gray-200 text-gray-600">Inactive</span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">@{user.username}</p>
                  <p className="text-sm text-gray-500">{user.email}</p>
                  <div className="mt-2">
                    <span className={`badge ${roleStyles[user.role]}`}>
                      {user.role_display}
                    </span>
                  </div>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                <button
                  onClick={() => openModal('edit-user', user)}
                  className="flex-1 py-1.5 text-sm rounded-lg bg-blue-100 
                             text-blue-700 hover:bg-blue-200 transition-colors"
                >
                  ✏️ Edit
                </button>
                <button
                  onClick={() => handleDelete(user)}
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

      {/* CREATE USER MODAL */}
      <Modal
        isOpen={activeModal === 'create-user'}
        onClose={closeModal}
        title="Add Staff Member"
        size="lg"
      >
        <CreateUserForm onClose={closeModal} />
      </Modal>

      {/* EDIT USER MODAL */}
      <Modal
        isOpen={activeModal === 'edit-user'}
        onClose={closeModal}
        title="Edit Staff Member"
        size="lg"
      >
        {modalData && (
          <EditUserForm user={modalData as User} onClose={closeModal} />
        )}
      </Modal>
    </div>
  );
}

export default Staff;
