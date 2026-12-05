import { useEffect, useRef, useState } from 'react';
import { CheckIcon, ShareIcon } from './Icons.jsx';
import { shareLink } from '../../utils/share.js';

const TONES = {
  // On light cards / pages
  light: 'bg-brew-900 text-cream-50 hover:bg-brew-800',
  // On dark cards
  dark: 'bg-cream-50 text-brew-900 hover:bg-white',
};

/**
 * Shares one story URL: native share sheet when available, otherwise copies
 * the link and shows "Link copied!".
 */
export default function ShareButton({ url, title, text, label = 'Share', accessibleName, tone = 'light', className = '' }) {
  const [result, setResult] = useState('idle'); // idle | copied | failed
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleClick() {
    const outcome = await shareLink({ url, title, text });
    if (outcome !== 'copied' && outcome !== 'failed') return;
    setResult(outcome);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setResult('idle'), 2500);
  }

  const visibleText = result === 'copied' ? 'Link copied!' : result === 'failed' ? "Couldn't copy" : label;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label={accessibleName}
        title={result === 'failed' ? url : undefined}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chai-500 ${TONES[tone]} ${className}`}
      >
        {result === 'copied' ? <CheckIcon className="h-4 w-4" /> : <ShareIcon className="h-4 w-4" />}
        <span>{visibleText}</span>
      </button>
      {/* Announced to screen readers; visually the button text changes. */}
      <span role="status" className="sr-only">
        {result === 'copied' ? 'Link copied!' : result === 'failed' ? `Couldn't copy the link. The link is ${url}` : ''}
      </span>
    </>
  );
}
