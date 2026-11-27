import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Plus,
  Sparkles,
  SearchX,
  RefreshCw,
  Store,
  ShieldCheck,
} from "lucide-react";

import CategoryGrid from "../components/CategoryGrid.jsx";
import ListingCard from "../components/ListingCard.jsx";
import SearchBar from "../components/SearchBar.jsx";
import HeroSlider from "../components/HeroSlider.jsx";
import { ListingCardSkeleton } from "../components/ui/Skeleton.jsx";
import { useAuth } from "../context/AuthContext.js";
import { getListings } from "../services/listingApi.js";

export default function HomePage() {
  const { user } = useAuth();

  const [recentListings, setRecentListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let mounted = true;

    async function loadRecent() {
      try {
        setLoading(true);
        setError(null);

        const res = await getListings({
          limit: 8,
          sort: "newest",
        });

        if (mounted) {
          setRecentListings(res.listings || []);
        }
      } catch (err) {
        if (mounted) {
          console.error("Failed to load recent listings", err);
          setError("We could not load the latest listings right now.");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadRecent();

    return () => {
      mounted = false;
    };
  }, [reloadKey]);

  const postAdDestination = user ? "/post" : "/login";
  const postAdState = user ? undefined : { from: { pathname: "/post" } };

  return (
    <main className="overflow-hidden pb-20">
      {/* Animated hero and search */}
      <section className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        <HeroSlider />

        <div className="relative z-10 mx-auto -mt-5 max-w-4xl rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:p-5">
          <SearchBar />
        </div>
      </section>

      {/* Category section */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <Store size={14} />
              Explore ServeEase
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              What are you looking for?
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">
              Discover products, properties, food, jobs, and services across
              Rajkot.
            </p>
          </div>

          <Link
            to="/browse"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-teal-600 transition hover:gap-3 hover:text-teal-700"
          >
            Explore all listings
            <ArrowRight size={17} />
          </Link>
        </div>

        <CategoryGrid />
      </section>

      {/* Recent listings */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-teal-700">
              <Sparkles size={14} />
              Latest discoveries
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              Freshly posted in Rajkot
            </h2>

            <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500 sm:text-base">
              <MapPin size={16} className="shrink-0 text-teal-600" />
              Explore recent listings from the local marketplace.
            </p>
          </div>

          <Link
            to="/browse"
            className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-teal-600 transition hover:gap-3 hover:text-teal-700"
          >
            Browse all listings
            <ArrowRight size={17} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <ListingCardSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
              <SearchX size={30} />
            </div>

            <h3 className="text-lg font-bold text-navy-900">
              Listings are temporarily unavailable
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setReloadKey((value) => value + 1)}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        ) : recentListings.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Store size={30} />
            </div>

            <h3 className="text-xl font-bold text-navy-900">
              Your next discovery starts here
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500">
              No active listings are available yet. Have something to sell,
              rent, or offer? Be among the first to post.
            </p>

            <Link
              to={postAdDestination}
              state={postAdState}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-teal-600"
            >
              <Plus size={18} />
              Post your first ad
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {recentListings.map((listing) => (
                <ListingCard
                  key={listing.id ?? listing._id}
                  listing={listing}
                />
              ))}
            </div>

            <div className="mt-10 flex justify-center">
              <Link
                to="/browse"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-navy-900 shadow-sm transition hover:border-teal-400 hover:text-teal-600 hover:shadow-md"
              >
                View more listings
                <ArrowUpRight size={18} />
              </Link>
            </div>
          </>
        )}
      </section>

      {/* Post an Ad CTA */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-16 sm:px-6 lg:px-8">
        {/* Main CTA Banner */}
        <div className="relative overflow-hidden rounded-[28px] bg-navy-900 px-7 py-10 text-white shadow-xl sm:px-12 sm:py-12">
          {/* Background effects */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-teal-500/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 right-1/3 h-64 w-64 rounded-full bg-teal-400/10 blur-3xl"
          />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-teal-200">
              <Sparkles size={14} />
              Your next opportunity starts here
            </div>

            <h2 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              Something to sell?
              <span className="text-teal-400"> Someone nearby needs it.</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              From second-hand furniture to property rentals and local services,
              connect directly with buyers and sellers across Rajkot.
            </p>

            {/* Action buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={postAdDestination}
                state={postAdState}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-teal-600"
              >
                <Plus size={18} />
                Post an Ad
                <ArrowRight size={17} />
              </Link>

              <Link
                to="/browse"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/50 hover:bg-white/15"
              >
                Explore Listings
                <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>
        </div>

        {/* How ServeEase Works */}
        <div className="mt-10">
          <div className="mb-6 text-center">
            <h3 className="text-xl font-extrabold tracking-tight text-navy-900 sm:text-2xl">
              Local deals, made simple.
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Three easy steps to connect with your community.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {/* Step 1 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Plus size={23} />
              </div>

              <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
                Step 01
              </span>

              <h4 className="mt-2 text-lg font-bold text-navy-900">
                Post your listing
              </h4>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Add photos, set your price, and share what you have to offer.
              </p>
            </div>

            {/* Step 2 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Store size={23} />
              </div>

              <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
                Step 02
              </span>

              <h4 className="mt-2 text-lg font-bold text-navy-900">
                Connect locally
              </h4>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Discover interested buyers, sellers, and service providers in
                Rajkot.
              </p>
            </div>

            {/* Step 3 */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <ShieldCheck size={23} />
              </div>

              <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
                Step 03
              </span>

              <h4 className="mt-2 text-lg font-bold text-navy-900">
                Make your deal
              </h4>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Discuss the details directly and arrange a convenient exchange.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
