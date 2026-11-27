const LINKS = [
  ['', 'Home'],
  ['make', 'Make a card'],
  ['goals', '2027 goals'],
  ['data', 'Your data']
];

export default function Header({ page }) {
  return (
    <header className="app-header">
      <a href="#/" className="brand" aria-label="Yearglow home">
        <img src={`${import.meta.env.BASE_URL}logo.svg`} alt="Yearglow" width="165" height="40" />
      </a>
      <nav aria-label="Main">
        <ul className="nav">
          {LINKS.map(([id, label]) => (
            <li key={id || 'home'}>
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
