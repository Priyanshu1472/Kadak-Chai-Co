import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getSession } from '../../services/adminService.js';

// Sends visitors to the login page unless a (mock) admin session exists.
// NOTE: UI-only guard. Real protection must be enforced by the backend.
export default function ProtectedRoute() {
  const location = useLocation();
  if (!getSession()) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
