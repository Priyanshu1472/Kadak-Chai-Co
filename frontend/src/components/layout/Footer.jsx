import { Link } from 'react-router-dom';
import Logo from '../ui/Logo.jsx';
import { BRAND_NAME, CAMPAIGN_TAG } from '../../utils/constants.js';
import { NAV_LINKS } from './navLinks.js';

export default function Footer() {
  return (
    <footer className="bg-brew-950 text-cream-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-sm leading-relaxed text-cream-100/60">
            Strong chai, stronger stories. Share the little moments that make your day with{' '}
            <span className="font-semibold text-chai-300">{CAMPAIGN_TAG}</span>.
          </p>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-cream-100/50">Campaign</h3>
          <ul className="mt-4 space-y-3 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-cream-100/80 transition-colors hover:text-chai-300">
                  {link.label}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/submit" className="text-cream-100/80 transition-colors hover:text-chai-300">
                Share your story
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold uppercase tracking-wider text-cream-100/50">Join the conversation</h3>
          {/* Smaller below lg: at 768px the 3-column footer is too narrow for text-4xl (caused page overflow). */}
          <p className="mt-4 font-display text-2xl font-semibold text-chai-300 lg:text-4xl">{CAMPAIGN_TAG}</p>
          <p className="mt-2 text-sm text-cream-100/60">Tag us and pour your story into the cup.</p>
        </div>
      </div>

      <div className="border-t border-cream-100/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-cream-100/50 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} {BRAND_NAME} All rights reserved.</p>
          <Link to="/admin/login" className="transition-colors hover:text-chai-300">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
