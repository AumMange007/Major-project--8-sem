/** Empty state for listing grids, search results, etc. */
export default function EmptyState({ icon = '📭', title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center px-4 rounded-2xl border border-dashed border-slate-300 bg-white shadow-sm">
      <span className="text-5xl mb-4">{icon}</span>
      <h3 className="text-lg font-bold text-navy-900">{title}</h3>
      {description && <p className="mt-2 text-sm text-slate-500 max-w-sm leading-relaxed">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
