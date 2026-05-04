/**
 * =============================================================================
 * PAGINATION COMPONENT - components/Pagination.tsx
 * =============================================================================
 * 
 * Reusable pagination controls for paginated lists.
 * 
 * PAGINATION CONCEPTS:
 * ====================
 * 
 * SERVER-SIDE PAGINATION:
 * - Server returns a page of data at a time
 * - Response includes: count (total), next, previous, results
 * - Client tracks current page number
 * - When page changes, new request is made to server
 * 
 * WHY SERVER-SIDE?
 * - Better for large datasets (don't load all data at once)
 * - Less memory usage on client
 * - Faster initial load
 * 
 * CALCULATION:
 * - totalPages = Math.ceil(count / pageSize)
 * - currentPage is 1-indexed (like Django)
 * 
 * @example
 * const [page, setPage] = useState(1);
 * const { data } = useMenuItems({ page });
 * 
 * <Pagination
 *   currentPage={page}
 *   totalCount={data?.count || 0}
 *   pageSize={10}
 *   onPageChange={setPage}
 * />
 */

interface PaginationProps {
  currentPage: number;
  totalCount: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  /** Show page size selector */
  showPageSize?: boolean;
  /** Callback when page size changes */
  onPageSizeChange?: (size: number) => void;
}

function Pagination({
  currentPage,
  totalCount,
  pageSize,
  onPageChange,
}: PaginationProps) {
  /**
   * Calculate total pages
   * Math.ceil rounds up (10 items / 3 per page = 4 pages, not 3)
   */
  const totalPages = Math.ceil(totalCount / pageSize);

  /**
   * Don't render if only 1 page
   */
  if (totalPages <= 1) return null;

  /**
   * Generate page numbers to display
   * We show: 1 ... [current-1] [current] [current+1] ... last
   * 
   * This keeps pagination compact for large page counts
   */
  const getPageNumbers = (): (number | string)[] => {
    const pages: (number | string)[] = [];
    
    // Always show first page
    pages.push(1);
    
    // Show ellipsis if current page is far from start
    if (currentPage > 3) {
      pages.push('...');
    }
    
    // Show pages around current
    for (let i = currentPage - 1; i <= currentPage + 1; i++) {
      if (i > 1 && i < totalPages) {
        pages.push(i);
      }
    }
    
    // Show ellipsis if current page is far from end
    if (currentPage < totalPages - 2) {
      pages.push('...');
    }
    
    // Always show last page (if more than 1 page)
    if (totalPages > 1) {
      pages.push(totalPages);
    }
    
    return pages;
  };

  // Calculate item range being shown
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalCount);

  return (
    <div className="flex items-center justify-between py-4">
      {/* SHOWING INFO */}
      <p className="text-sm text-gray-600">
        Showing <span className="font-medium">{startItem}</span> to{' '}
        <span className="font-medium">{endItem}</span> of{' '}
        <span className="font-medium">{totalCount}</span> results
      </p>

      {/* PAGE BUTTONS */}
      <div className="flex items-center gap-1">
        {/* PREVIOUS BUTTON */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg
                     disabled:opacity-50 disabled:cursor-not-allowed
                     hover:bg-gray-50 transition-colors"
        >
          ← Prev
        </button>

        {/* PAGE NUMBERS */}
        {getPageNumbers().map((page, index) => (
          <button
            key={index}
            onClick={() => typeof page === 'number' && onPageChange(page)}
            disabled={page === '...' || page === currentPage}
            className={`w-10 h-10 text-sm rounded-lg transition-colors ${
              page === currentPage
                ? 'bg-yummy-orange text-white'
                : page === '...'
                ? 'cursor-default'
                : 'border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {page}
          </button>
        ))}

        {/* NEXT BUTTON */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg
                     disabled:opacity-50 disabled:cursor-not-allowed
                     hover:bg-gray-50 transition-colors"
        >
          Next →
        </button>
      </div>
    </div>
  );
}

export default Pagination;
