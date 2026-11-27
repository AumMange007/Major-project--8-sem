import { useState } from "react";
import { UtensilsCrossed, ChevronDown, ChevronUp } from "lucide-react";

const ATTRIBUTE_LABELS = {
  // Property & Rentals
  propertyType: "Property Type",
  bhk: "BHK Configuration",
  bedrooms: "Bedrooms",
  bathrooms: "Bathrooms",
  furnishing: "Furnishing Status",
  listingPurpose: "Purpose (Rent/Sale)",
  securityDeposit: "Security Deposit",
  availableFrom: "Available From",

  // Second-hand Products
  productType: "Product Type",
  brand: "Brand / Manufacturer",
  condition: "Condition",
  productAge: "Product Age",
  originalPrice: "Original Price",
  warrantyAvailable: "Under Warranty",

  // Homemade Food
  cuisineType: "Cuisine Type",
  foodType: "Diet / Food Type",
  mealType: "Meal Type",
  pricePerMeal: "Price Per Meal",
  deliveryAvailable: "Home Delivery",
  preparationType: "Preparation Kitchen",
  menuDescription: "Sample Menu",

  // Vehicles
  make: "Make",
  model: "Model",
  manufacturingYear: "Year of Manufacture",
  kilometresDriven: "Kilometres Driven",
  fuelType: "Fuel Type",
  transmission: "Transmission",
  ownersCount: "Previous Owners",

  // Local Services
  serviceType: "Service Specialization",
  experienceYears: "Experience",
  pricingMethod: "Pricing Method",
  availability: "Working Hours",
  serviceCoverageArea: "Coverage Area",

  // Jobs & Gigs
  jobTitle: "Job Title",
  employmentType: "Employment Type",
  salaryMin: "Minimum Salary",
  salaryMax: "Maximum Salary",
  experienceRequired: "Experience Required",
  qualification: "Qualification",
  workplaceType: "Workplace Type",
};

function formatAttributeValue(key, value) {
  if (value === null || value === undefined || value === "") return null;

  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }

  if (
    key === "securityDeposit" ||
    key === "originalPrice" ||
    key === "pricePerMeal"
  ) {
    return `₹${Number(value).toLocaleString("en-IN")}`;
  }

  if (key === "salaryMin" || key === "salaryMax") {
    return `₹${Number(value).toLocaleString("en-IN")} / month`;
  }

  if (key === "kilometresDriven") {
    return `${Number(value).toLocaleString("en-IN")} km`;
  }

  if (key === "experienceYears") {
    return `${value} ${Number(value) === 1 ? "year" : "years"}`;
  }

  if (key === "ownersCount") {
    return Number(value) === 1 ? "1st Owner" : `${value} Owners`;
  }

  return String(value);
}

/**
 * Clean visual section rendering category-specific attributes.
 * Automatically skips empty / blank fields.
 */

export default function CategoryAttributesDisplay({ attributes = {} }) {
  const [menuExpanded, setMenuExpanded] = useState(false);

  if (!attributes || typeof attributes !== "object") return null;

  const validEntries = Object.entries(attributes)
    .map(([key, val]) => [key, formatAttributeValue(key, val)])
    .filter(([_, value]) => value !== null && value !== "");

  if (validEntries.length === 0) return null;

  const standardEntries = validEntries.filter(
    ([key]) => key !== "menuDescription",
  );

  const menu = validEntries.find(([key]) => key === "menuDescription")?.[1];

  const isLongMenu = menu && (menu.length > 350 || menu.split("\n").length > 8);

  return (
    <div className="space-y-5">
      {/* Standard category attributes */}
      {standardEntries.length > 0 && (
        <dl className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {standardEntries.map(([key, value]) => {
            const label =
              ATTRIBUTE_LABELS[key] ||
              key
                .replace(/([A-Z])/g, " $1")
                .replace(/^./, (s) => s.toUpperCase());

            return (
              <div
                key={key}
                className="flex min-w-0 flex-col justify-between
                  rounded-xl border border-slate-200
                  bg-slate-50 p-4"
              >
                <dt
                  className="text-xs font-bold uppercase
                  tracking-wider text-slate-500"
                >
                  {label}
                </dt>

                <dd
                  className="mt-1.5 break-words text-sm
                  font-semibold text-navy-900"
                >
                  {value}
                </dd>
              </div>
            );
          })}
        </dl>
      )}

      {/* Dedicated full-width menu section */}
      {menu && (
        <section
          className="overflow-hidden rounded-2xl
          border border-slate-200 bg-white"
        >
          {/* Menu heading */}
          <div
            className="flex items-center gap-3
            border-b border-slate-200 bg-teal-50/70
            px-5 py-4"
          >
            <div
              className="flex h-10 w-10 shrink-0
              items-center justify-center rounded-xl
              bg-white text-teal-600 shadow-sm"
            >
              <UtensilsCrossed size={20} />
            </div>

            <div>
              <h3 className="text-base font-bold text-navy-900">Sample Menu</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Meals and offerings from the seller
              </p>
            </div>
          </div>

          {/* Menu content */}
          <div className="relative px-5 py-5 sm:px-6">
            <div
              className={`relative overflow-hidden ${
                isLongMenu && !menuExpanded ? "max-h-[280px]" : ""
              }`}
            >
              <p
                className="whitespace-pre-wrap break-words
                text-sm font-normal leading-7 text-slate-700"
              >
                {menu}
              </p>

              {isLongMenu && !menuExpanded && (
                <div
                  className="pointer-events-none absolute
                  inset-x-0 bottom-0 h-20
                  bg-gradient-to-t from-white to-transparent"
                />
              )}
            </div>
          </div>

          {/* Expand / collapse */}
          {isLongMenu && (
            <div className="border-t border-slate-100 px-5 py-3">
              <button
                type="button"
                aria-expanded={menuExpanded}
                onClick={() => setMenuExpanded((prev) => !prev)}
                className="flex w-full items-center justify-center
                  gap-2 rounded-xl bg-teal-50 px-4 py-3
                  text-sm font-semibold text-teal-700
                  transition-colors hover:bg-teal-100"
              >
                {menuExpanded ? (
                  <>
                    Show less
                    <ChevronUp size={17} />
                  </>
                ) : (
                  <>
                    View full menu
                    <ChevronDown size={17} />
                  </>
                )}
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
