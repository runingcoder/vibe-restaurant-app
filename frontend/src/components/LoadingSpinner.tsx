/**
 * =============================================================================
 * LOADING SPINNER - components/LoadingSpinner.tsx
 * =============================================================================
 * 
 * Simple loading spinner component.
 */

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-8 h-8',
  lg: 'w-12 h-12',
};

function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  return (
    <div
      className={`animate-spin rounded-full border-2 border-gray-300 
                  border-t-yummy-orange ${sizeClasses[size]} ${className}`}
      role="status"
      aria-label="Loading"
    />
  );
}

/**
 * Full page loading state
 */
export function LoadingPage() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <LoadingSpinner size="lg" className="mx-auto mb-4" />
        <p className="text-gray-500">Loading...</p>
      </div>
    </div>
  );
}

/**
 * Loading button
 * Shows spinner inside button while loading
 */
interface LoadingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  children: React.ReactNode;
}

export function LoadingButton({ isLoading, children, disabled, className = '', ...props }: LoadingButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || isLoading}
      className={`relative ${className}`}
    >
      {/* Content - hidden when loading */}
      <span className={isLoading ? 'invisible' : ''}>{children}</span>
      
      {/* Spinner - shown when loading, positioned over content */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <LoadingSpinner size="sm" />
        </div>
      )}
    </button>
  );
}

export default LoadingSpinner;
