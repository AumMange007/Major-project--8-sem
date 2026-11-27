import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Spinner from '../components/ui/Spinner.jsx';
import { fetchAdminListings, hideAdminListing, unhideAdminListing } from '../services/adminService.js';

const fmt = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' });
const CATEGORY_LABELS = {
  'property-rentals': 'Property & Rentals',
  'second-hand-products': 'Second-hand Products',
  'homemade-food': 'Homemade Food',
  'local-services': 'Local Services',
  vehicles: 'Vehicles',
  'jobs-gigs': 'Jobs & Gigs',
};

export default function AdminListingsPage() {
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionMsg, setActionMsg] = useState(null);

  const load = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminListings({ page, limit: 15 });
      setListings(data.listings);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.response?.data?.message ?? 'Failed to load listings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const toggleHide = async (listing) => {
    const id = listing.id ?? listing._id;
    const isHidden = listing.moderationHidden;
    const verb = isHidden ? 'unhide' : 'hide';
    if (!window.confirm(`Are you sure you want to ${verb} "${listing.title}"?`)) return;

    setActionMsg(null);
    try {
      if (isHidden) await unhideAdminListing(id);
      else await hideAdminListing(id);
      setActionMsg({ type: 'success', text: `Listing ${isHidden ? 'unhidden' : 'hidden'} successfully.` });
      load(pagination.page);
    } catch (err) {
      setActionMsg({ type: 'error', text: err.response?.data?.message ?? `Failed to ${verb} listing.` });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-5 py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sans text-3xl font-bold text-navy-900">Listings Management</h1>
          <p className="mt-1 text-sm text-slate-500">Review, hide or unhide marketplace listings.</p>
        </div>
        <Link to="/admin" className="text-sm text-teal-600 font-semibold hover:underline">← Back to Dashboard</Link>
      </div>

      {/* Feedback message */}
      {actionMsg && (
        <div className={`rounded-xl border p-3 text-sm font-medium ${actionMsg.type === 'success' ? 'border-teal-300 bg-teal-50 text-teal-800' : 'border-red-300 bg-red-50 text-red-700'}`}>
          {actionMsg.text}
        </div>
      )}

      {error && <p className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="flex items-center gap-2 text-slate-500 text-sm"><Spinner className="h-4 w-4 text-teal-500" /> Loading listings...</div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Title</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Category</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Seller</th>
                  <th className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Price</th>
                  <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                  <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Hidden</th>
                  <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Posted</th>
                  <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {listings.map((l) => {
                  const id = l.id ?? l._id;
                  return (
                    <tr key={id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-sm font-medium text-navy-900 max-w-[180px] truncate">{l.title}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{CATEGORY_LABELS[l.category] ?? l.category}</td>
                      <td className="px-4 py-3 text-sm text-slate-600">{l.seller?.name ?? '—'}</td>
                      <td className="px-4 py-3 text-sm text-slate-800 text-right font-medium">₹{l.price?.toLocaleString('en-IN')}</td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${l.status === 'active' ? 'bg-teal-100 text-teal-800' : 'bg-slate-100 text-slate-600'}`}>
                          {l.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {l.moderationHidden
                          ? <span className="inline-block rounded-full bg-red-100 text-red-700 px-2.5 py-0.5 text-xs font-semibold">Hidden</span>
                          : <span className="inline-block rounded-full bg-green-100 text-green-700 px-2.5 py-0.5 text-xs font-semibold">Visible</span>}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-500">{fmt.format(new Date(l.createdAt))}</td>
                      <td className="px-4 py-3 text-center space-x-2 whitespace-nowrap">
                        <Link to={`/listings/${id}`} className="inline-block rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-slate-200 transition">
                          View
                        </Link>
                        <button
                          onClick={() => toggleHide(l)}
                          className={`inline-block rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                            l.moderationHidden
                              ? 'bg-teal-100 text-teal-800 hover:bg-teal-200'
                              : 'bg-red-100 text-red-700 hover:bg-red-200'
                          }`}
                        >
                          {l.moderationHidden ? 'Unhide' : 'Hide'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!listings.length && (
                  <tr><td colSpan={8} className="px-4 py-8 text-center text-sm text-slate-500">No listings found.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-4">
            <button
              disabled={pagination.page <= 1}
              onClick={() => load(pagination.page - 1)}
              className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-200 disabled:opacity-40 transition cursor-pointer disabled:cursor-default"
            >
              ← Prev
            </button>
            <span className="text-sm text-slate-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => load(pagination.page + 1)}
              className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-slate-200 disabled:opacity-40 transition cursor-pointer disabled:cursor-default"
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
