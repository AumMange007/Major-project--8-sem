import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PriceDisplay from '../components/PriceDisplay.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import Alert from '../components/ui/Alert.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { deleteListing, getMyListings, updateListing } from '../services/listingApi.js';

export default function MyListingsPage() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');

  const fetchMyListings = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await getMyListings();
      setListings(res.listings || []);
    } catch (err) {
      console.error('Failed to load my listings', err);
      setError('Could not retrieve your listings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyListings();
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      setActionError('');
      await updateListing(id, { status: newStatus });
      setListings((prev) =>
        prev.map((item) => ((item.id ?? item._id) === id ? { ...item, status: newStatus } : item))
      );
    } catch (err) {
      console.error('Failed to update status', err);
      setActionError('Could not update status of the listing.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      setActionError('');
      await deleteListing(id);
      setListings((prev) => prev.filter((item) => (item.id ?? item._id) !== id));
    } catch (err) {
      console.error('Failed to delete listing', err);
      setActionError('Could not delete the listing.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-sans text-3xl font-bold text-navy-900">My Listings</h1>
          <p className="text-sm text-slate-500 mt-1">Manage, update, or remove your advertisements</p>
        </div>
        <Link
          to="/post"
          className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 transition shadow-sm text-center"
        >
          + Post New Ad
        </Link>
      </div>

      {actionError && <Alert tone="error">{actionError}</Alert>}

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-danger-600/20 bg-danger-50 p-6 text-center text-danger-700 shadow-sm">
          <p>{error}</p>
          <button
            onClick={fetchMyListings}
            className="mt-3 rounded-xl bg-danger-600 px-4 py-1.5 text-xs font-semibold text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : listings.length === 0 ? (
        <EmptyState
          icon="📦"
          title="You haven't posted any advertisements yet"
          description="Ready to rent a room, sell an item, or offer a service in Rajkot? It only takes a minute."
          action={
            <Link
              to="/post"
              className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-600 transition shadow-sm"
            >
              Post your first listing
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {listings.map((item) => {
            const itemId = item.id ?? item._id;
            const thumb = Array.isArray(item.images) && item.images.length > 0
              ? (typeof item.images[0] === 'string' ? item.images[0] : item.images[0]?.url)
              : null;

            return (
              <div
                key={itemId}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="h-16 w-16 shrink-0 rounded-xl bg-slate-100 overflow-hidden border border-slate-200 flex items-center justify-center">
                    {thumb ? (
                      <img src={thumb} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xl opacity-50">📷</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={item.status} />
                      <span className="text-xs text-slate-400">
                        {new Intl.DateTimeFormat('en-IN', { dateStyle: 'short' }).format(new Date(item.createdAt))}
                      </span>
                    </div>
                    <Link
                      to={`/listings/${itemId}`}
                      className="block font-bold text-navy-900 truncate hover:text-teal-600 transition mt-1"
                    >
                      {item.title}
                    </Link>
                    <p className="text-sm font-medium text-slate-700">
                      <PriceDisplay price={item.price} priceType={item.priceType} />
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                  <select
                    value={item.status}
                    onChange={(e) => handleStatusChange(itemId, e.target.value)}
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-navy-900 focus:outline-none focus:border-teal-500 shadow-xs"
                  >
                    <option value="active">Active</option>
                    <option value="sold">Mark as Sold</option>
                    <option value="rented">Mark as Rented</option>
                    <option value="inactive">Mark as Inactive</option>
                  </select>

                  <Link
                    to={`/my-listings/${itemId}/edit`}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-100 transition shadow-xs"
                  >
                    Edit
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(itemId)}
                    className="rounded-xl border border-danger-600/20 bg-danger-50 px-3.5 py-1.5 text-xs font-semibold text-danger-700 hover:bg-danger-100 transition shadow-xs cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
