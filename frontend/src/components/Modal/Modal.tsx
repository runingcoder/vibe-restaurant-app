/**
 * =============================================================================
 * MODAL COMPONENT - components/Modal/Modal.tsx
 * =============================================================================
 * 
 * Reusable modal dialog component.
 * 
 * MODAL PATTERN:
 * ==============
 * Modals are overlays that appear on top of the main content.
 * They block interaction with the rest of the page.
 * 
 * ACCESSIBILITY:
 * - Focus trap: Focus stays inside modal
 * - Escape key: Closes modal
 * - Click outside: Closes modal (optional)
 * - aria-modal="true": Indicates modal for screen readers
 * 
 * PORTAL:
 * We render modals at the document root using React Portal
 * (though here we just use fixed positioning)
 */

import { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

/**
 * Size classes for the modal
 */
const sizeClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

function Modal({ isOpen, onClose, title, children, size = 'md' }: ModalProps) {
  /**
   * ESCAPE KEY HANDLER
   * 
   * useEffect with event listener pattern:
   * 1. Add listener on mount / when isOpen changes
   * 2. Return cleanup function to remove listener
   * 3. Cleanup runs before effect re-runs and on unmount
   */
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    // Only add listener when modal is open
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }

    // Cleanup function
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Don't render anything if modal is closed
  if (!isOpen) return null;

  return (
    <>
      {/* 
        BACKDROP
        Semi-transparent overlay behind the modal
        Clicking it closes the modal
      */}
      <div
        className="fixed inset-0 bg-black/50 z-50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 
        MODAL CONTAINER
        Centered on screen with animation
      */}
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {/* 
          MODAL CONTENT
          White card with shadow
          onClick stop propagation prevents closing when clicking inside
        */}
        <div
          className={`bg-white rounded-xl shadow-xl w-full ${sizeClasses[size]} 
                      max-h-[90vh] overflow-hidden flex flex-col
                      animate-[slideUp_0.2s_ease-out]`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* MODAL HEADER */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <h2 id="modal-title" className="text-lg font-semibold text-gray-900">
              {title}
            </h2>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              aria-label="Close modal"
            >
              <span className="text-xl">✕</span>
            </button>
          </div>

          {/* MODAL BODY */}
          <div className="flex-1 overflow-auto p-6">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}

export default Modal;
