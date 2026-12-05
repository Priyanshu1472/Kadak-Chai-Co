import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../components/ui/Logo.jsx';
import Button from '../components/ui/Button.jsx';
import Alert from '../components/ui/Alert.jsx';
import { Input } from '../components/ui/FormField.jsx';
import { ArrowLeftIcon, LockIcon } from '../components/ui/Icons.jsx';
import { getSession, login } from '../services/adminService.js';
import { loginSchema, validate } from '../utils/validation.js';
import { CAMPAIGN_TAG } from '../utils/constants.js';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ username: '', password: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  // Already signed in (valid session cookie)? Go straight to the dashboard.
  useEffect(() => {
    let ignore = false;
    getSession()
      .then((admin) => admin && !ignore && navigate('/admin', { replace: true }))
      .catch(() => {}); // the form stays usable; errors show on submit
    return () => {
      ignore = true;
    };
  }, [navigate]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    const check = validate(loginSchema, values);
    if (!check.success) {
      setErrors(check.errors);
      return;
    }
    setSubmitting(true);
    try {
      await login(check.data.username, check.data.password);
      navigate(location.state?.from ?? '/admin', { replace: true });
    } catch (error) {
      setServerError(error.message);
      setValues((prev) => ({ ...prev, password: '' }));
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel (desktop only) */}
      <div className="relative hidden overflow-hidden bg-brew-950 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-20 top-1/4 h-96 w-96 rounded-full bg-chai-500/25 blur-3xl" aria-hidden="true" />
        <Logo light />
        <div className="relative">
          <p className="font-display text-5xl font-semibold leading-tight text-cream-50">
            Every story, <span className="italic text-chai-300">brewed with care.</span>
          </p>
          <p className="mt-4 max-w-md text-cream-100/60">
            Review, approve and feature the best {CAMPAIGN_TAG} moments from across the country.
          </p>
        </div>
        <p className="relative text-xs text-cream-100/40">Kadak Chai Co. · Campaign admin</p>
      </div>

      {/* Form */}
      <div className="flex flex-col justify-center px-4 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm animate-fade-up">
          <div className="lg:hidden">
            <Logo />
          </div>
          <span className="mt-10 grid h-12 w-12 place-items-center rounded-xl bg-chai-500/10 text-chai-600 lg:mt-0">
            <LockIcon className="h-6 w-6" />
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight">Admin sign in</h1>
          <p className="mt-2 text-brew-900/60">Sign in to moderate campaign submissions.</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {serverError && <Alert variant="error" title={serverError} />}
            <Input
              id="username"
              type="text"
              label="Username"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={values.username}
              onChange={handleChange}
              error={errors.username}
              disabled={submitting}
            />
            <Input
              id="password"
              type="password"
              label="Password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={values.password}
              onChange={handleChange}
              error={errors.password}
              disabled={submitting}
            />
            <Button type="submit" size="lg" fullWidth loading={submitting}>
              {submitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <Link to="/" className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-brew-900/60 hover:text-chai-600">
            <ArrowLeftIcon className="h-4 w-4" /> Back to campaign site
          </Link>
        </div>
      </div>
    </div>
  );
}
