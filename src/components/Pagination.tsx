import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
}) => {
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * itemsPerPage + 1;
  const end = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers
  const pages: (number | string)[] = [];
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('...');
    const startP = Math.max(2, currentPage - 1);
    const endP = Math.min(totalPages - 1, currentPage + 1);
    for (let i = startP; i <= endP; i++) pages.push(i);
    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-4 border-t border-[#FBDAE3]/50 text-xs sm:text-sm text-[#6D5C64]">
      <div>
        Mostrando <span className="font-semibold text-[#3A2D33]">{start}</span> a{' '}
        <span className="font-semibold text-[#3A2D33]">{end}</span> de{' '}
        <span className="font-semibold text-[#3A2D33]">{totalItems}</span> registros
      </div>

      <div className="flex items-center gap-1.5">
        <button
          id="btn-pagination-prev"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="p-1.5 sm:p-2 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] disabled:opacity-40 disabled:cursor-not-allowed text-[#3A2D33] transition-colors"
          aria-label="Página anterior"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {pages.map((p, idx) => {
          if (p === '...') {
            return (
              <span key={`ellipsis-${idx}`} className="px-2 py-1 text-gray-400">
                ...
              </span>
            );
          }

          const isCurrent = p === currentPage;
          return (
            <button
              key={`page-${p}`}
              id={`btn-pagination-page-${p}`}
              onClick={() => onPageChange(p as number)}
              className={`min-w-[32px] h-8 px-2 rounded-lg text-xs font-semibold transition-all ${
                isCurrent
                  ? 'bg-[#8E315E] text-white shadow-sm'
                  : 'border border-[#FBDAE3] hover:bg-[#FFF7FA] text-[#3A2D33]'
              }`}
            >
              {p}
            </button>
          );
        })}

        <button
          id="btn-pagination-next"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="p-1.5 sm:p-2 rounded-lg border border-[#FBDAE3] hover:bg-[#FFF7FA] disabled:opacity-40 disabled:cursor-not-allowed text-[#3A2D33] transition-colors"
          aria-label="Página siguiente"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
