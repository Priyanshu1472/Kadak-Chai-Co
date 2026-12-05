// Reusable button. Renders a router <Link> when `to` is given, otherwise a <button>.
import { Link } from 'react-router-dom';
import Spinner from './Spinner.jsx';

const VARIANTS = {
  primary:
    'bg-chai-500 text-white shadow-md shadow-chai-500/25 hover:bg-chai-600 hover:shadow-lg hover:shadow-chai-500/30',
  secondary: 'bg-white text-brew-900 ring-1 ring-brew-900/15 hover:bg-cream-100 hover:ring-brew-900/25',
  dark: 'bg-brew-900 text-cream-50 hover:bg-brew-800',
  ghost: 'text-brew-800 hover:bg-cream-200/60',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700',
  danger: 'bg-rose-600 text-white hover:bg-rose-700',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

export default function Button({
  children,
  to,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  disabled,
  type = 'button',
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold',
    'transition-all duration-200 active:scale-[0.98]',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chai-500',
    'disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100',
    VARIANTS[variant],
    SIZES[size],
    fullWidth ? 'w-full' : '',
    className,
  ].join(' ');

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} disabled={disabled || loading} {...props}>
      {loading && <Spinner className="h-4 w-4" />}
      {children}
    </button>
  );
}
