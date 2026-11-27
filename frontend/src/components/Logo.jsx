import { Link } from 'react-router-dom';

export default function Logo({ light = false }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group" aria-label="ServeEase home">
      <svg viewBox="0 0 64 64" className="h-8 w-8 transition-transform group-hover:scale-105" aria-hidden="true">
        <rect width="64" height="64" rx="14" fill={light ? '#ffffff' : '#17243a'} />
        <path
          d="M20 24c0-5 5-8 12-8 6 0 10 2 12 6M44 40c0 5-5 8-12 8-6 0-10-2-12-6M22 32h20"
          fill="none"
          stroke={light ? '#16a6a1' : '#16a6a1'}
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
      <span className={`font-sans text-xl font-bold tracking-tight ${light ? 'text-white' : 'text-navy-900'}`}>
        Serve<span className="text-teal-500">Ease</span>
      </span>
    </Link>
  );
}
