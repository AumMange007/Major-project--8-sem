import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Layers,
  CheckCircle2,
  EyeOff,
  ShieldCheck,
  ArrowUpRight,
  ArrowRight,
  LayoutDashboard,
  Store,
  CalendarDays,
  Activity,
  RefreshCw,
  Package,
  AlertCircle,
} from "lucide-react";

import Spinner from "../components/ui/Spinner.jsx";
import { useAuth } from "../context/AuthContext.js";
import { fetchAdminStats } from "../services/adminService.js";
import { CATEGORY_MAP } from "../app/categories.js";

const fmt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
});

function formatDate(value) {
  const date = new Date(value);
  return value && !Number.isNaN(date.getTime()) ? fmt.format(date) : "—";
}

function StatCard({ label, value, icon: Icon, color, description }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-violet-50 text-violet-600",
    teal: "bg-teal-50 text-teal-600",
    amber: "bg-amber-50 text-amber-600",
  };

  return (
    <div
      className="group rounded-2xl border border-slate-200
      bg-white p-6 shadow-sm transition-all duration-300
      hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">{label}</p>

        <div
          className={`flex h-12 w-12 items-center
          justify-center rounded-2xl ${colors[color]}`}
        >
          <Icon size={23} strokeWidth={1.8} />
        </div>
      </div>

      <p
        className="mt-3 text-4xl font-extrabold
        tracking-tight text-navy-900"
      >
        {value ?? "—"}
      </p>

      <p className="mt-3 text-xs text-slate-400">{description}</p>
    </div>
  );
}

function ListingChart({ stats }) {
  const total = Number(stats.totalListings) || 0;
  const active = Number(stats.activeListings) || 0;
  const inactive = Number(stats.inactiveListings) || 0;

  const percentage = total
    ? Math.min(100, Math.max(0, (active / total) * 100))
    : 0;

  const circumference = 2 * Math.PI * 72;

  return (
    <section
      className="rounded-2xl border border-slate-200
      bg-white p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-navy-900">
            Listing Distribution
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Current marketplace listing status
          </p>
        </div>

        <Activity size={21} className="text-teal-600" />
      </div>

      <div className="relative mx-auto my-6 h-52 w-52">
        <svg viewBox="0 0 180 180" className="h-full w-full">
          <circle
            cx="90"
            cy="90"
            r="72"
            fill="none"
            stroke={total ? "#fbbf24" : "#e2e8f0"}
            strokeWidth="16"
          />

          {active > 0 && (
            <circle
              cx="90"
              cy="90"
              r="72"
              fill="none"
              stroke="#0d9488"
              strokeWidth="16"
              strokeDasharray={`${(circumference * percentage) / 100} ${circumference}`}
              transform="rotate(-90 90 90)"
              className="transition-all duration-700"
            />
          )}
        </svg>

        <div
          className="absolute inset-0 flex flex-col
          items-center justify-center"
        >
          <span className="text-4xl font-extrabold text-navy-900">{total}</span>
          <span className="mt-1 text-xs text-slate-500">Total Listings</span>
        </div>
      </div>

      <div className="space-y-3">
        <div
          className="flex items-center justify-between
          rounded-xl bg-slate-50 px-4 py-3"
        >
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-teal-600" />
            Active listings
          </div>
          <span className="font-bold text-navy-900">{active}</span>
        </div>

        <div
          className="flex items-center justify-between
          rounded-xl bg-slate-50 px-4 py-3"
        >
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Inactive / Hidden
          </div>
          <span className="font-bold text-navy-900">{inactive}</span>
        </div>
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-slate-500">Active listing rate</span>
          <span className="font-bold text-teal-600">
            {percentage.toFixed(1)}%
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-teal-500 transition-all duration-700"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </section>
  );
}

const quickActions = [
  {
    title: "Manage Listings",
    description: "Review, hide and restore advertisements",
    icon: Layers,
    path: "/admin/listings",
    color: "bg-violet-50 text-violet-600",
  },
  {
    title: "Manage Users",
    description: "Manage user accounts and access",
    icon: Users,
    path: "/admin/users",
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "View Marketplace",
    description: "Explore publicly available listings",
    icon: Store,
    path: "/browse",
    color: "bg-teal-50 text-teal-600",
  },
];

