import { useCallback, useEffect, useRef, useState } from 'react';
import { useHashRoute, navigate, replaceRoute, useDebouncedEffect } from './hooks.js';
import { newCard } from './lib/templates.js';
import { decodeCard, sanitizeCard } from './lib/cardlink.js';
import { loadDraft, saveDraft } from './lib/db.js';
import { DEFAULT_CROP } from './lib/photo.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Landing from './components/Landing.jsx';
import Maker from './components/Maker.jsx';
import Goals from './components/Goals.jsx';
import DataPage from './components/DataPage.jsx';

function initialCard() {
  return sanitizeCard(loadDraft()) || newCard('fitness');
}

export default function App() {
  const route = useHashRoute();
  const [card, setCard] = useState(initialCard);
  // The photo lives only in memory: never stored, exported or put in links.
  const [photo, setPhoto] = useState(null);
  const [crop, setCrop] = useState(DEFAULT_CROP);
  const [linkNotice, setLinkNotice] = useState('');

  // #/edit/<data>: reopen a card from an edit link, then move to #/make.
  useEffect(() => {
    if (!route.startsWith('/edit/')) return;
    const decoded = decodeCard(route.slice('/edit/'.length));
    if (decoded) {
      setCard(decoded);
      setLinkNotice('Card loaded from your edit link. Add your photo again if you used one: photos are never stored in links.');
    } else {
      setLinkNotice('That edit link could not be read, so we started a fresh card.');
    }
    replaceRoute('/make');
  }, [route]);

  // Auto-save the draft (text fields only) to this browser.
  useDebouncedEffect(() => saveDraft(sanitizeCard(card)), [card], 500);

  // Move focus to the main heading on page change, for keyboard and screen reader users.
  const page = route.split('/')[1] || '';
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const h = document.querySelector('main h1');
    if (h) h.focus({ preventScroll: false });
    window.scrollTo?.(0, 0);
  }, [page]);

  const startFrom = useCallback((c) => {
    setCard(sanitizeCard(c) || newCard());
    navigate('/make');
  }, []);

  let view;
  if (page === 'make' || page === 'edit') {
    view = (
      <Maker
        card={card}
        setCard={setCard}
        photo={photo}
        setPhoto={setPhoto}
        crop={crop}
        setCrop={setCrop}
        notice={linkNotice}
        clearNotice={() => setLinkNotice('')}
      />
    );
  } else if (page === 'goals') {
    view = <Goals card={card} />;
  } else if (page === 'data') {
    view = <DataPage card={card} setCard={setCard} />;
  } else {
    view = <Landing onStart={startFrom} />;
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus(); }}>
        Skip to content
      </a>
      <Header page={page} />
      <main id="main" tabIndex={-1}>
        {view}
      </main>
      <Footer />
    </div>
  );
}
