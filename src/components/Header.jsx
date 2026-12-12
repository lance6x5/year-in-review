const LINKS = [
  ['make', 'Make a card'],
  ['goals', '2027 goals'],
  ['data', 'Your data']
];

/** Yearglow mark: a little polaroid of a rising sun, taped down. */
export function BrandMark({ className = 'brand-mark' }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <g transform="rotate(-6 20 21)">
        <rect className="brand-frame" x="8" y="7" width="24" height="29" rx="1" />
        <rect className="brand-sky" x="11" y="10" width="18" height="17" />
        <path className="brand-sun" d="M14 27a6 6 0 0 1 12 0z" />
      </g>
      <rect className="brand-tape" x="14" y="3" width="13" height="6" transform="rotate(5 20 6)" />
    </svg>
  );
}

export default function Header({ page }) {
  return (
    <header className="app-header">
      <a href="#/" className="brand" aria-label="Yearglow home">
        <BrandMark />
        <span className="brand-name" aria-hidden="true">
          Yearglow
        </span>
      </a>
      <nav aria-label="Main">
        <ul className="nav">
          {LINKS.map(([id, label]) => (
            <li key={id}>
              <a href={`#/${id}`} aria-current={page === id || (id === 'make' && page === 'edit') ? 'page' : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