function QuickActions() {
  return (
    <section
      className="rounded-2xl border border-slate-200
      bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-bold text-navy-900">Quick Actions</h2>

      <p className="mt-1 text-xs text-slate-500">
        Marketplace administration tools
      </p>

      <div className="mt-6 space-y-4">
        {quickActions.map(({ title, description, icon: Icon, path, color }) => (
          <Link
            key={path}
            to={path}
            className="group flex items-center gap-4 rounded-2xl
              border border-slate-200 p-4 transition-all
              hover:border-teal-300 hover:bg-teal-50/30"
          >
            <div
              className={`flex h-12 w-12 shrink-0
              items-center justify-center rounded-xl ${color}`}
            >
              <Icon size={22} />
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-navy-900">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {description}
              </p>
            </div>

            <ArrowRight
              size={18}
              className="shrink-0 text-slate-400 transition-all
                group-hover:translate-x-1 group-hover:text-teal-600"
            />
          </Link>
        ))}
      </div>

      <div
        className="mt-6 flex items-start gap-3 rounded-xl
        border border-teal-100 bg-teal-50 p-4"
      >
        <ShieldCheck size={22} className="shrink-0 text-teal-600" />

        <div>
          <p className="text-sm font-bold text-teal-800">
            Administrator Access
          </p>
          <p className="mt-1 text-xs leading-relaxed text-teal-700">
            Manage marketplace content and user permissions responsibly.
          </p>
        </div>
      </div>
    </section>
  );
}

function SectionHeader({ title, description, to, icon: Icon }) {
  return (
    <div
      className="flex items-center justify-between gap-3
      border-b border-slate-100 p-6"
    >
      <div className="flex items-center gap-3">
        <div
          className="hidden h-11 w-11 items-center
          justify-center rounded-xl bg-teal-50
          text-teal-600 sm:flex"
        >
          <Icon size={21} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-navy-900">{title}</h2>
          <p className="mt-1 text-xs text-slate-500">{description}</p>
        </div>
      </div>

      <Link
        to={to}
        className="flex shrink-0 items-center gap-1.5 rounded-lg
          border border-slate-200 px-3 py-2 text-xs font-semibold
          text-teal-700 transition hover:border-teal-300
          hover:bg-teal-50"
      >
        View all
        <ArrowUpRight size={15} />
      </Link>
    </div>
  );
}

const thClass = `px-5 py-3.5 text-left text-xs font-bold
  uppercase tracking-wider text-slate-500`;

const tdClass = "px-5 py-4 text-sm text-slate-600";

