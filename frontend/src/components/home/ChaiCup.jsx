// Illustrated cup of hot masala chai (pure SVG, no image files).
//
// Animations are defined in index.css (.chai-*) and only use transform,
// opacity and stroke-dashoffset, so they stay cheap. With
// "prefers-reduced-motion" the steam stays visible but does not move.
// Hovering the parent `.group` lifts the cup and brightens the steam.
import { useId } from 'react';

// Three main wisps plus two faint wide ones, each with its own timing
// so the steam never moves in sync.
const STEAM_WISPS = [
  { d: 'M178 176 C160 150 196 128 176 100 C158 74 192 54 178 26', width: 11, delay: '0s', duration: '6.5s' },
  { d: 'M202 172 C220 146 186 122 206 94 C224 68 190 46 204 18', width: 13, delay: '-2.2s', duration: '7.5s' },
  { d: 'M226 178 C244 152 212 132 230 106 C246 82 216 62 228 36', width: 10, delay: '-4.4s', duration: '7s' },
  { d: 'M190 180 C172 140 214 116 192 70', width: 22, delay: '-1.2s', duration: '8.5s', faint: true },
  { d: 'M216 180 C236 140 196 110 220 64', width: 20, delay: '-5s', duration: '9s', faint: true },
];

// Tiny spice specks floating on the chai surface.
const SPECKS = [
  [176, 196, 1.4], [192, 201, 1.1], [214, 193, 1.3], [228, 199, 1], [204, 205, 0.9], [166, 191, 0.9],
];

