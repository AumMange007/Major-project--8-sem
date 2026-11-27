import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PRICE_TYPES, STATUSES } from '../app/categories.js';
import CategorySpecificFields from '../components/CategorySpecificFields.jsx';
import LocalitySelect from '../components/LocalitySelect.jsx';
import Alert from '../components/ui/Alert.jsx';
import Button from '../components/ui/Button.jsx';
import FormField from '../components/ui/FormField.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { deleteImage, getListing, updateListing, uploadImages } from '../services/listingApi.js';

export default function EditListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    priceType: 'fixed',
    locality: '',
    status: 'active',
    attributes: {},
  });
  const [images, setImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deletingImageId, setDeletingImageId] = useState(null);

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      try {
        setLoading(true);
        const data = await getListing(id);
        if (mounted) {
          setFormData({
            title: data.title || '',
            description: data.description || '',
            category: data.category || '',
            price: data.price ?? '',
            priceType: data.priceType || 'fixed',
            locality: data.locality || '',
            status: data.status || 'active',
            attributes: data.attributes || {},
          });
          setImages(data.images || []);
        }
      } catch (err) {
        if (mounted) {
          setFormError('Could not load the listing for editing.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }
    loadData();
    return () => {
      mounted = false;
    };
  }, [id]);

  // Clean up object URLs
  useEffect(() => {
    return () => {
      filePreviews.forEach((src) => URL.revokeObjectURL(src));
    };
  }, [filePreviews]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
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

  const handleDeleteExistingImage = async (imageId) => {
    if (!window.confirm('Delete this photo from your listing?')) return;
    try {
      setFormError('');
      setActionSuccess('');
      setDeletingImageId(imageId);
      await deleteImage(id, imageId);
      setImages((prev) => prev.filter((img) => (img.id ?? img._id) !== imageId));
      setActionSuccess('Image deleted successfully.');
    } catch (err) {
      console.error('Failed to delete image', err);
      const rawMsg = err.response?.data?.message || '';
      if (err.response?.data?.error?.code === 'CLOUDINARY_NOT_CONFIGURED' || rawMsg.includes('Cloudinary')) {
        setFormError('Cloudinary is not configured on the server to delete image assets.');
      } else {
        setFormError('Failed to delete image from server.');
      }
    } finally {
      setDeletingImageId(null);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    if (images.length + selectedFiles.length + files.length > 5) {
      setErrors((prev) => ({ ...prev, images: 'Maximum 5 images allowed per listing.' }));
      return;
    }

    const validFiles = [];
    const validPreviews = [];
    for (const file of files) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        setErrors((prev) => ({ ...prev, images: `${file.name} is not JPEG, PNG, or WebP.` }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, images: `${file.name} exceeds 5MB limit.` }));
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

  const removeSelectedFile = (index) => {
    URL.revokeObjectURL(filePreviews[index]);
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
    setFilePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setActionSuccess('');

    if (!formData.title.trim()) {
      setFormError('Title is required.');
      return;
    }
    if (!formData.locality || !formData.locality.trim()) {
      setFormError('Please select or enter a valid locality.');
      return;
    }

    setSubmitting(true);
    try {
      // Clean attributes (strip empty values)
      const cleanedAttributes = {};
      if (formData.attributes && typeof formData.attributes === 'object') {
        Object.entries(formData.attributes).forEach(([k, v]) => {
          if (v !== '' && v !== null && v !== undefined) {
            cleanedAttributes[k] = v;
          }
        });
      }

      // 1. Update text fields and attributes
      await updateListing(id, {
        title: formData.title.trim(),
        description: formData.description.trim(),
        price: formData.priceType === 'free' ? 0 : Number(formData.price),
        priceType: formData.priceType,
        locality: formData.locality.trim(),
        status: formData.status,
        attributes: cleanedAttributes,
      });

      // 2. Upload any newly selected images
      if (selectedFiles.length > 0) {
        try {
          const imgForm = new FormData();
          selectedFiles.forEach((file) => imgForm.append('images', file));
          await uploadImages(id, imgForm);
        } catch (imgErr) {
          console.error('Image upload failed', imgErr);
          const rawMsg = imgErr.response?.data?.message || '';
          alert(`Listing updated, but image upload failed: ${rawMsg || 'Cloudinary storage not configured'}.`);
        }
      }

      navigate(`/listings/${id}`);
    } catch (err) {
      console.error('Failed to update listing', err);
      setFormError('Failed to save changes. Please check input values.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-10 space-y-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10">
      <div className="mb-8">
        <h1 className="font-sans text-3xl font-bold text-navy-900">Edit Advertisement</h1>
        <p className="text-sm text-slate-500 mt-1">Update your listing details, category specifications, and photos</p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
        {formError && <Alert tone="error">{formError}</Alert>}
        {actionSuccess && <Alert tone="success">{actionSuccess}</Alert>}

        <FormField
          label="Title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-navy-900">Status</label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-navy-900 focus:outline-none focus:border-teal-500 shadow-sm"
            >
              {STATUSES.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>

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
              value={formData.price}
              onChange={handleChange}
              required
            />
          )}
        </div>

        <LocalitySelect
          value={formData.locality}
          onChange={handleLocalityChange}
          error={errors.locality}
          required
        />

        <div>
          <label className="mb-1.5 block text-sm font-medium text-navy-900">Description</label>
          <textarea
            name="description"
            rows={5}
            value={formData.description}
            onChange={handleChange}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-navy-900 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 shadow-sm"
          />
        </div>

        {/* Dynamic Category-Specific Fields */}
        {formData.category && (
          <CategorySpecificFields
            category={formData.category}
            attributes={formData.attributes}
            onChange={handleAttributesChange}
            errors={errors}
          />
        )}

        {/* Existing Images & Upload */}
        <div>
          <label className="mb-2 block text-sm font-medium text-navy-900">
            Photos ({images.length + selectedFiles.length}/5 max)
          </label>
          <div className="flex flex-wrap gap-3.5 mb-3">
            {/* Stored Cloudinary Images with delete action */}
            {images.map((img) => {
              const imgId = img.id ?? img._id;
              const isDeleting = deletingImageId === imgId;

              return (
                <div key={imgId} className="relative h-24 w-24 rounded-xl overflow-hidden border border-slate-300 shadow-sm group">
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => handleDeleteExistingImage(imgId)}
                    className="absolute top-1 right-1 bg-navy-950/80 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs hover:bg-danger-600 transition cursor-pointer"
                    title="Delete photo"
                  >
                    {isDeleting ? '…' : '✕'}
                  </button>
                  <span className="absolute bottom-1 left-1 bg-navy-900/70 text-[9px] text-white px-1.5 py-0.5 rounded-sm">
                    Saved
                  </span>
                </div>
              );
            })}

            {/* New pre-upload previews */}
            {filePreviews.map((src, idx) => (
              <div key={idx} className="relative h-24 w-24 rounded-xl overflow-hidden border border-teal-400 shadow-sm">
                <img src={src} alt="New preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeSelectedFile(idx)}
                  className="absolute top-1 right-1 bg-navy-950/80 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs hover:bg-danger-600 transition cursor-pointer"
                  title="Remove from batch"
                >
                  ✕
                </button>
                <span className="absolute bottom-1 left-1 bg-teal-600 text-[9px] text-white px-1.5 py-0.5 rounded-sm">
                  New
                </span>
              </div>
            ))}

            {images.length + selectedFiles.length < 5 && (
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

        <div className="flex gap-4 pt-4 border-t border-slate-200">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate(-1)}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={submitting}
            className="flex-1 !bg-teal-500 hover:!bg-teal-600 text-white"
          >
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  );
}
