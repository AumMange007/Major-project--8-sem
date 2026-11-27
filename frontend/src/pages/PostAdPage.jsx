import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES, PRICE_TYPES } from '../app/categories.js';
import CategorySpecificFields from '../components/CategorySpecificFields.jsx';
import LocalitySelect from '../components/LocalitySelect.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import { getErrorMessage, getFieldErrors } from '../services/api.js';
import { createListing, uploadImages } from '../services/listingApi.js';

export default function PostAdPage() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [category, setCategory] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    priceType: 'fixed',
    locality: '',
    city: 'Rajkot',
    attributes: {},
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadStatusText, setUploadStatusText] = useState('');

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      filePreviews.forEach((src) => URL.revokeObjectURL(src));
    };
  }, [filePreviews]);

  const handleCategorySelect = (slug) => {
    // Preserve common fields, but clear incompatible category-specific attributes when changing category
    setCategory(slug);
    setFormData((prev) => ({
      ...prev,
      attributes: {},
    }));
    setStep(2);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const handleLocalityChange = (loc) => {
    setFormData((prev) => ({ ...prev, locality: loc }));
    setErrors((prev) => ({ ...prev, locality: undefined }));
  };

  const handleAttributesChange = (newAttrs) => {
    setFormData((prev) => ({
      ...prev,
      attributes: newAttrs,
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (files.length + selectedFiles.length > 5) {
      setErrors((prev) => ({ ...prev, images: 'You can upload a maximum of 5 images in total.' }));
      return;
    }

    const validFiles = [];
    const validPreviews = [];
    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setErrors((prev) => ({ ...prev, images: `${file.name} is not a valid format (JPEG, PNG, WebP only).` }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, images: `${file.name} exceeds the 5MB size limit.` }));
        return;
      }
      validFiles.push(file);
      validPreviews.push(URL.createObjectURL(file));
    }

    setSelectedFiles((prev) => [...prev, ...validFiles]);
    setFilePreviews((prev) => [...prev, ...validPreviews]);
    setErrors((prev) => ({ ...prev, images: undefined }));
    e.target.value = '';
  };

  const removeFile = (index) => {
    URL.revokeObjectURL(filePreviews[index]);
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setFilePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Validation for common fields
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required.';
    if (!formData.description.trim()) newErrors.description = 'Description is required.';
    if (!formData.locality || !formData.locality.trim()) {
      newErrors.locality = 'Please select or enter a locality in Rajkot.';
    }
    if (formData.priceType !== 'free' && (formData.price === '' || Number(formData.price) < 0)) {
      newErrors.price = 'Please provide a valid price.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setSubmitting(true);
    setUploadStatusText('Creating listing...');
    let listingId = null;

    try {
      // Clean attributes (strip empty strings)
      const cleanedAttributes = {};
      if (formData.attributes && typeof formData.attributes === 'object') {
        Object.entries(formData.attributes).forEach(([k, v]) => {
          if (v !== '' && v !== null && v !== undefined) {
            cleanedAttributes[k] = v;
          }
        });
      }

      // Step 1: Create Listing text record
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category,
        price: formData.priceType === 'free' ? 0 : Number(formData.price),
        priceType: formData.priceType,
        locality: formData.locality.trim(),
        city: 'Rajkot',
        attributes: cleanedAttributes,
      };

      const created = await createListing(payload);
      listingId = created.id ?? created._id;

      // Step 2: Upload images if any selected
      if (selectedFiles.length > 0) {
        setUploadStatusText(`Uploading ${selectedFiles.length} photo(s) to cloud storage...`);
        const imgForm = new FormData();
        selectedFiles.forEach((file) => {
          imgForm.append('images', file);
        });

        try {
          await uploadImages(listingId, imgForm);
        } catch (imgErr) {
          console.error('Image upload failed', imgErr);
          const rawMsg = imgErr.response?.data?.message || '';
          if (imgErr.response?.data?.error?.code === 'CLOUDINARY_NOT_CONFIGURED' || rawMsg.includes('Cloudinary')) {
            alert('Listing created, but image upload could not complete: Cloudinary storage is not configured on the server. You can add photos later from the edit page.');
          } else {
            alert(`Listing created, but image upload failed: ${rawMsg || 'Server error'}. You can try re-uploading from the edit page.`);
          }
        }
      }

      navigate(`/listings/${listingId}`);
    } catch (err) {
      console.error('Failed to post ad', err);
      const fieldErrors = getFieldErrors(err);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) {
        setFormError(getErrorMessage(err, 'Failed to create listing. Please check the inputs.'));
      }
    } finally {
      setSubmitting(false);
      setUploadStatusText('');
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <div className="mb-8">
        <h1 className="font-sans text-3xl font-bold text-navy-900">Post an Advertisement</h1>
        <p className="text-sm text-slate-500 mt-1">Free hyperlocal classifieds for Rajkot residents</p>
      </div>

      {step === 1 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="font-sans text-xl font-bold text-navy-900">Step 1: Choose a Category</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => handleCategorySelect(cat.slug)}
                className="flex items-center gap-4 rounded-xl border border-slate-200 p-4 text-left hover:border-teal-500 hover:bg-teal-50/20 transition duration-150 cursor-pointer group"
              >
                <span className="text-3xl transition-transform group-hover:scale-110">{cat.icon}</span>
                <div>
                  <p className="font-bold text-navy-900 group-hover:text-teal-600 transition-colors">{cat.label}</p>
                  <p className="text-xs text-slate-500">{cat.examples}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-8">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200">
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-teal-600">
                Selected Category
              </span>
              <p className="font-sans text-lg font-bold text-navy-900">
                {CATEGORIES.find((c) => c.slug === category)?.label}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs text-teal-600 font-semibold hover:underline cursor-pointer"
            >
              Change Category
            </button>
          </div>

          {formError && <Alert tone="error">{formError}</Alert>}

          <div className="space-y-6">
            <FormField
              label="Listing Title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. 2 BHK Fully Furnished Flat on Kalawad Road"
              hint="Keep it descriptive and concise"
              error={errors.title}
              required
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-navy-900">Price Type</label>
                <select
                  name="priceType"
                  value={formData.priceType}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
                >
                  {PRICE_TYPES.map((pt) => (
                    <option key={pt.value} value={pt.value}>
                      {pt.label}
                    </option>
                  ))}
                </select>
              </div>

              {formData.priceType !== 'free' && (
                <FormField
                  label="Price (₹)"
                  name="price"
                  type="number"
                  min="0"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="e.g. 15000"
                  error={errors.price}
                  required
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <LocalitySelect
                value={formData.locality}
                onChange={handleLocalityChange}
                error={errors.locality}
                required
              />

              <FormField
                label="City"
                name="city"
                value="Rajkot"
                disabled
                hint="Currently ServeEase exclusively serves Rajkot"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-navy-900">Description</label>
              <textarea
                name="description"
                rows={5}
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your item, property, service, or job in detail..."
                className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-sm ${
                  errors.description ? 'border-danger-600' : 'border-slate-300'
                }`}
              />
              {errors.description && (
                <p className="mt-1 text-xs text-danger-600 font-medium">{errors.description}</p>
              )}
            </div>

            {/* Dynamic Category-Specific Fields */}
            <CategorySpecificFields
              category={category}
              attributes={formData.attributes}
              onChange={handleAttributesChange}
              errors={errors}
            />

            {/* Photo Upload Section */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-navy-900">
                  Photos <span className="text-xs text-slate-500 font-normal">({selectedFiles.length}/5 selected, max 5MB each)</span>
                </label>
                <span className="text-xs text-slate-400">JPEG, PNG, WebP</span>
              </div>

              <div className="flex flex-wrap gap-3.5 mb-3">
                {filePreviews.map((src, idx) => (
                  <div key={idx} className="relative h-24 w-24 rounded-xl overflow-hidden border border-slate-300 shadow-sm group">
                    <img src={src} alt="Upload preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="absolute top-1 right-1 bg-navy-950/80 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs hover:bg-danger-600 transition cursor-pointer"
                      aria-label="Remove image"
                    >
                      ✕
                    </button>
                    <span className="absolute bottom-1 left-1 bg-navy-950/70 text-[9px] text-white px-1.5 py-0.5 rounded-sm">
                      #{idx + 1}
                    </span>
                  </div>
                ))}

                {selectedFiles.length < 5 && (
                  <label className="flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 hover:border-teal-500 bg-slate-50 hover:bg-teal-50/20 transition group">
                    <span className="text-2xl transition-transform group-hover:scale-110">📷</span>
                    <span className="text-[11px] text-slate-600 font-semibold mt-1">+ Add Photo</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              {errors.images && <p className="text-xs text-danger-600 font-medium">{errors.images}</p>}
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-slate-200">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setStep(1)}
              className="flex-1"
            >
              Back
            </Button>
            <Button
              type="submit"
              loading={submitting}
              className="flex-1 !bg-teal-500 hover:!bg-teal-600 text-white"
            >
              {submitting ? (uploadStatusText || 'Publishing...') : 'Publish Listing'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
