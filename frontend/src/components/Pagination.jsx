/** Page number controls */
export default function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null;

  const { page, totalPages, total, limit } = pagination;
  const start = (page - 1) * limit + 1;
  const end = Math.min(page * limit, total);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-4 border-t border-slate-200">
      <p className="text-xs font-medium text-slate-500">
        Showing <span className="font-semibold text-navy-900">{start}–{end}</span> of <span className="font-semibold text-navy-900">{total}</span> listings
      </p>
      <div className="flex items-center gap-1.5">
        <PageButton onClick={() => onPageChange(page - 1)} disabled={page === 1}>
          ← Prev
        </PageButton>

        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1)
          .reduce((acc, p, idx, arr) => {
            if (idx > 0 && p - arr[idx - 1] > 1) {
              acc.push('…');
            }
            acc.push(p);
            return acc;
          }, [])
          .map((p, idx) =>
            p === '…' ? (
              <span key={`ellipsis-${idx}`} className="px-2 text-slate-400">…</span>
            ) : (
              <PageButton
                key={p}
                onClick={() => onPageChange(p)}
                active={p === page}
              >
                {p}
              </PageButton>
            )
          )}

        <PageButton onClick={() => onPageChange(page + 1)} disabled={page === totalPages}>
          Next →
        </PageButton>
      </div>
    </div>
  );
}

function PageButton({ children, onClick, disabled = false, active = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-w-[2.5rem] rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed
        ${active
          ? 'bg-teal-500 text-white shadow-sm'
          : 'border border-slate-300 bg-white text-navy-900 hover:bg-slate-50'
        }`}
    >
      {children}
    </button>
  );
}
