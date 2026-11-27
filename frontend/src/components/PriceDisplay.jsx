import { PRICE_TYPES } from '../app/categories.js';

/**
 * Formats a listing price + priceType into a human-readable string.
 * <PriceDisplay price={5000} priceType="monthly" />  → ₹5,000 / month
 */
export default function PriceDisplay({ price, priceType, className = '' }) {
  if (priceType === 'free') {
    return <span className={`font-bold text-teal-600 ${className}`}>Free</span>;
  }

  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price ?? 0);

  const suffix =
    priceType === 'monthly'
      ? '/mo'
      : priceType === 'hourly'
        ? '/hr'
        : priceType === 'negotiable'
          ? ' (neg.)'
          : '';

  return (
    <span className={`font-bold text-navy-900 ${className}`}>
      {formatted}
      {suffix && <span className="text-slate-500 font-normal text-xs sm:text-sm ml-0.5">{suffix}</span>}
    </span>
  );
}
