import { useState } from 'react';
import { assetUrl } from '../services/api.js';

const initialsOf = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

/** Profile photo, falling back to initials when there is no photo or it fails to load. */
export default function Avatar({ user, size = 'h-9 w-9 text-sm', className = '' }) {
  const [failed, setFailed] = useState(false);
  const src = assetUrl(user?.profileImage);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt=""
        onError={() => setFailed(true)}
        className={`${size} shrink-0 rounded-full object-cover border border-slate-200 ${className}`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${size} inline-flex shrink-0 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-700 border border-teal-200 ${className}`}
    >
      {initialsOf(user?.name) || '?'}
    </span>
  );
}
