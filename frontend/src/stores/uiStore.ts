/**
 * =============================================================================
 * UI STORE - stores/uiStore.ts
 * =============================================================================
 * 
 * Global UI state that needs to be shared across components.
 * 
 * WHEN TO USE GLOBAL STATE vs LOCAL STATE:
 * =========================================
 * 
 * USE LOCAL STATE (useState) when:
 * - State is only used in one component
 * - State doesn't need to persist across navigation
 * - Example: Form input values, dropdown open/close
 * 
 * USE GLOBAL STATE (Zustand) when:
 * - Multiple components need to read/write the same state
 * - State needs to persist across route changes
 * - State affects the app layout (sidebar, modals)
 * - Example: Auth state, sidebar collapsed, active modal
 * 
 * This store manages:
 * - Sidebar collapsed state
 * - Modal state (which modal is open)
 * - Confirm dialog state
 */

import { create } from 'zustand';

// =============================================================================
// TYPE DEFINITIONS
// =============================================================================

/**
 * Modal types - enumerate all modals in the app
 * Using string literal types for better type safety
 */
export type ModalType = 
  | 'create-user'
  | 'edit-user'
  | 'create-menu-item'
  | 'edit-menu-item'
  | 'create-table'
  | 'edit-table'
  | 'create-order'
  | 'edit-order'
  | 'create-category'
  | 'edit-category'
  | 'view-order'
  | null;

/**
 * Confirm dialog configuration
 * Used for delete confirmations, etc.
 */
interface ConfirmDialog {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
}

interface UIState {
  // SIDEBAR STATE
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  
  // MODAL STATE
  activeModal: ModalType;
  modalData: unknown;  // Data to pass to modal (e.g., item to edit)
  openModal: (modal: ModalType, data?: unknown) => void;
  closeModal: () => void;
  
  // CONFIRM DIALOG STATE
  confirmDialog: ConfirmDialog;
  showConfirm: (config: Omit<ConfirmDialog, 'isOpen'>) => void;
  hideConfirm: () => void;
}

// =============================================================================
// CREATE THE STORE
// =============================================================================

export const useUIStore = create<UIState>((set, get) => ({
  // ==========================================================================
  // SIDEBAR
  // ==========================================================================
  
  /**
   * Sidebar collapsed state
   * When true, sidebar shows only icons (responsive design)
   */
  sidebarCollapsed: false,
  
  /**
   * Toggle sidebar open/closed
   * Using functional update: (state) => newState
   * This ensures we're working with the latest state
   */
  toggleSidebar: () => set((state) => ({ 
    sidebarCollapsed: !state.sidebarCollapsed 
  })),
  
  /**
   * Set sidebar state directly
   * Useful for responsive behavior (auto-collapse on mobile)
   */
  setSidebarCollapsed: (collapsed: boolean) => set({ 
    sidebarCollapsed: collapsed 
  }),

  // ==========================================================================
  // MODAL
  // ==========================================================================
  
  /**
   * Currently active modal
   * null = no modal open
   */
  activeModal: null,
  
  /**
   * Data to pass to the modal
   * For edit modals, this is the item being edited
   * For create modals, this might be default values
   */
  modalData: null,
  
  /**
   * Open a modal with optional data
   * 
   * @example
   * // Open create modal
   * openModal('create-menu-item');
   * 
   * // Open edit modal with item data
   * openModal('edit-menu-item', menuItem);
   */
  openModal: (modal: ModalType, data?: unknown) => set({
    activeModal: modal,
    modalData: data ?? null,
  }),
  
  /**
   * Close the current modal
   * Clears both modal type and data
   */
  closeModal: () => set({
    activeModal: null,
    modalData: null,
  }),

  // ==========================================================================
  // CONFIRM DIALOG
  // ==========================================================================
  
  /**
   * Confirm dialog state
   * Used for "Are you sure?" type dialogs
   */
  confirmDialog: {
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    onCancel: () => {},
    confirmText: 'Confirm',
    cancelText: 'Cancel',
    variant: 'danger',
  },
  
  /**
   * Show confirmation dialog
   * 
   * @example
   * showConfirm({
   *   title: 'Delete Item',
   *   message: 'Are you sure you want to delete this item?',
   *   onConfirm: () => deleteItem(id),
   *   onCancel: () => console.log('Cancelled'),
   *   variant: 'danger',
   * });
   */
  showConfirm: (config) => set({
    confirmDialog: {
      ...config,
      isOpen: true,
    },
  }),
  
  /**
   * Hide/close confirmation dialog
   */
  hideConfirm: () => set((state) => ({
    confirmDialog: {
      ...state.confirmDialog,
      isOpen: false,
    },
  })),
}));

// =============================================================================
// CONVENIENCE HOOKS
// =============================================================================

/**
 * Custom hooks for commonly used UI state
 * These provide better DX and prevent unnecessary re-renders
 * 
 * Instead of:
 *   const activeModal = useUIStore(state => state.activeModal);
 * 
 * You can use:
 *   const activeModal = useActiveModal();
 */

export const useSidebar = () => useUIStore((state) => ({
  collapsed: state.sidebarCollapsed,
  toggle: state.toggleSidebar,
  setCollapsed: state.setSidebarCollapsed,
}));

export const useModal = () => useUIStore((state) => ({
  activeModal: state.activeModal,
  modalData: state.modalData,
  openModal: state.openModal,
  closeModal: state.closeModal,
}));

export const useConfirmDialog = () => useUIStore((state) => ({
  dialog: state.confirmDialog,
  show: state.showConfirm,
  hide: state.hideConfirm,
}));
