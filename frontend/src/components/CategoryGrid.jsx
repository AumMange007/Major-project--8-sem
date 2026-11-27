import { Link } from "react-router-dom";
import {
  House,
  Armchair,
  UtensilsCrossed,
  Wrench,
  CarFront,
  BriefcaseBusiness,
  ArrowUpRight,
} from "lucide-react";
import { CATEGORIES } from "../app/categories.js";

const categoryStyles = {
  "property-rentals": {
    icon: House,
    background: "bg-blue-50",
    color: "text-blue-600",
    hover: "group-hover:bg-blue-100",
  },
  "second-hand-products": {
    icon: Armchair,
    background: "bg-violet-50",
    color: "text-violet-600",
    hover: "group-hover:bg-violet-100",
  },
  "homemade-food": {
    icon: UtensilsCrossed,
    background: "bg-orange-50",
    color: "text-orange-600",
    hover: "group-hover:bg-orange-100",
  },
  "local-services": {
    icon: Wrench,
    background: "bg-teal-50",
    color: "text-teal-600",
    hover: "group-hover:bg-teal-100",
  },
  vehicles: {
    icon: CarFront,
    background: "bg-emerald-50",
    color: "text-emerald-600",
    hover: "group-hover:bg-emerald-100",
  },
  "jobs-gigs": {
    icon: BriefcaseBusiness,
    background: "bg-amber-50",
    color: "text-amber-600",
    hover: "group-hover:bg-amber-100",
  },
};

export default function CategoryGrid() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
      {CATEGORIES.map((category) => {
        const style = categoryStyles[category.slug];
        const Icon = style.icon;

        return (
          <Link
            key={category.slug}
            to={`/browse?category=${category.slug}`}
            className="group relative flex min-h-48 flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl border border-slate-200 bg-white px-4 py-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-teal-200 hover:shadow-xl"
          >
            <ArrowUpRight
              size={17}
              className="absolute right-4 top-4 text-slate-300 opacity-0 transition-all duration-300 group-hover:opacity-100"
            />

            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-110 ${style.background} ${style.color} ${style.hover}`}
            >
              <Icon size={30} strokeWidth={1.8} />
            </div>

            <div className="space-y-1">
              <h3 className="text-sm font-bold leading-snug text-navy-900 transition-colors group-hover:text-teal-600">
                {category.label}
              </h3>

              <p className="text-xs leading-relaxed text-slate-500">
                {category.examples}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
