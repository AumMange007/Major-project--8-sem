import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Avatar from '../components/Avatar.jsx';
import PriceDisplay from '../components/PriceDisplay.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { useAuth } from '../context/AuthContext.js';
import { getMyListings } from '../services/listingApi.js';

const joined = (iso) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

export default function DashboardPage() {
  const { user } = useAuth();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      try {
        setLoading(true);
        setError(null);
        // Fetch up to 50 of user's own listings to compute statistics accurately
        const res = await getMyListings({ limit: 50 });
        if (mounted) {
          setListings(res.listings || []);
        }
      } catch (err) {
        if (mounted) {
          console.error('Failed to load user listings for dashboard', err);
          setError('Could not retrieve your listings data.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  // Compute live statistics from user listings
  const stats = {
    total: listings.length,
    active: listings.filter((l) => l.status === 'active').length,
    soldOrRented: listings.filter((l) => l.status === 'sold' || l.status === 'rented').length,
    inactive: listings.filter((l) => l.status === 'inactive').length,
  };

  // Recent 4 advertisements
  const recentListings = listings.slice(0, 4);

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 space-y-10">
      {/* 1. Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-3 py-0.5 text-xs font-bold text-teal-700 uppercase tracking-wider mb-2">
            Member Overview
          </span>
          <h1 className="font-sans text-3xl sm:text-4xl font-bold text-navy-900">
            Welcome back, {user?.name?.split(' ')[0] || 'User'}!
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your ads, monitor listing statuses, and reach buyers across Rajkot.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/post"
            className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 transition shadow-sm"
          >
            + Post Advertisement
          </Link>
          <Link
            to="/my-listings"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-900 hover:bg-slate-50 transition shadow-sm"
          >
            My Listings ({loading ? '…' : stats.total})
          </Link>
        </div>
      </div>

      {/* 2. Statistics Cards */}
      <div>
        <h2 className="text-xs uppercase font-bold tracking-wider text-slate-400 mb-4">
          Listing Performance
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Total Ads</span>
              <span className="text-xl">📊</span>
            </div>
            <div className="mt-3">
              {loading ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <p className="text-3xl font-bold text-navy-900">{stats.total}</p>
              )}
              <p className="text-xs text-slate-400 mt-0.5">All created listings</p>
            </div>
          </div>

          {/* Active */}
          <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800">Active</span>
              <span className="text-xl">🟢</span>
            </div>
            <div className="mt-3">
              {loading ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <p className="text-3xl font-bold text-teal-700">{stats.active}</p>
              )}
              <p className="text-xs text-teal-600/80 mt-0.5">Visible to buyers</p>
            </div>
          </div>

          {/* Sold or Rented */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Sold / Rented</span>
              <span className="text-xl">🤝</span>
            </div>
            <div className="mt-3">
              {loading ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <p className="text-3xl font-bold text-navy-900">{stats.soldOrRented}</p>
              )}
              <p className="text-xs text-slate-400 mt-0.5">Closed deals</p>
            </div>
          </div>

          {/* Inactive */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Inactive</span>
              <span className="text-xl">⏸️</span>
            </div>
            <div className="mt-3">
              {loading ? (
                <Skeleton className="h-9 w-16" />
              ) : (
                <p className="text-3xl font-bold text-slate-600">{stats.inactive}</p>
              )}
              <p className="text-xs text-slate-400 mt-0.5">Hidden from public</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Row: Recent Listings (2/3) + Account Info & Quick Actions (1/3) */}
      <div className="grid grid-cols-1 lg:grid-cols-[1.8fr_1fr] gap-8 items-start">
        {/* 3. Recent Listings Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-navy-900">Your Recent Advertisements</h2>
            {listings.length > 0 && (
              <Link to="/my-listings" className="text-xs font-bold text-teal-600 hover:text-teal-700">
                View all ({listings.length}) →
              </Link>
            )}
          </div>

          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-danger-600/20 bg-danger-50 p-6 text-center text-danger-700 text-sm">
              <p>{error}</p>
            </div>
          ) : recentListings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
              <span className="text-4xl">📢</span>
              <h3 className="mt-3 text-base font-bold text-navy-900">No advertisements posted yet</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm mx-auto">
                Got a flat for rent, used vehicle, homemade snack, or service to offer in Rajkot?
              </p>
              <div className="mt-5">
                <Link
                  to="/post"
                  className="inline-flex rounded-xl bg-teal-500 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-600 transition shadow-sm"
                >
                  Post your first ad
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {recentListings.map((item) => {
                const itemId = item.id ?? item._id;
                const photo = Array.isArray(item.images) && item.images.length > 0
                  ? (typeof item.images[0] === 'string' ? item.images[0] : item.images[0]?.url)
                  : null;

                return (
                  <div
                    key={itemId}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-slate-300 transition"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="h-14 w-14 shrink-0 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 flex items-center justify-center">
                        {photo ? (
                          <img src={photo} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-xl opacity-40">📷</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={item.status} />
                          <span className="text-[11px] text-slate-400">
                            {item.locality || 'Rajkot'}
                          </span>
                        </div>
                        <Link
                          to={`/listings/${itemId}`}
                          className="block font-bold text-sm text-navy-900 truncate hover:text-teal-600 transition mt-0.5"
                        >
                          {item.title}
                        </Link>
                        <PriceDisplay price={item.price} priceType={item.priceType} className="text-xs" />
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Link
                        to={`/my-listings/${itemId}/edit`}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-100 transition"
                      >
                        Edit
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 4 & 5. Right Sidebar: Account Information & Quick Actions */}
        <div className="space-y-6">
          {/* Account Details Box */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-xs uppercase tracking-wider font-bold text-slate-400">
              Account Profile
            </h2>
            <div className="flex items-center gap-4">
              <Avatar user={user} size="h-14 w-14 text-lg" />
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-navy-900">{user?.name}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>
            </div>
            <dl className="grid gap-3.5 border-t border-slate-100 pt-4 text-xs">
              <div className="flex justify-between py-1">
                <dt className="text-slate-400">Mobile Phone</dt>
                <dd className="font-semibold text-navy-900">{user?.phone || 'Not provided'}</dd>
              </div>
              <div className="flex justify-between py-1">
                <dt className="text-slate-400">Account Type</dt>
                <dd className="font-semibold capitalize text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                  {user?.role || 'user'}
                </dd>
              </div>
              {user?.createdAt && (
                <div className="flex justify-between py-1">
                  <dt className="text-slate-400">Member Since</dt>
                  <dd className="font-semibold text-navy-900">{joined(user.createdAt)}</dd>
                </div>
              )}
            </dl>
          </section>

          {/* Quick Actions Shortcuts */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h2 className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-2">
              Quick Shortcuts
            </h2>

            <Link
              to="/post"
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-teal-500 hover:bg-teal-50/20 transition group"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">➕</span>
                <span className="text-xs font-bold text-navy-900 group-hover:text-teal-600">Post an Advertisement</span>
              </div>
              <span className="text-xs text-slate-400 group-hover:text-teal-600">→</span>
            </Link>

            <Link
              to="/my-listings"
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-teal-500 hover:bg-teal-50/20 transition group"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">📋</span>
                <span className="text-xs font-bold text-navy-900 group-hover:text-teal-600">Manage My Listings</span>
              </div>
              <span className="text-xs text-slate-400 group-hover:text-teal-600">→</span>
            </Link>

            <Link
              to="/browse"
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 hover:border-teal-500 hover:bg-teal-50/20 transition group"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">🔍</span>
                <span className="text-xs font-bold text-navy-900 group-hover:text-teal-600">Browse Rajkot Ads</span>
              </div>
              <span className="text-xs text-slate-400 group-hover:text-teal-600">→</span>
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
