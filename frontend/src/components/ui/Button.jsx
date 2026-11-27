import Spinner from './Spinner.jsx';

const VARIANTS = {
  primary: 'bg-teal-500 text-white hover:bg-teal-600 focus-visible:ring-teal-500 shadow-sm',
  navy: 'bg-navy-900 text-white hover:bg-navy-800 shadow-sm',
  secondary: 'border border-slate-300 bg-white text-navy-900 hover:bg-slate-50 shadow-sm',
  ghost: 'text-slate-700 hover:bg-slate-100',
  danger: 'bg-danger-600 text-white hover:bg-danger-700 shadow-sm',
};

/**
 * <Button loading>Save</Button>
 * <Button as={Link} to="/login" variant="secondary">Log in</Button>
 */
export default function Button({
  as: Component = 'button',
  variant = 'primary',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}) {
  const isButton = Component === 'button';
  return (
    <Component
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
      {...(isButton ? { type: props.type ?? 'button', disabled: disabled || loading } : {})}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Spinner />}
      {children}
    </Component>
  );
}
