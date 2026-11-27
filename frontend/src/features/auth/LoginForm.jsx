import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { LockKeyhole } from "lucide-react";

import Alert from "../../components/ui/Alert.jsx";
import Button from "../../components/ui/Button.jsx";
import FormField from "../../components/ui/FormField.jsx";
import { useAuth } from "../../context/AuthContext.js";
import { getErrorMessage, getFieldErrors } from "../../services/api.js";
import { validateLogin } from "./validation.js";

export default function LoginForm({ mode = "user" }) {
  const { login, adminLogin } = useAuth();
  const location = useLocation();

  const isAdmin = mode === "admin";

  const isListingRedirect =
    location.state?.from?.pathname?.startsWith("/listings/");

  const [values, setValues] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setValues((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => ({
      ...current,
      [name]: undefined,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const clientErrors = validateLogin(values);

    if (Object.keys(clientErrors).length > 0) {
      return setErrors(clientErrors);
    }

    setSubmitting(true);

    try {
      const credentials = {
        email: values.email.trim(),
        password: values.password,
      };

      await (isAdmin ? adminLogin(credentials) : login(credentials));
    } catch (error) {
      const fieldErrors = getFieldErrors(error);

      setErrors(fieldErrors);

      if (Object.keys(fieldErrors).length === 0) {
        setFormError(getErrorMessage(error));
      }

      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="font-sans text-2xl font-bold text-navy-900 sm:text-3xl">
        {isAdmin ? "Admin sign in" : "Welcome back"}
      </h1>

      <p className="mt-1.5 text-sm text-slate-500">
        {isAdmin
          ? "This area is for ServeEase administrators."
          : isListingRedirect
            ? "Sign in to explore complete listing details."
            : "Log in to manage your account and listings."}
      </p>

      {!isAdmin && isListingRedirect && (
        <div
          className="mt-6 flex items-start gap-3 rounded-2xl
          border border-teal-200 bg-teal-50 p-4"
        >
          <div
            className="flex h-10 w-10 shrink-0 items-center
            justify-center rounded-xl bg-teal-100 text-teal-700"
          >
            <LockKeyhole size={20} />
          </div>

          <div>
            <p className="text-sm font-bold text-teal-900">
              Unlock listing details
            </p>

            <p className="mt-1 text-xs leading-relaxed text-teal-700">
              Sign in or create a free account to view complete advertisement
              details and connect with local sellers.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        {formError && <Alert>{formError}</Alert>}

        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={values.email}
          onChange={handleChange}
          error={errors.email}
        />

        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={values.password}
          onChange={handleChange}
          error={errors.password}
        />

        <Button
          type="submit"
          variant={isAdmin ? "navy" : "primary"}
          loading={submitting}
          className="w-full !py-3"
        >
          {submitting
            ? "Signing in..."
            : isListingRedirect && !isAdmin
              ? "Sign in to view listing"
              : "Log in"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        {isAdmin ? (
          <Link
            to="/login"
            className="font-semibold text-teal-600 hover:underline"
          >
            Not an admin? Log in as a user
          </Link>
        ) : (
          <>
            New to ServeEase?{" "}
            <Link
              to="/register"
              state={location.state}
              className="font-semibold text-teal-600 hover:underline"
            >
              Create an account
            </Link>
          </>
        )}
      </p>

      {!isAdmin && isListingRedirect && (
        <div className="mt-5 text-center">
          <Link
            to="/browse"
            className="text-sm font-medium text-slate-500
              transition hover:text-teal-600"
          >
            Continue browsing
          </Link>
        </div>
      )}
    </div>
  );
}
