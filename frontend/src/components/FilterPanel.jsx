import {
  SlidersHorizontal,
  Filter,
  MapPin,
  Tag,
  ArrowDownUp,
  RotateCcw,
  Check,
} from "lucide-react";

import { CATEGORIES, SORT_OPTIONS } from "../app/categories.js";

export default function FilterPanel({ filters, onChange, onReset }) {
  const set = (key, value) => {
    onChange({ ...filters, [key]: value, page: 1 });
  };

  const selectedCategory = filters.category || "";

  const inputClass =
    "h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-navy-900 " +
    "placeholder:text-slate-400 outline-none transition-all " +
    "focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10";

  return (
    <aside className="w-full overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
      {/* Premium navy header */}
      <div className="relative overflow-hidden bg-navy-900 px-5 py-5">
        <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full bg-teal-500/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 right-8 h-24 w-24 rounded-full bg-teal-400/10 blur-xl" />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-500 text-white shadow-lg shadow-teal-900/20">
            <SlidersHorizontal size={21} strokeWidth={2.2} />
          </div>

          <div className="min-w-0">
            <h2 className="text-lg font-bold leading-tight text-white">
              Filters
            </h2>
            <p className="mt-1 text-xs text-slate-300">
              Refine your search results
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6 px-4 py-5">
        {/* Category section */}
        <fieldset className="min-w-0">
          <legend className="mb-3 flex w-full items-center gap-2 px-1 text-sm font-bold text-navy-900">
            <Filter size={16} className="text-teal-600" />
            Category
          </legend>

          <div className="space-y-1">
            {[
              { slug: "", label: "All categories", icon: "◉" },
              ...CATEGORIES,
            ].map((cat) => {
              const active = selectedCategory === cat.slug;

              return (
                <label
                  key={cat.slug || "all"}
                  className={[
                    "group flex min-h-10 cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 transition-all",
                    active
                      ? "bg-teal-50 text-teal-800"
                      : "text-slate-600 hover:bg-slate-50 hover:text-navy-900",
                  ].join(" ")}
                >
                  <input
                    type="radio"
                    name="category"
                    value={cat.slug}
                    checked={active}
                    onChange={() => set("category", cat.slug)}
                    className="sr-only"
                  />

                  {/* Custom radio indicator */}
                  <span
                    className={[
                      "flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors",
                      active
                        ? "border-teal-600 bg-teal-600"
                        : "border-slate-300 bg-white group-hover:border-teal-400",
                    ].join(" ")}
                  >
                    {active && (
                      <span className="h-[6px] w-[6px] rounded-full bg-white" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1 text-[13px] font-medium leading-5">
                    <span className="mr-1.5">{cat.icon}</span>
                    {cat.label}
                  </span>

                  {active && (
                    <Check size={15} className="shrink-0 text-teal-600" />
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="h-px bg-slate-100" />

        {/* Locality */}
        <div className="space-y-3">
          <label
            htmlFor="filter-locality"
            className="flex items-center gap-2 px-1 text-sm font-bold text-navy-900"
          >
            <MapPin size={16} className="text-teal-600" />
            Locality in Rajkot
          </label>

          <input
            id="filter-locality"
            type="text"
            value={filters.locality ?? ""}
            onChange={(e) => set("locality", e.target.value)}
            placeholder="e.g. Kalawad Road"
            className={inputClass}
          />
        </div>

        <div className="h-px bg-slate-100" />

        {/* Price range */}
        <div className="space-y-3">
          <p className="flex items-center gap-2 px-1 text-sm font-bold text-navy-900">
            <Tag size={16} className="text-teal-600" />
            Price Range
            <span className="font-normal text-slate-400">(₹)</span>
          </p>

          <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <div className="min-w-0">
              <label htmlFor="filter-min-price" className="sr-only">
                Minimum price
              </label>
              <input
                id="filter-min-price"
                type="number"
                min="0"
                value={filters.minPrice ?? ""}
                onChange={(e) => set("minPrice", e.target.value)}
                placeholder="Min"
                className={inputClass}
              />
            </div>

            <span className="text-slate-300">—</span>

            <div className="min-w-0">
              <label htmlFor="filter-max-price" className="sr-only">
                Maximum price
              </label>
              <input
                id="filter-max-price"
                type="number"
                min="0"
                value={filters.maxPrice ?? ""}
                onChange={(e) => set("maxPrice", e.target.value)}
                placeholder="Max"
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div className="h-px bg-slate-100" />

        {/* Sort */}
        <div className="space-y-3">
          <label
            htmlFor="filter-sort"
            className="flex items-center gap-2 px-1 text-sm font-bold text-navy-900"
          >
            <ArrowDownUp size={16} className="text-teal-600" />
            Sort By
          </label>

          <select
            id="filter-sort"
            value={filters.sort ?? "newest"}
            onChange={(e) => set("sort", e.target.value)}
            className={`${inputClass} cursor-pointer`}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Actions */}
        <div className="space-y-3 border-t border-slate-100 pt-5">
          <div className="flex items-center gap-2 rounded-xl bg-teal-50 px-3 py-3 text-xs leading-5 text-teal-800">
            <Check size={15} className="shrink-0" />
            Results update automatically
          </div>

          <button
            type="button"
            onClick={onReset}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-navy-900 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
          >
            <RotateCcw size={16} />
            Clear All Filters
          </button>
        </div>
      </div>
    </aside>
  );
}
