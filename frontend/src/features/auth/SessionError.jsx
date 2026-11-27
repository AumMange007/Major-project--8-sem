import Button from '../../components/ui/Button.jsx';

export default function SessionError({ onRetry }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-2xl text-ink-900">We can't reach ServeEase right now</h1>
      <p className="mt-3 text-ink-500">
        Your connection or our server may be down. Your account is safe. Check your connection and try again.
      </p>
      <Button className="mt-6" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
