import { Link } from "react-router-dom";
import {
  MapPin,
  ArrowUpRight,
  ArrowRight,
  LayoutGrid,
  PlusCircle,
  LayoutDashboard,
  Home,
  Tag,
  Utensils,
  Wrench,
  Car,
  Briefcase,
  Heart,
  ShieldCheck,
  Users,
  Store,
} from "lucide-react";
import { CATEGORIES } from "../app/categories.js";
import Logo from "./Logo.jsx";

const categoryIcons = [Home, Tag, Utensils, Wrench, Car, Briefcase];

const platformLinks = [
  {
    label: "Browse Listings",
    path: "/browse",
    icon: LayoutGrid,
  },
  {
    label: "Post an Advertisement",
    path: "/post",
    icon: PlusCircle,
  },
  {
    label: "My Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
];

function FooterLink({ to, icon: Icon, children }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 text-sm
        text-slate-400 transition-all duration-300
        hover:translate-x-1 hover:text-teal-400"
    >
      {Icon && (
        <Icon
          size={17}
          strokeWidth={1.7}
          className="shrink-0 transition-colors
            group-hover:text-teal-400"
        />
      )}
      <span>{children}</span>
      <ArrowUpRight
        size={13}
        className="opacity-0 transition-opacity
          group-hover:opacity-100"
      />
    </Link>
  );
}

export default function Footer() {
  return (
    <footer
      className="relative mt-20 overflow-hidden
      border-t border-slate-800 bg-[#0b1220] text-white"
    >
      {/* Decorative background */}
      <div
        className="pointer-events-none absolute
        -right-32 -top-40 h-96 w-96 rounded-full
        bg-teal-500/10 blur-[120px]"
      />

      <div
        className="pointer-events-none absolute
        -bottom-48 -left-32 h-96 w-96 rounded-full
        bg-cyan-500/5 blur-[120px]"
      />

      <div
        className="absolute inset-x-0 top-0 h-px
        bg-gradient-to-r from-transparent
        via-teal-500/60 to-transparent"
      />

      <div
        className="relative mx-auto max-w-7xl
        px-6 lg:px-8"
      >
        {/* Call to action */}
        <div
          className="flex flex-col gap-6 border-b
          border-slate-800 py-9 sm:flex-row
          sm:items-center sm:justify-between"
        >
          <div>
            <p
              className="mb-2 text-xs font-semibold
              uppercase tracking-[0.2em] text-teal-400"
            >
              Your neighbourhood. Your marketplace.
            </p>

            <h2
              className="text-2xl font-bold
              tracking-tight sm:text-3xl"
            >
              Discover more, right here in Rajkot.
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Connect with local people and discover opportunities closer to
              home.
            </p>
          </div>

          <Link
            to="/browse"
            className="group inline-flex shrink-0
              items-center justify-center gap-3 rounded-xl
              bg-teal-500 px-6 py-3.5 text-sm font-bold
              text-slate-950 transition-all duration-300
              hover:-translate-y-0.5 hover:bg-teal-400
              hover:shadow-lg hover:shadow-teal-500/20"
          >
            Explore Marketplace
            <ArrowRight
              size={18}
              className="transition-transform
                group-hover:translate-x-1"
            />
          </Link>
        </div>

        {/* Main footer */}
        <div
          className="grid grid-cols-1 gap-10 py-12
          sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]"
        >
          {/* Brand */}
          <div className="space-y-5">
            <Logo light />

            <p
              className="max-w-xs text-sm
              leading-7 text-slate-400"
            >
              Rajkot's hyperlocal marketplace for buying, selling, renting and
              discovering local services. Bringing our community closer, one
              connection at a time.
            </p>

            <div
              className="inline-flex items-center
              gap-2 rounded-lg border border-teal-500/15
              bg-teal-500/5 px-3 py-2 text-xs
              font-medium text-teal-400"
            >
              <MapPin size={15} />
              Rajkot, Gujarat, India
            </div>

            <p
              lang="gu"
              className="text-sm
              font-semibold text-teal-400"
            >
              રાજકોટ માટે, રાજકોટ તરફથી
            </p>
          </div>

          {/* Categories */}
          <div>
            <h4
              className="mb-6 text-sm font-bold
              tracking-wide text-white"
            >
              Categories
            </h4>

            <ul className="space-y-4">
              {CATEGORIES.map((category, index) => (
                <li key={category.slug}>
                  <FooterLink
                    to={`/browse?category=${category.slug}`}
                    icon={categoryIcons[index] || Tag}
                  >
                    {category.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform */}
          <div>
            <h4
              className="mb-6 text-sm font-bold
              tracking-wide text-white"
            >
              Explore ServeEase
            </h4>

            <ul className="space-y-4">
              {platformLinks.map((item) => (
                <li key={item.path}>
                  <FooterLink to={item.path} icon={item.icon}>
                    {item.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Community */}
          <div>
            <h4
              className="mb-6 text-sm font-bold
              tracking-wide text-white"
            >
              Our Community
            </h4>

            <div className="space-y-5">
              {[
                {
                  icon: Store,
                  title: "Support Local",
                  description: "Discover local businesses.",
                },
                {
                  icon: Users,
                  title: "Stay Connected",
                  description: "Bring neighbours together.",
                },
                {
                  icon: ShieldCheck,
                  title: "Trade Responsibly",
                  description: "Make informed local deals.",
                },
              ].map(({ icon: Icon, title, description }) => (
                <div key={title} className="flex items-start gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0
                    items-center justify-center rounded-lg
                    border border-teal-500/10
                    bg-teal-500/10 text-teal-400"
                  >
                    <Icon size={17} strokeWidth={1.8} />
                  </div>

                  <div>
                    <p
                      className="text-sm font-medium
                      text-slate-200"
                    >
                      {title}
                    </p>
                    <p
                      className="mt-1 text-xs
                      leading-relaxed text-slate-500"
                    >
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="flex flex-col items-center
          justify-between gap-4 border-t border-slate-800
          py-6 text-xs text-slate-500 sm:flex-row"
        >
          <p>© {new Date().getFullYear()} ServeEase. All rights reserved.</p>

          <div className="flex items-center gap-2">
            <Heart size={15} className="text-teal-400" />
            <span>
              Built for the people of{" "}
              <span className="font-semibold text-teal-400">Rajkot.</span>
            </span>
          </div>

          <span className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full
              bg-teal-400"
            />
            Locally focused. Community driven.
          </span>
        </div>
      </div>
    </footer>
  );
}
