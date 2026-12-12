import { iconPath } from '../lib/icons.js';

/** Decorative line icon (same art as on the card). */
export default function Icon({ name, size = 24, className = '' }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d={iconPath(name)} />
    </svg>
  );
}

/** A pressed leaf, the kind kept between scrapbook pages. Decorative. */
export function PressedLeaf({ className = 'pressed-leaf' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path className="leaf-blade" d="M10 56C8 34 22 12 56 8c-2 30-20 48-46 48z" />
      <path className="leaf-vein" d="M10 56L44 20M22 44l-2-12M22 44l12 0M30 36l-1-11M30 36l11-1M38 28l0-8M38 28l8-1" />
    </svg>
  );
}
