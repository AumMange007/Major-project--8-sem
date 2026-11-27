import { useState } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  House,
  Compass,
  LayoutGrid,
  List,
  Plus,
  Menu,
  X,
  ChevronDown,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  Search,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.js";
import Avatar from "./Avatar.jsx";
import Logo from "./Logo.jsx";
import { CATEGORIES } from "../app/categories.js";

const linkStyle = ({ isActive }) =>
  `flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-200 ${
    isActive
      ? "bg-teal-500/15 text-teal-300"
      : "text-slate-300 hover:bg-white/10 hover:text-white"
  }`;

export default function Navbar() {
  const { user, status, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);

  const isAdmin = user?.role === "admin";

  const handleLogout = async () => {
    await logout();
    setAccountOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  const closeMenus = () => {
    setMenuOpen(false);
    setAccountOpen(false);
    setCategoriesOpen(false);
  };

  const postLink = user ? "/post" : "/login";

  const mainLinks = [
    { to: "/", label: "Home", icon: House, end: true },
    { to: "/browse", label: "Explore", icon: Compass },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-navy-800 bg-navy-900 text-white shadow-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-5 py-3.5">
        <Logo light />

        {/* Desktop navigation */}
        <nav
          className="hidden lg:flex items-center gap-1"
          aria-label="Main navigation"
        >
          {mainLinks.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={linkStyle}>
              <Icon size={17} />
              {label}
            </NavLink>
          ))}

          <div className="relative">
            <button
              type="button"
              onClick={() => setCategoriesOpen(!categoriesOpen)}
              aria-expanded={categoriesOpen}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
            >
              <LayoutGrid size={17} />
              Categories
              <ChevronDown size={14} />
            </button>

            {categoriesOpen && (
              <div className="absolute left-0 top-full mt-3 w-64 rounded-2xl border border-slate-200 bg-white p-2 text-navy-900 shadow-2xl">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={`/browse?category=${cat.slug}`}
                    onClick={closeMenus}
                    className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-teal-50 hover:text-teal-700"
                  >
                    <span>{cat.icon}</span>
                    {cat.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {user && (
            <NavLink to="/my-listings" className={linkStyle}>
              <List size={17} />
              My Listings
            </NavLink>
          )}

          {isAdmin && (
            <NavLink to="/admin" className={linkStyle}>
              <ShieldCheck size={17} />
              Admin
            </NavLink>
          )}
        </nav>

        {/* Desktop account actions */}
        <div className="hidden lg:flex items-center gap-3">
          <Link
            to="/browse"
            aria-label="Search marketplace"
            className="rounded-xl p-2.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <Search size={20} />
          </Link>

          {status === "loading" ? null : user ? (
            <>
              <Link
                to="/post"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-teal-600"
              >
                <Plus size={18} />
                Post an Ad
              </Link>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen(!accountOpen)}
                  aria-expanded={accountOpen}
                  aria-label="Account menu"
                  className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/10"
                >
                  <Avatar user={user} />
                  <span className="max-w-24 truncate text-sm font-medium">
                    {user.name?.split(" ")[0]}
                  </span>
                  <ChevronDown size={15} />
                </button>

                {accountOpen && (
                  <div className="absolute right-0 top-full mt-3 w-56 rounded-2xl border border-slate-200 bg-white p-2 text-navy-900 shadow-2xl">
                    <div className="border-b border-slate-100 px-3 py-3">
                      <p className="truncate text-sm font-bold">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50"
                    >
                      <LayoutDashboard size={17} />
                      Dashboard
                    </Link>

                    <Link
                      to="/my-listings"
                      onClick={closeMenus}
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50"
                    >
                      <List size={17} />
                      My Listings
                    </Link>

                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={closeMenus}
                        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm hover:bg-slate-50"
                      >
                        <ShieldCheck size={17} />
                        Admin Dashboard
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-danger-600 hover:bg-danger-50"
                    >
                      <LogOut size={17} />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-bold text-white hover:bg-teal-600"
              >
                Create account
              </Link>
              <Link
                to={postLink}
                state={{ from: { pathname: "/post" } }}
                className="inline-flex items-center gap-1 rounded-xl border border-teal-400 px-3 py-2.5 text-sm font-semibold text-teal-300 hover:bg-white/10"
              >
                <Plus size={17} />
                Post Ad
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          className="rounded-xl p-2.5 text-white hover:bg-white/10 lg:hidden"
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-navy-800 bg-navy-900 px-5 py-4 lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {mainLinks.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={closeMenus}
                className={linkStyle}
              >
                <Icon size={18} />
                {label}
              </NavLink>
            ))}

            <button
              type="button"
              onClick={() => setCategoriesOpen(!categoriesOpen)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-slate-300 hover:bg-white/10"
            >
              <LayoutGrid size={18} />
              Categories
              <ChevronDown size={15} />
            </button>

            {categoriesOpen &&
              CATEGORIES.map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/browse?category=${cat.slug}`}
                  onClick={closeMenus}
                  className="rounded-lg px-8 py-2 text-sm text-slate-300 hover:bg-white/10"
                >
                  {cat.icon} {cat.label}
                </Link>
              ))}

            {user ? (
              <>
                <NavLink
                  to="/my-listings"
                  onClick={closeMenus}
                  className={linkStyle}
                >
                  <List size={18} /> My Listings
                </NavLink>
                <NavLink
                  to="/dashboard"
                  onClick={closeMenus}
                  className={linkStyle}
                >
                  <LayoutDashboard size={18} /> Dashboard
                </NavLink>
                {isAdmin && (
                  <NavLink
                    to="/admin"
                    onClick={closeMenus}
                    className={linkStyle}
                  >
                    <ShieldCheck size={18} /> Admin
                  </NavLink>
                )}
                <Link
                  to="/post"
                  onClick={closeMenus}
                  className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-3 text-sm font-bold"
                >
                  <Plus size={18} /> Post an Ad
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-300"
                >
                  <LogOut size={18} /> Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" onClick={closeMenus} className={linkStyle}>
                  Log in
                </NavLink>
                <NavLink
                  to="/register"
                  onClick={closeMenus}
                  className={linkStyle}
                >
                  Create account
                </NavLink>
                <Link
                  to="/login"
                  state={{ from: { pathname: "/post" } }}
                  onClick={closeMenus}
                  className="mt-2 rounded-xl bg-teal-500 px-4 py-3 text-center text-sm font-bold"
                >
                  + Post an Ad
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
