import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FilterPanel from "../components/FilterPanel.jsx";
import ListingCard from "../components/ListingCard.jsx";
import Pagination from "../components/Pagination.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { ListingCardSkeleton } from "../components/ui/Skeleton.jsx";
import { getListings } from "../services/listingApi.js";

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Read initial filters from URL params
  const [filters, setFilters] = useState({
    keyword: searchParams.get("keyword") || "",
    category: searchParams.get("category") || "",
    locality: searchParams.get("locality") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sort: searchParams.get("sort") || "newest",
    page: parseInt(searchParams.get("page") || "1", 10),
  });

  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Sync state changes back to searchParams
  const updateFilters = (newFilters) => {
    setFilters(newFilters);
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, val]) => {
      if (val !== "" && val !== null && val !== undefined) {
        params.set(key, val);
      }
    });
    setSearchParams(params);
  };

  const handleReset = () => {
    updateFilters({
      keyword: "",
      category: "",
      locality: "",
      minPrice: "",
      maxPrice: "",
      sort: "newest",
      page: 1,
    });
  };

  useEffect(() => {
    let mounted = true;
    async function fetchResults() {
      try {
        setLoading(true);
        setError(null);

        const cleanParams = {
          page: filters.page || 1,
          limit: 12,
          sort: filters.sort || "newest",
        };
        if (filters.keyword?.trim())
          cleanParams.keyword = filters.keyword.trim();
        if (filters.category) cleanParams.category = filters.category;
        if (filters.locality?.trim())
          cleanParams.locality = filters.locality.trim();
        if (filters.minPrice) cleanParams.minPrice = Number(filters.minPrice);
        if (filters.maxPrice) cleanParams.maxPrice = Number(filters.maxPrice);

        const res = await getListings(cleanParams);
        if (mounted) {
          setListings(res.listings || []);
          setPagination(res.pagination || null);
        }
      } catch (err) {
        if (mounted) {
          console.error("Failed to load listings", err);
          setError("Failed to fetch listings. Please try again.");
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    fetchResults();
    return () => {
      mounted = false;
    };
  }, [filters]);

  return (
    <div className="mx-auto max-w-7xl px-5 py-8">
      {/* Top Search Banner */}
      <div className="mb-8 flex flex-col md:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-sans text-3xl font-bold text-navy-900">
            Browse Classifieds
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover items, properties, and services across Rajkot
          </p>
        </div>

        {/* Quick search input */}
        <div className="w-full md:w-80">
          <input
            type="search"
            value={filters.keyword}
            onChange={(e) =>
              updateFilters({ ...filters, keyword: e.target.value, page: 1 })
            }
            placeholder="Search keywords..."
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-7 items-start">
        {/* Left Filter Sidebar */}
        <div className="min-w-0 lg:sticky lg:top-24">
          <FilterPanel
            filters={filters}
            onChange={updateFilters}
            onReset={handleReset}
          />
        </div>

        {/* Right Listing Grid */}
        <div className="space-y-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <ListingCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-danger-600/20 bg-danger-50 p-8 text-center text-danger-700 shadow-sm">
              <p>{error}</p>
              <button
                onClick={() => updateFilters({ ...filters })}
                className="mt-4 rounded-xl bg-danger-600 px-4 py-2 text-sm text-white font-semibold hover:bg-danger-700 transition cursor-pointer"
              >
                Try Again
              </button>
            </div>
          ) : listings.length === 0 ? (
            <EmptyState
              title="No listings found"
              description="Try adjusting your category, locality or price range filters to find what you are looking for."
              action={
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
                >
                  Clear all filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((item) => (
                  <ListingCard key={item.id ?? item._id} listing={item} />
                ))}
              </div>

              <Pagination
                pagination={pagination}
                onPageChange={(nextPage) =>
                  updateFilters({ ...filters, page: nextPage })
                }
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
