export const CATEGORIES = [
  {
    slug: 'property-rentals',
    label: 'Property & Rentals',
    gu: 'મિલકત અને ભાડે',
    icon: '🏠',
    examples: 'Flats, shops, PG rooms',
    color: 'bg-teal-50 text-teal-800 border-teal-200',
  },
  {
    slug: 'second-hand-products',
    label: 'Second-hand Products',
    gu: 'સેકન્ડ-હેન્ડ વસ્તુઓ',
    icon: '📦',
    examples: 'Furniture, phones, appliances',
    color: 'bg-slate-100 text-navy-800 border-slate-200',
  },
  {
    slug: 'homemade-food',
    label: 'Homemade Food',
    gu: 'ઘરનું બનાવેલું ભોજન',
    icon: '🍱',
    examples: 'Tiffins, snacks, festival orders',
    color: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  {
    slug: 'local-services',
    label: 'Local Services',
    gu: 'સ્થાનિક સેવાઓ',
    icon: '🔧',
    examples: 'Plumbers, tutors, repairs',
    color: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  },
  {
    slug: 'vehicles',
    label: 'Vehicles',
    gu: 'વાહનો',
    icon: '🚗',
    examples: 'Bikes, scooters, cars',
    color: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  {
    slug: 'jobs-gigs',
    label: 'Jobs & Gigs',
    gu: 'નોકરી અને કામ',
    icon: '💼',
    examples: 'Part-time, shifts, one-off tasks',
    color: 'bg-sky-50 text-sky-800 border-sky-200',
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.slug, c]));

export const PRICE_TYPES = [
  { value: 'fixed', label: 'Fixed Price' },
  { value: 'negotiable', label: 'Negotiable' },
  { value: 'monthly', label: 'Per Month' },
  { value: 'hourly', label: 'Per Hour' },
  { value: 'free', label: 'Free' },
];

export const STATUSES = [
  { value: 'active', label: 'Active' },
  { value: 'sold', label: 'Sold' },
  { value: 'rented', label: 'Rented' },
  { value: 'inactive', label: 'Inactive' },
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

/** Standard list of popular Rajkot localities */
export const RAJKOT_LOCALITIES = [
  'Kalawad Road',
  'University Road',
  'Yagnik Road',
  '150 Feet Ring Road',
  'Raiya Road',
  'Nana Mava Road',
  'Mavdi',
  'Gondal Road',
  'Kothariya',
  'Amin Marg',
  'Race Course',
  'Dhebar Road',
  'Bhaktinagar',
  'Madhapar',
];
