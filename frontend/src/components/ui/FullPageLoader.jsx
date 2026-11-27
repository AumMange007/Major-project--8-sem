import Spinner from './Spinner.jsx';

export default function FullPageLoader({ label = 'Loading' }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-3 text-slate-500" role="status" aria-live="polite">
      <Spinner className="h-5 w-5 text-teal-500" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
