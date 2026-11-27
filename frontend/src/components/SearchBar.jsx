import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../app/categories.js';

/**
 * Homepage hero search bar.
 * On submit, navigates to /browse with keyword and optional category.
 */
export default function SearchBar({ className = '' }) {
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (category) params.set('category', category);
    navigate(`/browse?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col sm:flex-row gap-2.5 ${className}`}
      role="search"
    >
      <div className="relative flex-1">
        <span className="absolute inset-y-0 left-3.5 flex items-center text-slate-400 pointer-events-none">
          🔍
        </span>
        <input
          type="search"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Search listings in Rajkot…"
          className="w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 py-3 text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-sm transition"
        />
      </div>
      <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className="rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm sm:w-48"
      >
        <option value="">All categories</option>
        {CATEGORIES.map((cat) => (
          <option key={cat.slug} value={cat.slug}>
            {cat.icon} {cat.label}
          </option>
        ))}
      </select>
      <button
        type="submit"
        className="rounded-xl bg-teal-500 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-600 transition-colors shadow-sm cursor-pointer"
      >
        Search
      </button>
    </form>
  );
}
