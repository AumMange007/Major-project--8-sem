import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/ui/Alert.jsx';
import Button from '../../components/ui/Button.jsx';
import FormField from '../../components/ui/FormField.jsx';
import { useAuth } from '../../context/AuthContext.js';
import { getErrorMessage, getFieldErrors } from '../../services/api.js';
import { validatePhoto, validateRegister } from './validation.js';

const INITIAL = { name: '', email: '', phone: '', password: '', confirmPassword: '' };

export default function RegisterForm() {
  const { register } = useAuth();
  const fileInput = useRef(null);

  const [values, setValues] = useState(INITIAL);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Local preview of chosen photo
  useEffect(() => {
    if (!photo) return undefined;
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handlePhoto = (event) => {
    const file = event.target.files?.[0] ?? null;
    const problem = validatePhoto(file);
    if (problem) {
      setErrors((current) => ({ ...current, profileImage: problem }));
      setPhoto(null);
      setPreview(null);
      event.target.value = '';
      return;
    }
    setErrors((current) => ({ ...current, profileImage: undefined }));
    setPhoto(file);
    if (!file) setPreview(null);
  };

  const removePhoto = () => {
    setPhoto(null);
    setPreview(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');

    const clientErrors = validateRegister(values, photo);
    if (Object.keys(clientErrors).length > 0) return setErrors(clientErrors);

    const body = new FormData();
    body.append('name', values.name.trim());
    body.append('email', values.email.trim());
    body.append('phone', values.phone.trim());
    body.append('password', values.password);
    if (photo) body.append('profileImage', photo);

    setSubmitting(true);
    try {
      await register(body);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (error.response?.status === 409) fieldErrors.email = getErrorMessage(error);
      setErrors(fieldErrors);
      if (Object.keys(fieldErrors).length === 0) setFormError(getErrorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="font-sans text-2xl sm:text-3xl font-bold text-navy-900">Create your account</h1>
      <p className="mt-1.5 text-sm text-slate-500">One free account to browse, post and contact sellers in Rajkot.</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-4">
        {formError && <Alert>{formError}</Alert>}

        <FormField label="Full name" name="name" autoComplete="name" value={values.name} onChange={handleChange} error={errors.name} />
        <FormField label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} />
        <FormField
          label="Mobile number"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          hint="Indian mobile number. Buyers and sellers will use it to reach you."
          value={values.phone}
          onChange={handleChange}
          error={errors.phone}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters, with a letter and a number."
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />
        <FormField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          value={values.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />

        <div>
          <label htmlFor="profileImage" className="mb-1.5 block text-sm font-medium text-navy-900">
            Profile photo <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <div className="flex items-center gap-4">
            {preview ? (
              <img src={preview} alt="Selected profile preview" className="h-14 w-14 rounded-full object-cover border border-slate-200" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-slate-300 text-xs text-slate-400 bg-slate-50">
                No photo
              </span>
            )}
            <div className="min-w-0 flex-1">
              <input
                ref={fileInput}
                id="profileImage"
                name="profileImage"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhoto}
                className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-xl file:border-0 file:bg-slate-100 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-navy-900 hover:file:bg-slate-200 cursor-pointer"
              />
              <p className="mt-1 text-[11px] text-slate-400">JPEG, PNG or WebP, up to 2 MB.</p>
            </div>
            {photo && (
              <button type="button" onClick={removePhoto} className="text-xs text-danger-600 font-semibold hover:underline cursor-pointer">
                Remove
              </button>
            )}
          </div>
          {errors.profileImage && <p className="mt-1.5 text-xs text-danger-600 font-medium">{errors.profileImage}</p>}
        </div>

        <Button type="submit" loading={submitting} className="w-full !py-3 mt-4">
          {submitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-sm text-slate-500 text-center">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-teal-600 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
