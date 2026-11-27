import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Heart,
  MapPin,
  Phone,
  ShieldCheck,
  Tag,
  Pencil,
  Share2,
  Info,
  Sparkles,
} from "lucide-react";

import { CATEGORY_MAP } from "../app/categories.js";
import Avatar from "../components/Avatar.jsx";
import CategoryAttributesDisplay from "../components/CategoryAttributesDisplay.jsx";
import ImageGallery from "../components/ImageGallery.jsx";
import ListingCard from "../components/ListingCard.jsx";
import PriceDisplay from "../components/PriceDisplay.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import Skeleton from "../components/ui/Skeleton.jsx";
import { useAuth } from "../context/AuthContext.js";
import { getListing, getListings } from "../services/listingApi.js";

const INTERNAL_ATTRIBUTE_KEYS = new Set([
  "demoSeed",
  "demoKey",
  "isDemo",
  "demoId",
]);

function formatDate(value) {
  if (!value) return "Recently posted";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recently posted";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function ListingDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPhone, setShowPhone] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function loadListingData() {
      setLoading(true);
      setError(null);
      setListing(null);
      setRelated([]);
      setShowPhone(false);
      setCopied(false);

      try {
        const data = await getListing(id);
        if (!mounted) return;

        setListing(data);

        if (data.category) {
          getListings({ category: data.category, limit: 5 })
            .then((res) => {
              if (!mounted) return;

              const filtered = (res.listings || [])
                .filter((item) => String(item.id ?? item._id) !== String(id))
                .slice(0, 3);

              setRelated(filtered);
            })
            .catch(() => {});
        }
      } catch (err) {
        if (!mounted) return;

        console.error("Failed to load listing", err);
        setError(
          err.response?.status === 404
            ? "Listing not found."
            : "Unable to load this listing right now.",
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadListingData();

    return () => {
      mounted = false;
    };
  }, [id]);

  async function handleShare() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: listing?.title,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Unable to share listing", err);
      }
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Skeleton className="mb-8 h-5 w-60" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
          <div className="space-y-6">
            <Skeleton className="aspect-[4/3] rounded-3xl" />
            <Skeleton className="h-48 rounded-3xl" />
          </div>
          <div className="space-y-5">
            <Skeleton className="h-64 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-teal-50">
          <Info className="h-10 w-10 text-teal-600" />
        </div>

        <h1 className="text-3xl font-bold text-navy-900">
          {error || "Listing not found"}
        </h1>

        <p className="mt-3 text-slate-500">
          This listing may have been removed, sold, or made unavailable.
        </p>

        <Link
          to="/browse"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 font-semibold text-white transition hover:bg-teal-600"
        >
          <ArrowLeft size={18} />
          Explore listings
        </Link>
      </div>
    );
  }

  const category = CATEGORY_MAP[listing.category];
  const listingId = listing.id ?? listing._id;

  const sellerId = listing.seller?.id ?? listing.seller?._id;
  const isOwner = Boolean(
    user && sellerId && String(user.id ?? user._id) === String(sellerId),
  );

  const isDemo = Boolean(
    listing.attributes?.demoSeed ||
    listing.attributes?.isDemo ||
    listing.title?.startsWith("[DEMO]"),
  );

  const publicAttributes = Object.fromEntries(
    Object.entries(listing.attributes || {}).filter(
      ([key]) => !INTERNAL_ATTRIBUTE_KEYS.has(key),
    ),
  );

  const hasAttributes = Object.keys(publicAttributes).length > 0;
  const sellerPhone = listing.seller?.phone;
  const canShowContact = !isDemo && Boolean(sellerPhone);

  return (
    <main className="min-h-screen bg-slate-50/80 pb-20">
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Breadcrumb and actions */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <nav className="flex min-w-0 items-center gap-2 text-sm text-slate-500">
            <Link
              to="/browse"
              className="flex items-center gap-1.5 transition hover:text-teal-600"
            >
              <ArrowLeft size={16} />
              Explore
            </Link>

            <ChevronRight size={14} className="text-slate-300" />

            <Link
              to={`/browse?category=${listing.category}`}
              className="hidden transition hover:text-teal-600 sm:inline"
            >
              {category?.label || "Listings"}
            </Link>

            <ChevronRight
              size={14}
              className="hidden text-slate-300 sm:inline"
            />

            <span className="max-w-[180px] truncate font-medium text-navy-900 sm:max-w-[280px]">
              {listing.title}
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700"
            >
              <Share2 size={16} />
              {copied ? "Link copied" : "Share"}
            </button>
          </div>
        </div>

        {/* Main two-column layout */}
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,1fr)]">
          {/* LEFT COLUMN */}
          <div className="min-w-0 space-y-7">
            {/* Gallery */}
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-2 shadow-sm sm:p-3">
              <ImageGallery images={listing.images} title={listing.title} />
            </section>

            {/* Mobile heading */}
            <div className="lg:hidden">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-700">
                  {category?.label || "Marketplace"}
                </span>
                {isDemo && (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                    Demo listing
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-extrabold leading-tight text-navy-900">
                {listing.title}
              </h1>
            </div>

            {/* Description */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
                  <Info size={21} />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-navy-900">
                    About this listing
                  </h2>
                  <p className="text-xs text-slate-400">
                    Everything you need to know
                  </p>
                </div>
              </div>

              <p className="whitespace-pre-line text-[15px] leading-8 text-slate-600">
                {listing.description}
              </p>

              {isDemo && (
                <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50 p-4">
                  <Info size={18} className="mt-0.5 shrink-0 text-amber-600" />
                  <p className="text-sm leading-6 text-amber-800">
                    This is a sample listing created for the ServeEase project
                    demonstration. It does not represent a real offer, seller,
                    or available product.
                  </p>
                </div>
              )}
            </section>

            {/* Category specifications */}
            {hasAttributes && (
              <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="mb-5 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
                    <Tag size={21} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-navy-900">
                      Details & Specifications
                    </h2>
                    <p className="text-xs text-slate-400">
                      Additional listing information
                    </p>
                  </div>
                </div>

                <CategoryAttributesDisplay attributes={publicAttributes} />
              </section>
            )}

            {/* Safety card */}
            <section className="rounded-3xl border border-teal-100 bg-gradient-to-br from-teal-50 to-white p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-teal-600 shadow-sm">
                  <ShieldCheck size={25} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-navy-900">
                    Stay safe on ServeEase
                  </h2>

                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    Meet in a safe public location whenever possible. Inspect
                    products before paying, verify property ownership and
                    documents, and avoid sending advance payments to unknown
                    sellers.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-24">
            {/* Listing overview */}
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="p-6 sm:p-7">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700">
                    {category?.label || "Marketplace"}
                  </span>

                  <StatusBadge status={listing.status} />
                </div>

                <h1 className="hidden text-2xl font-extrabold leading-snug text-navy-900 lg:block">
                  {listing.title}
                </h1>

                <div className="mt-5 rounded-2xl bg-slate-50 px-5 py-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Asking price
                  </p>

                  <PriceDisplay
                    price={listing.price}
                    priceType={listing.priceType}
                    className="text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl"
                  />
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex items-start gap-3 text-sm text-slate-600">
                    <MapPin size={19} className="shrink-0 text-teal-600" />
                    <span>
                      <strong className="font-semibold text-navy-900">
                        {listing.locality}
                      </strong>
                      , {listing.city || "Rajkot"}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <CalendarDays size={19} className="text-teal-600" />
                    <span>Posted {formatDate(listing.createdAt)}</span>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <CheckCircle2 size={19} className="text-teal-600" />
                    <span>Listed on ServeEase</span>
                  </div>
                </div>

                {isOwner && (
                  <Link
                    to={`/my-listings/${listingId}/edit`}
                    className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm font-bold text-teal-700 transition hover:bg-teal-100"
                  >
                    <Pencil size={17} />
                    Edit my listing
                  </Link>
                )}
              </div>
            </section>

            {/* Seller */}
            <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-bold text-navy-900">
                  Meet the seller
                </h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                  Member
                </span>
              </div>

              <div className="flex items-center gap-4">
                <Avatar user={listing.seller} size="h-14 w-14 text-lg" />

                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-navy-900">
                    {listing.seller?.name || "Local Seller"}
                  </p>

                  <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-teal-600">
                    <CheckCircle2 size={14} />
                    ServeEase member
                  </p>
                </div>
              </div>

              <div className="mt-6">
                {isDemo ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-800">
                    Contact details unavailable for demo listings
                  </div>
                ) : showPhone && canShowContact ? (
                  <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
                      Seller contact number
                    </p>

                    <a
                      href={`tel:${sellerPhone}`}
                      className="mt-2 flex items-center justify-center gap-2 text-xl font-bold text-teal-900 hover:underline"
                    >
                      <Phone size={19} />
                      {sellerPhone}
                    </a>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canShowContact}
                    onClick={() => setShowPhone(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-600 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <Phone size={18} />
                    {canShowContact
                      ? "Show contact number"
                      : "Contact unavailable"}
                  </button>
                )}
              </div>

              <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                ServeEase connects local buyers and sellers. Always verify
                details before making payments.
              </p>
            </section>

            {/* Local marketplace */}
            <div className="rounded-3xl bg-navy-900 p-6 text-white">
              <div className="mb-3 flex items-center gap-2 text-teal-300">
                <Sparkles size={19} />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Your city. Your marketplace.
                </span>
              </div>

              <h3 className="text-lg font-bold">Discover more in Rajkot</h3>

              <p className="mt-2 text-sm leading-6 text-slate-300">
                Explore products, rentals, food, services, vehicles, and local
                opportunities.
              </p>

              <Link
                to="/browse"
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-teal-300 hover:text-white"
              >
                Browse marketplace
                <ChevronRight size={17} />
              </Link>
            </div>
          </aside>
        </div>

        {/* Related listings */}
        {related.length > 0 && (
          <section className="mt-16 border-t border-slate-200 pt-10">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-teal-600">
                  Keep exploring
                </p>

                <h2 className="text-2xl font-extrabold text-navy-900 sm:text-3xl">
                  Similar listings
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  More opportunities in {category?.label || "your city"}
                </p>
              </div>

              <Link
                to={`/browse?category=${listing.category}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-teal-600 hover:text-teal-700"
              >
                View all
                <ChevronRight size={17} />
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ListingCard key={item.id ?? item._id} listing={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
