import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Logo from '../ui/Logo.jsx';
import { CloseIcon, DashboardIcon, HomeIcon, LogoutIcon, MenuIcon } from '../ui/Icons.jsx';
import { logout } from '../../services/adminService.js';
import { getInitials } from '../../utils/format.js';
import { useAdminSession } from './useAdminSession.js';

const NAV_ITEMS = [{ label: 'Dashboard', to: '/admin', icon: DashboardIcon, end: false }];

function SidebarContent({ admin, onLogout }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-6 py-6">
        <Logo to="/admin" light />
        <p className="mt-2 text-xs font-medium uppercase tracking-wider text-cream-100/40">Admin console</p>
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Admin">
        {NAV_ITEMS.map(({ label, to, icon: IconComponent, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive ? 'bg-chai-500 text-white shadow-md' : 'text-cream-100/70 hover:bg-white/5 hover:text-cream-50'
              }`
            }
          >
            <IconComponent className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
        <NavLink
          to="/"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-cream-100/70 transition hover:bg-white/5 hover:text-cream-50"
        >
          <HomeIcon className="h-5 w-5" />
          View public site
        </NavLink>
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-chai-500/20 text-sm font-bold text-chai-300">
            {getInitials(admin?.username ?? 'Admin')}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-cream-50">{admin?.username}</p>
            <p className="truncate text-xs text-cream-100/50">Administrator</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg p-2 text-cream-100/60 transition hover:bg-white/5 hover:text-cream-50"
            aria-label="Log out"
            title="Log out"
          >
            <LogoutIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { admin, context } = useAdminSession();

  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  async function handleLogout() {
    try {
      await logout(); // deletes the server-side session and clears the cookie
    } catch {
      // Even if the request fails, leave the admin area.
    }
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 bg-brew-950 lg:block">
        <SidebarContent admin={admin} onLogout={handleLogout} />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-brew-950/60 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
          <aside className="relative h-full w-72 max-w-[85%] animate-fade-up bg-brew-950">
            <button
              type="button"
              className="absolute right-3 top-6 rounded-lg p-2 text-cream-100/70 hover:bg-white/5"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
            <SidebarContent admin={admin} onLogout={handleLogout} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-brew-900/10 bg-white/90 px-4 backdrop-blur-md lg:hidden">
          <button
            type="button"
            className="rounded-lg p-2 text-brew-900 hover:bg-cream-100"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
          >
            <MenuIcon className="h-6 w-6" />
          </button>
          <span className="font-display text-lg font-semibold">Admin console</span>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <Outlet context={context} />
        </main>
      </div>
    </div>
  );
}
