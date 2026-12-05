import { Link } from 'react-router-dom';
import { CupIcon } from './Icons.jsx';
import { BRAND_NAME } from '../../utils/constants.js';

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5" aria-label={`${BRAND_NAME} home`}>
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-chai-400 to-chai-600 text-white shadow-md shadow-chai-500/30 transition-transform group-hover:-rotate-6">
        <CupIcon className="h-5 w-5" />
      </span>
      <span className={`font-display text-xl font-semibold tracking-tight ${light ? 'text-cream-50' : 'text-brew-900'}`}>
        Kadak Chai <span className="text-chai-500">Co.</span>
      </span>
    </Link>
  );
}
