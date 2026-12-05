import { useOutletContext } from 'react-router-dom';
import { isUnauthorized } from '../../services/adminService.js';

/**
 * Admin session shared by ProtectedRoute through the router outlet context.
 * `handleError(error)` sends the admin back to the login page when the
 * session has expired (401) and returns a message for other errors.
 */
export function useAdminSession() {
  const context = useOutletContext() ?? {};
  function handleError(error) {
    if (isUnauthorized(error) && context.onUnauthorized) {
      context.onUnauthorized();
      return '';
    }
    return error.message;
  }
  return { admin: context.admin ?? null, handleError, context };
}