export default function ChaiCup({ className = '' }) {
  // Unique gradient ids so the SVG can safely appear more than once on a page.
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const id = (name) => `${name}-${uid}`;
  const url = (name) => `url(#${id(name)})`;

  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={id('glow')} cx="50%" cy="55%" r="50%">
          <stop offset="0" stopColor="#f2b35c" stopOpacity="0.55" />
          <stop offset="0.55" stopColor="#c97f1f" stopOpacity="0.18" />
          <stop offset="1" stopColor="#c97f1f" stopOpacity="0" />
        </radialGradient>

        {/* Cylindrical shading: light from the upper left */}
        <linearGradient id={id('cupBody')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e6d3b5" />
          <stop offset="0.22" stopColor="#fffaf1" />
          <stop offset="0.5" stopColor="#f8ecd9" />
          <stop offset="0.82" stopColor="#dcc4a0" />
          <stop offset="1" stopColor="#b8976c" />
        </linearGradient>
        <linearGradient id={id('cupShade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" stopColor="#5b3417" stopOpacity="0" />
          <stop offset="1" stopColor="#5b3417" stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={id('innerWall')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#d9c2a0" />
          <stop offset="0.5" stopColor="#f1e3cc" />
          <stop offset="1" stopColor="#c9ab82" />
        </linearGradient>

        {/* Milky chai: lighter in the middle, deeper at the edge */}
        <radialGradient id={id('chai')} cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor="#d79a5a" />
          <stop offset="0.55" stopColor="#b8763a" />
          <stop offset="1" stopColor="#7d4a20" />
        </radialGradient>

        <linearGradient id={id('saucer')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbf3e6" />
          <stop offset="1" stopColor="#d7c09d" />
        </linearGradient>
        <linearGradient id={id('saucerWell')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e8d7bc" />
          <stop offset="0.5" stopColor="#f6ead8" />
          <stop offset="1" stopColor="#d6bf9b" />
        </linearGradient>

        {/* Steam fades in just above the cup and fades out as it rises */}
        <linearGradient id={id('steam')} gradientUnits="userSpaceOnUse" x1="0" y1="185" x2="0" y2="15">
          <stop offset="0" stopColor="#fffaf1" stopOpacity="0" />
          <stop offset="0.18" stopColor="#fffaf1" stopOpacity="0.7" />
          <stop offset="0.6" stopColor="#fffaf1" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fffaf1" stopOpacity="0" />
        </linearGradient>

        <filter id={id('soft')} x="-50%" y="-20%" width="200%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id={id('shadow')} x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>

      {/* Warm light behind the cup */}
      <circle className="chai-glow" cx="200" cy="230" r="190" fill={url('glow')} />

      {/* Steam */}
      <g className="chai-steam" filter={url('soft')}>
        {STEAM_WISPS.map((wisp) => (
          <g
            key={wisp.d}
            className="chai-steam-wisp"
            style={{ animationDelay: wisp.delay, animationDuration: wisp.duration }}
          >
            <path
              className="chai-steam-path"
              d={wisp.d}
              fill="none"
              stroke={url('steam')}
              strokeWidth={wisp.width}
              strokeLinecap="round"
              opacity={wisp.faint ? 0.35 : 0.9}
              style={{ animationDelay: wisp.delay }}
            />
          </g>
        ))}
      </g>

      {/* Saucer with shadow */}
      <ellipse cx="200" cy="344" rx="150" ry="20" fill="#000" opacity="0.4" filter={url('shadow')} />
      <ellipse cx="200" cy="328" rx="152" ry="32" fill="#c2a47a" />
      <ellipse cx="200" cy="322" rx="152" ry="32" fill={url('saucer')} />
      <ellipse cx="200" cy="318" rx="104" ry="19" fill={url('saucerWell')} />

      {/* Garnish on the saucer: cardamom pods and a cinnamon stick */}
      <g opacity="0.95">
        <ellipse cx="96" cy="326" rx="11" ry="5.5" fill="#7d8b4e" transform="rotate(-18 96 326)" />
        <ellipse cx="94" cy="324" rx="6" ry="2" fill="#a4b26e" opacity="0.7" transform="rotate(-18 94 324)" />
        <ellipse cx="114" cy="334" rx="10" ry="5" fill="#6f7d43" transform="rotate(12 114 334)" />
        <rect x="282" y="322" width="54" height="9" rx="4.5" fill="#8a4b22" transform="rotate(-10 309 326)" />
        <rect x="284" y="323" width="50" height="3" rx="1.5" fill="#b06a35" transform="rotate(-10 309 326)" />
      </g>

      {/* Cup (lifts slightly on hover) */}
      <g className="chai-cup">
        <ellipse cx="204" cy="314" rx="74" ry="10" fill="#5b3417" opacity="0.3" />

        {/* Handle: soft shadow, then the handle itself */}
        <path d="M286 216 C338 208 346 284 274 288" fill="none" stroke="#5b3417" strokeOpacity="0.18" strokeWidth="17" strokeLinecap="round" transform="translate(3 5)" />
        <path d="M286 216 C338 208 346 284 274 288" fill="none" stroke="#efdfc4" strokeWidth="16" strokeLinecap="round" />
        <path d="M290 222 C330 218 334 276 280 280" fill="none" stroke="#fffaf1" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" />

        {/* Body */}
        <path d="M110 190 C112 250 128 296 158 310 Q200 322 242 310 C272 296 288 250 290 190 Z" fill={url('cupBody')} />
        <path d="M110 190 C112 250 128 296 158 310 Q200 322 242 310 C272 296 288 250 290 190 Z" fill={url('cupShade')} />

        {/* Brand band and name */}
        <path d="M116 232 Q200 254 284 232" fill="none" stroke="#c97f1f" strokeWidth="6" />
        <path d="M117 242 Q200 263 283 242" fill="none" stroke="#c97f1f" strokeOpacity="0.45" strokeWidth="1.5" />
        <text x="200" y="285" textAnchor="middle" fontSize="17" fontWeight="600" letterSpacing="5" fill="#5b3417" fillOpacity="0.8" style={{ fontFamily: 'var(--font-display)' }}>
          KADAK
        </text>

        {/* Glaze highlight */}
        <path d="M134 206 C136 246 146 280 164 298" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="9" strokeLinecap="round" />

        {/* Rim, inner wall and chai */}
        <ellipse cx="200" cy="190" rx="90" ry="20" fill="#fbf3e6" />
        <ellipse cx="200" cy="191" rx="84" ry="17" fill={url('innerWall')} />
        <ellipse cx="200" cy="196" rx="80" ry="14" fill={url('chai')} />
        {/* Thin "malai" ring where the milk meets the cup */}
        <ellipse cx="200" cy="196" rx="77" ry="12.5" fill="none" stroke="#f3d3a6" strokeOpacity="0.35" strokeWidth="1.5" />
        {SPECKS.map(([cx, cy, r]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#5b3417" opacity="0.55" />
        ))}
        {/* Light reflection on the tea surface */}
        <ellipse className="chai-shimmer" cx="180" cy="192" rx="32" ry="4" fill="#fff4e2" opacity="0.35" />
      </g>
    </svg>
  );
}
