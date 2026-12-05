import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../ui/Logo.jsx';
import Button from '../ui/Button.jsx';
import { CloseIcon, MenuIcon, PenIcon } from '../ui/Icons.jsx';
import { NAV_LINKS } from './navLinks.js';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Close the mobile menu whenever the route or hash changes.
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.hash]);

  // Add a shadow once the page is scrolled.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-all duration-300 ${
        scrolled || menuOpen
          ? 'border-brew-900/10 bg-cream-50/90 shadow-sm backdrop-blur-md'
          : 'border-transparent bg-cream-50/0'
      }`}
    >
      <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Main">
        <Logo />

        <div className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-medium text-brew-800 transition-colors hover:text-chai-600"
            >
              {link.label}
            </Link>
          ))}
          <Button to="/submit" size="sm">
            <PenIcon className="h-4 w-4" />
            Share your story
          </Button>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-brew-900 hover:bg-cream-200/60 md:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
      </nav>

      {menuOpen && (
        <div id="mobile-menu" className="animate-fade-up border-t border-brew-900/10 px-4 pb-6 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="rounded-lg px-3 py-3 font-medium text-brew-800 hover:bg-cream-200/60"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <Button to="/submit" fullWidth className="mt-4">
            <PenIcon className="h-4 w-4" />
            Share your story
          </Button>
        </div>
      )}
    </header>
  );
}
