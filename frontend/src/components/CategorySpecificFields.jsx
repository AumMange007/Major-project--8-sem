import {
  CONDITION_TYPES,
  EMPLOYMENT_TYPES,
  FOOD_TYPES,
  FUEL_TYPES,
  FURNISHING_TYPES,
  LISTING_PURPOSES,
  MEAL_TYPES,
  PREPARATION_TYPES,
  PRICING_METHODS,
  PROPERTY_TYPES,
  TRANSMISSION_TYPES,
  WORKPLACE_TYPES,
} from '../app/categoryFields.js';
import FormField from './ui/FormField.jsx';

/**
 * Dynamic category-specific form section.
 * Renders appropriate fields depending on category slug.
 */
export default function CategorySpecificFields({ category, attributes = {}, onChange, errors = {} }) {
  const setAttr = (key, val) => {
    onChange({
      ...attributes,
      [key]: val,
    });
  };

  const getAttrError = (key) => errors[`attributes.${key}`] || errors[key];

  if (!category) return null;

  return (
    <div className="rounded-2xl border border-teal-200/60 bg-teal-50/20 p-5 sm:p-6 space-y-5">
      <div className="flex items-center gap-2 border-b border-teal-100 pb-3">
        <span className="text-xl">✨</span>
        <h3 className="font-bold text-sm text-navy-900 uppercase tracking-wider">
          Category-Specific Details
        </h3>
      </div>

      {/* 1. Property & Rentals */}
      {category === 'property-rentals' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Property Type</label>
            <select
              value={attributes.propertyType || ''}
              onChange={(e) => setAttr('propertyType', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Property Type</option>
              {PROPERTY_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Listing Purpose</label>
            <select
              value={attributes.listingPurpose || ''}
              onChange={(e) => setAttr('listingPurpose', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Purpose</option>
              {LISTING_PURPOSES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <FormField
            label="BHK Configuration"
            placeholder="e.g. 2 BHK, 3 BHK Studio"
            value={attributes.bhk || ''}
            onChange={(e) => setAttr('bhk', e.target.value)}
            error={getAttrError('bhk')}
          />

          <div className="grid grid-cols-2 gap-2">
            <FormField
              label="Bedrooms"
              type="number"
              min="0"
              placeholder="e.g. 2"
              value={attributes.bedrooms ?? ''}
              onChange={(e) => setAttr('bedrooms', e.target.value ? Number(e.target.value) : '')}
            />
            <FormField
              label="Bathrooms"
              type="number"
              min="0"
              placeholder="e.g. 2"
              value={attributes.bathrooms ?? ''}
              onChange={(e) => setAttr('bathrooms', e.target.value ? Number(e.target.value) : '')}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Furnishing Status</label>
            <select
              value={attributes.furnishing || ''}
              onChange={(e) => setAttr('furnishing', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Furnishing</option>
              {FURNISHING_TYPES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <FormField
            label="Security Deposit (₹)"
            type="number"
            min="0"
            placeholder="e.g. 25000"
            value={attributes.securityDeposit ?? ''}
            onChange={(e) => setAttr('securityDeposit', e.target.value ? Number(e.target.value) : '')}
            error={getAttrError('securityDeposit')}
          />

          <FormField
            label="Available From"
            placeholder="e.g. Immediately / 1st Next Month"
            value={attributes.availableFrom || ''}
            onChange={(e) => setAttr('availableFrom', e.target.value)}
            className="sm:col-span-2"
          />
        </div>
      )}

      {/* 2. Second-hand Products */}
      {category === 'second-hand-products' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Product Type / Subcategory"
            placeholder="e.g. Smartphone, Sofa, Refrigerator"
            value={attributes.productType || ''}
            onChange={(e) => setAttr('productType', e.target.value)}
          />

          <FormField
            label="Brand / Manufacturer"
            placeholder="e.g. Samsung, Apple, Godrej"
            value={attributes.brand || ''}
            onChange={(e) => setAttr('brand', e.target.value)}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Condition</label>
            <select
              value={attributes.condition || ''}
              onChange={(e) => setAttr('condition', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Condition</option>
              {CONDITION_TYPES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <FormField
            label="Product Age"
            placeholder="e.g. 6 months, 2 years"
            value={attributes.productAge || ''}
            onChange={(e) => setAttr('productAge', e.target.value)}
          />

          <FormField
            label="Original Purchase Price (₹)"
            type="number"
            min="0"
            placeholder="e.g. 45000"
            value={attributes.originalPrice ?? ''}
            onChange={(e) => setAttr('originalPrice', e.target.value ? Number(e.target.value) : '')}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Under Warranty?</label>
            <select
              value={attributes.warrantyAvailable || ''}
              onChange={(e) => setAttr('warrantyAvailable', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Warranty Status</option>
              <option value="Yes">Yes (Under Warranty)</option>
              <option value="No">No (Expired / None)</option>
            </select>
          </div>
        </div>
      )}

      {/* 3. Homemade Food */}
      {category === 'homemade-food' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Cuisine Type"
            placeholder="e.g. Kathiyawadi, Gujarati, Punjabi, Jain"
            value={attributes.cuisineType || ''}
            onChange={(e) => setAttr('cuisineType', e.target.value)}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Diet / Food Type</label>
            <select
              value={attributes.foodType || ''}
              onChange={(e) => setAttr('foodType', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Food Type</option>
              {FOOD_TYPES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Meal Type</label>
            <select
              value={attributes.mealType || ''}
              onChange={(e) => setAttr('mealType', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Meal Type</option>
              {MEAL_TYPES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Preparation Type</label>
            <select
              value={attributes.preparationType || ''}
              onChange={(e) => setAttr('preparationType', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Kitchen Type</option>
              {PREPARATION_TYPES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <FormField
            label="Price Per Meal / Unit (₹)"
            type="number"
            min="0"
            placeholder="e.g. 100"
            value={attributes.pricePerMeal ?? ''}
            onChange={(e) => setAttr('pricePerMeal', e.target.value ? Number(e.target.value) : '')}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Home Delivery</label>
            <select
              value={attributes.deliveryAvailable || ''}
              onChange={(e) => setAttr('deliveryAvailable', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Delivery Option</option>
              <option value="Yes">Yes (Delivery available in Rajkot)</option>
              <option value="Pickup Only">Pickup Only</option>
              <option value="No">No</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Sample Menu Items</label>
            <textarea
              rows={2}
              placeholder="e.g. 4 Rotli, Sabji, Dal-Bhat, Salad, Chhas"
              value={attributes.menuDescription || ''}
              onChange={(e) => setAttr('menuDescription', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-sm"
            />
          </div>
        </div>
      )}

      {/* 4. Vehicles */}
      {category === 'vehicles' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Make / Manufacturer"
            placeholder="e.g. Honda, Maruti Suzuki, Hyundai"
            value={attributes.make || ''}
            onChange={(e) => setAttr('make', e.target.value)}
          />

          <FormField
            label="Model"
            placeholder="e.g. Activa 6G, Swift VXi, i20"
            value={attributes.model || ''}
            onChange={(e) => setAttr('model', e.target.value)}
          />

          <FormField
            label="Manufacturing Year"
            type="number"
            min="1980"
            max={new Date().getFullYear() + 1}
            placeholder="e.g. 2021"
            value={attributes.manufacturingYear ?? ''}
            onChange={(e) => setAttr('manufacturingYear', e.target.value ? Number(e.target.value) : '')}
            error={getAttrError('manufacturingYear')}
          />

          <FormField
            label="Kilometres Driven"
            type="number"
            min="0"
            placeholder="e.g. 24000"
            value={attributes.kilometresDriven ?? ''}
            onChange={(e) => setAttr('kilometresDriven', e.target.value ? Number(e.target.value) : '')}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Fuel Type</label>
            <select
              value={attributes.fuelType || ''}
              onChange={(e) => setAttr('fuelType', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Fuel</option>
              {FUEL_TYPES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Transmission</label>
            <select
              value={attributes.transmission || ''}
              onChange={(e) => setAttr('transmission', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Transmission</option>
              {TRANSMISSION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <FormField
            label="Number of Previous Owners"
            type="number"
            min="0"
            max="10"
            placeholder="e.g. 1 (First Owner)"
            value={attributes.ownersCount ?? ''}
            onChange={(e) => setAttr('ownersCount', e.target.value ? Number(e.target.value) : '')}
          />
        </div>
      )}

      {/* 5. Local Services */}
      {category === 'local-services' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Service Specialization"
            placeholder="e.g. Electrician, RO Water Repair, Home Painter"
            value={attributes.serviceType || ''}
            onChange={(e) => setAttr('serviceType', e.target.value)}
          />

          <FormField
            label="Experience in Years"
            type="number"
            min="0"
            placeholder="e.g. 5"
            value={attributes.experienceYears ?? ''}
            onChange={(e) => setAttr('experienceYears', e.target.value ? Number(e.target.value) : '')}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Pricing Method</label>
            <select
              value={attributes.pricingMethod || ''}
              onChange={(e) => setAttr('pricingMethod', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Pricing Method</option>
              {PRICING_METHODS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <FormField
            label="Availability / Working Hours"
            placeholder="e.g. 9 AM - 8 PM (Monday to Saturday)"
            value={attributes.availability || ''}
            onChange={(e) => setAttr('availability', e.target.value)}
          />

          <FormField
            label="Service Coverage Area"
            placeholder="e.g. Anywhere within 15 km of Rajkot"
            value={attributes.serviceCoverageArea || ''}
            onChange={(e) => setAttr('serviceCoverageArea', e.target.value)}
            className="sm:col-span-2"
          />
        </div>
      )}

      {/* 6. Jobs & Gigs */}
      {category === 'jobs-gigs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            label="Job Role / Title"
            placeholder="e.g. Delivery Driver, Accountant, Shop Assistant"
            value={attributes.jobTitle || ''}
            onChange={(e) => setAttr('jobTitle', e.target.value)}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Employment Type</label>
            <select
              value={attributes.employmentType || ''}
              onChange={(e) => setAttr('employmentType', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Employment Type</option>
              {EMPLOYMENT_TYPES.map((eType) => (
                <option key={eType} value={eType}>{eType}</option>
              ))}
            </select>
          </div>

          <FormField
            label="Salary Min (₹ / month)"
            type="number"
            min="0"
            placeholder="e.g. 12000"
            value={attributes.salaryMin ?? ''}
            onChange={(e) => setAttr('salaryMin', e.target.value ? Number(e.target.value) : '')}
          />

          <FormField
            label="Salary Max (₹ / month)"
            type="number"
            min="0"
            placeholder="e.g. 18000"
            value={attributes.salaryMax ?? ''}
            onChange={(e) => setAttr('salaryMax', e.target.value ? Number(e.target.value) : '')}
          />

          <FormField
            label="Experience Required"
            placeholder="e.g. Freshers welcome / 1+ years"
            value={attributes.experienceRequired || ''}
            onChange={(e) => setAttr('experienceRequired', e.target.value)}
          />

          <FormField
            label="Minimum Qualification"
            placeholder="e.g. 12th Pass, Graduate, Diploma"
            value={attributes.qualification || ''}
            onChange={(e) => setAttr('qualification', e.target.value)}
          />

          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Workplace Type</label>
            <select
              value={attributes.workplaceType || ''}
              onChange={(e) => setAttr('workplaceType', e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              <option value="">Select Workplace</option>
              {WORKPLACE_TYPES.map((w) => (
                <option key={w} value={w}>{w}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}
