const TONES = {
  error: 'border-danger-600/30 bg-danger-50 text-danger-700',
  success: 'border-teal-500/30 bg-teal-50 text-teal-700',
  info: 'border-slate-300 bg-slate-100 text-slate-700',
};

export default function Alert({ tone = 'error', children, className = '' }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 text-sm ${TONES[tone] || TONES.error} ${className}`}>
      {children}
    </div>
  );
}
