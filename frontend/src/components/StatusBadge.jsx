const STATUS_STYLES = {
  active: 'bg-teal-50 text-teal-700 border border-teal-200',
  sold: 'bg-navy-900 text-white',
  rented: 'bg-navy-800 text-white',
  inactive: 'bg-slate-100 text-slate-600 border border-slate-200',
};

const STATUS_LABELS = {
  active: 'Active',
  sold: 'Sold',
  rented: 'Rented',
  inactive: 'Inactive',
};

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] ?? 'bg-slate-100 text-slate-600 border border-slate-200';
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${style} ${className}`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
