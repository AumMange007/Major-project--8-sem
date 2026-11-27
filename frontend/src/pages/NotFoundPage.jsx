import { Link } from 'react-router-dom';
import Button from '../components/ui/Button.jsx';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg px-5 py-24 text-center">
      <span className="text-6xl">🧭</span>
      <h1 className="font-sans text-3xl font-bold text-navy-900 mt-4">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">The link may be broken, or the page may have moved.</p>
      <div className="mt-6">
        <Button as={Link} to="/">
          Back to home
        </Button>
      </div>
    </div>
  );
}
