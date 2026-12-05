import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import Spinner from '../ui/Spinner.jsx';
import Alert from '../ui/Alert.jsx';
import { getSession } from '../../services/adminService.js';

// Asks the server whether the admin session cookie is valid before showing admin pages.
// The real protection is on the server: every /api/admin request is checked there too.
export default function ProtectedRoute() {
  const location = useLocation();
  const [state, setState] = useState({ loading: true, admin: null, error: '' });

  useEffect(() => {
    let ignore = false;
    getSession()
      .then((admin) => !ignore && setState({ loading: false, admin, error: '' }))
      .catch((error) => !ignore && setState({ loading: false, admin: null, error: error.message }));
    return () => {
      ignore = true;
    };
  }, []);

  // Called by pages when the server answers 401 (e.g. the session expired).
  const onUnauthorized = useCallback(() => setState({ loading: false, admin: null, error: '' }), []);

  if (state.loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-cream-50 text-brew-900/60">
        <span className="flex items-center gap-3">
          <Spinner /> Checking your session…
        </span>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="mx-auto max-w-md px-4 py-24">
        <Alert variant="error" title="Could not check your session">{state.error}</Alert>
        <Link to="/admin/login" className="mt-6 inline-block text-sm font-medium text-chai-600 hover:underline">
          Go to sign in
        </Link>
      </div>
    );
  }

  if (!state.admin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <Outlet context={{ admin: state.admin, onUnauthorized }} />;
}