function RecentListings({ listings = [] }) {
  return (
    <section
      className="overflow-hidden rounded-2xl
      border border-slate-200 bg-white shadow-sm"
    >
      <SectionHeader
        title="Recent Listings"
        description="Latest advertisements on ServeEase"
        to="/admin/listings"
        icon={Package}
      />

      {listings.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead className="bg-slate-50">
              <tr>
                {["Listing", "Category", "Seller", "Status", "Posted"].map(
                  (label) => (
                    <th key={label} className={thClass}>
                      {label}
                    </th>
                  ),
                )}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {listings.map((l) => {
                const hidden = Boolean(l.moderationHidden);
                const active = l.status === "active" && !hidden;

                return (
                  <tr
                    key={l.id ?? l._id}
                    className="transition-colors hover:bg-slate-50/80"
                  >
                    <td className={tdClass}>
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-10 w-10 shrink-0
                          items-center justify-center rounded-xl
                          bg-slate-100 text-slate-500"
                        >
                          <Package size={18} />
                        </div>

                        <span
                          className="max-w-[230px] truncate
                          font-semibold text-navy-900"
                          title={l.title}
                        >
                          {l.title}
                        </span>
                      </div>
                    </td>

                    <td className={tdClass}>
                      <span
                        className="rounded-lg bg-slate-100
                        px-2.5 py-1.5 text-xs font-medium"
                      >
                        {CATEGORY_MAP[l.category]?.label || l.category}
                      </span>
                    </td>

                    <td className={tdClass}>{l.seller?.name || "—"}</td>

                    <td className={tdClass}>
                      <span
                        className={`inline-flex items-center gap-1.5
                        rounded-full px-3 py-1 text-xs font-semibold ${
                          active
                            ? "bg-teal-50 text-teal-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            active ? "bg-teal-500" : "bg-amber-500"
                          }`}
                        />

                        {hidden ? "Hidden" : l.status}
                      </span>
                    </td>

                    <td className={`${tdClass} whitespace-nowrap`}>
                      {formatDate(l.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="p-10 text-center text-sm text-slate-500">
          No listings yet.
        </p>
      )}
    </section>
  );
}

function RecentUsers({ users = [] }) {
  return (
    <section
      className="overflow-hidden rounded-2xl
      border border-slate-200 bg-white shadow-sm"
    >
      <SectionHeader
        title="Recent Users"
        description="Recently registered marketplace members"
        to="/admin/users"
        icon={Users}
      />

      {users.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px]">
            <thead className="bg-slate-50">
              <tr>
                {["User", "Email Address", "Role", "Joined"].map((label) => (
                  <th key={label} className={thClass}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr
                  key={u.id ?? u._id}
                  className="transition-colors hover:bg-slate-50/80"
                >
                  <td className={tdClass}>
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0
                        items-center justify-center rounded-full
                        text-sm font-bold ${
                          u.role === "admin"
                            ? "bg-navy-900 text-white"
                            : "bg-teal-100 text-teal-700"
                        }`}
                      >
                        {(u.name || "U").charAt(0).toUpperCase()}
                      </div>

                      <span className="font-semibold text-navy-900">
                        {u.name}
                      </span>
                    </div>
                  </td>

                  <td className={tdClass}>{u.email}</td>

                  <td className={tdClass}>
                    <span
                      className={`inline-flex items-center gap-1.5
                      rounded-full px-3 py-1 text-xs font-semibold ${
                        u.role === "admin"
                          ? "bg-violet-50 text-violet-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {u.role === "admin" && <ShieldCheck size={13} />}
                      {u.role === "admin" ? "Administrator" : "User"}
                    </span>
                  </td>

                  <td className={`${tdClass} whitespace-nowrap`}>
                    {formatDate(u.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="p-10 text-center text-sm text-slate-500">No users yet.</p>
      )}
    </section>
  );
}

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadStats() {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchAdminStats();
      setStats(data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load admin statistics",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <div
        className="mx-auto max-w-7xl space-y-7
        px-4 py-8 sm:px-6 lg:px-8"
      >
        {/* Premium dashboard header */}
        <header
          className="relative overflow-hidden rounded-3xl
          bg-navy-900 p-7 text-white sm:p-9"
        >
          <div
            className="pointer-events-none absolute
            -right-20 -top-40 h-96 w-96 rounded-full
            bg-teal-500/20 blur-[90px]"
          />

          <div
            className="relative flex flex-col gap-6
            lg:flex-row lg:items-center lg:justify-between"
          >
            <div>
              <div
                className="mb-4 inline-flex items-center gap-2
                rounded-full border border-teal-400/20
                bg-teal-400/10 px-3 py-1.5 text-xs
                font-semibold text-teal-300"
              >
                <ShieldCheck size={15} />
                ServeEase Administration
              </div>

              <h1
                className="text-3xl font-extrabold
                tracking-tight sm:text-4xl"
              >
                Marketplace Overview
              </h1>

              <p className="mt-3 text-sm text-slate-300">
                Welcome back, {user?.name || "Admin"}. Monitor and manage your
                marketplace.
              </p>

              <div
                className="mt-5 flex items-center gap-2
                text-xs text-slate-400"
              >
                <CalendarDays size={15} />
                {formatDate(new Date())}
              </div>
            </div>

            <button
              type="button"
              onClick={loadStats}
              disabled={loading}
              className="inline-flex items-center justify-center
                gap-2 self-start rounded-xl border border-white/20
                bg-white/10 px-5 py-3 text-sm font-semibold
                transition hover:bg-white/20 disabled:opacity-50
                lg:self-auto"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
              Refresh Statistics
            </button>
          </div>
        </header>

        {error ? (
          <div
            className="flex items-center gap-3 rounded-xl
            border border-red-200 bg-red-50 p-5 text-red-700"
          >
            <AlertCircle size={20} />
            <p className="text-sm">{error}</p>
          </div>
        ) : !stats ? (
          <div
            className="flex items-center justify-center gap-3
            rounded-2xl border border-slate-200 bg-white p-16
            text-sm text-slate-500"
            role="status"
          >
            <Spinner className="h-5 w-5 text-teal-500" />
            Loading marketplace statistics...
          </div>
        ) : (
          <>
            <div className="flex items-center gap-2">
              <LayoutDashboard size={19} className="text-teal-600" />
              <h2 className="text-lg font-bold text-navy-900">
                Platform Statistics
              </h2>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard
                label="Total Users"
                value={stats.totalUsers}
                icon={Users}
                color="blue"
                description="Registered marketplace accounts"
              />

              <StatCard
                label="Total Listings"
                value={stats.totalListings}
                icon={Layers}
                color="purple"
                description="Advertisements across all categories"
              />

              <StatCard
                label="Active Listings"
                value={stats.activeListings}
                icon={CheckCircle2}
                color="teal"
                description="Currently available advertisements"
              />

              <StatCard
                label="Inactive / Hidden"
                value={stats.inactiveListings}
                icon={EyeOff}
                color="amber"
                description="Listings not publicly available"
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <ListingChart stats={stats} />
              <QuickActions />
            </div>

            <RecentListings listings={stats.recentListings || []} />

            <RecentUsers users={stats.recentUsers || []} />

            <div
              className="flex items-center justify-center
              gap-2 py-3 text-xs text-slate-400"
            >
              <ShieldCheck size={15} />
              ServeEase Administration Console
            </div>
          </>
        )}
      </div>
    </div>
  );
}
