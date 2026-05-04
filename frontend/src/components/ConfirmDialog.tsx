/**
 * =============================================================================
 * CONFIRM DIALOG - components/ConfirmDialog.tsx
 * =============================================================================
 * 
 * Global confirmation dialog for delete actions, etc.
 * Uses Zustand UI store for state management.
 * 
 * PATTERN:
 * Instead of each component managing its own confirm dialog,
 * we have one global dialog that can be triggered from anywhere.
 */

import { useConfirmDialog } from '../stores/uiStore';

function ConfirmDialog() {
  const { dialog, hide } = useConfirmDialog();

  if (!dialog.isOpen) return null;

  const handleConfirm = () => {
    dialog.onConfirm();
    hide();
  };

  const handleCancel = () => {
    dialog.onCancel();
    hide();
  };

  // Variant styles
  const confirmButtonClass = {
    danger: 'bg-red-500 hover:bg-red-600',
    warning: 'bg-yellow-500 hover:bg-yellow-600',
    info: 'bg-blue-500 hover:bg-blue-600',
  }[dialog.variant || 'danger'];

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 z-50" onClick={handleCancel} />

      {/* Dialog */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          className="bg-white rounded-xl shadow-xl max-w-md w-full p-6"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Icon */}
          <div className="text-center mb-4">
            <span className="text-4xl">
              {dialog.variant === 'danger' && '⚠️'}
              {dialog.variant === 'warning' && '⚡'}
              {dialog.variant === 'info' && 'ℹ️'}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-lg font-semibold text-center mb-2">
            {dialog.title}
          </h3>

          {/* Message */}
          <p className="text-gray-600 text-center mb-6">
            {dialog.message}
          </p>

          {/* Buttons */}
          <div className="flex gap-3 justify-center">
            <button
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 rounded-lg 
                         text-gray-700 hover:bg-gray-50 transition-colors"
            >
              {dialog.cancelText || 'Cancel'}
            </button>
            <button
              onClick={handleConfirm}
              className={`px-4 py-2 rounded-lg text-white transition-colors ${confirmButtonClass}`}
            >
              {dialog.confirmText || 'Confirm'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default ConfirmDialog;
