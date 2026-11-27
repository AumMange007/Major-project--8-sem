import { useState } from "react";
import { Link } from "react-router-dom";
import {
  MapPin,
  Camera,
  ArrowUpRight,
  House,
  Armchair,
  UtensilsCrossed,
  Wrench,
  CarFront,
  BriefcaseBusiness,
  ImageOff,
} from "lucide-react";
import { CATEGORY_MAP } from "../app/categories.js";
import PriceDisplay from "./PriceDisplay.jsx";

const categoryIcons = {
  "property-rentals": House,
  "second-hand-products": Armchair,
  "homemade-food": UtensilsCrossed,
  "local-services": Wrench,
  vehicles: CarFront,
  "jobs-gigs": BriefcaseBusiness,
};

function firstImage(listing) {
  if (Array.isArray(listing.images) && listing.images.length > 0) {
    const img = listing.images[0];
    return typeof img === "string" ? img : img?.url || null;
  }
  return null;
}

export default function ListingCard({ listing }) {
  const image = firstImage(listing);
  const category = CATEGORY_MAP[listing.category];
  const CategoryIcon = categoryIcons[listing.category] || ImageOff;

  const [failedImage, setFailedImage] = useState(null);
  const imgError = failedImage === image;

  const imageCount = Array.isArray(listing.images) ? listing.images.length : 0;

  const locality = [listing.locality, listing.city || "Rajkot"]
    .filter(Boolean)
    .join(", ");

  return (
    <Link
      to={`/listings/${listing.id ?? listing._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
    >
      {/* Listing image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        {image && !imgError ? (
          <img
            src={image}
            alt={listing.title || "Marketplace listing"}
            loading="lazy"
            onError={() => setFailedImage(image)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-slate-50 via-teal-50 to-slate-100">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border border-teal-100 bg-white/80 shadow-sm">
              <CategoryIcon
                size={38}
                strokeWidth={1.5}
                className="text-teal-600"
              />
            </div>
            <span className="text-xs font-medium text-slate-500">
              Photo not available
            </span>
          </div>
        )}

        {/* Category badge */}
        {category && (
          <div className="absolute left-3 top-3 flex max-w-[85%] items-center gap-1.5 rounded-full border border-white/80 bg-white/95 px-3 py-1.5 text-[11px] font-bold text-navy-900 shadow-sm backdrop-blur-md">
            <CategoryIcon size={13} className="shrink-0 text-teal-600" />
            <span className="truncate">{category.label}</span>
          </div>
        )}

        {/* Image count */}
        {imageCount > 1 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg bg-navy-950/80 px-2.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
            <Camera size={13} />
            {imageCount}
          </div>
        )}

        {/* Decorative hover arrow */}
        <div className="absolute right-3 top-3 flex h-9 w-9 translate-y-1 items-center justify-center rounded-full bg-white text-navy-900 opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight size={18} />
        </div>
      </div>

      {/* Listing details */}
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-slate-500">
          <MapPin size={14} className="shrink-0 text-teal-600" />
          <span className="truncate">{locality}</span>
        </div>

        <h3 className="line-clamp-2 min-h-12 text-base font-bold leading-6 text-navy-900 transition-colors group-hover:text-teal-600">
          {listing.title}
        </h3>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
          <div className="min-w-0">
            <PriceDisplay price={listing.price} priceType={listing.priceType} />
          </div>

          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-600 transition-all duration-300 group-hover:bg-teal-500 group-hover:text-white">
            <ArrowUpRight size={18} />
          </div>
        </div>
      </div>
    </Link>
  );
}
