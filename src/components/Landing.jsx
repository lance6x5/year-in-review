import { SAMPLES } from '../lib/samples.js';
import { TEMPLATES, getTemplate } from '../lib/templates.js';
import { getTheme } from '../lib/themes.js';
import CardCanvas from './CardCanvas.jsx';
import Icon from './Icon.jsx';
import ShareSiteButton from './ShareSiteButton.jsx';

export default function Landing({ onStart }) {
  return (
    <div className="landing">
      <section className="hero-block">
        <div className="hero-copy">
          <p className="eyebrow">Free · No account · Nothing uploaded</p>
          <h1 tabIndex={-1}>Make your own year in review</h1>
          <p className="lede">
            Turn the stats streaming apps don't track (your miles, books, trips, family firsts, career wins and hobbies)
            into a bold, shareable card in under two minutes.
          </p>
          <div className="actions">
            <a className="btn btn-primary btn-lg" href="#/make">
              Make your own
            </a>
            <ShareSiteButton />
          </div>
          <ol className="steps-inline">
            <li>Pick a template</li>
            <li>Fill in a few stats</li>
            <li>Choose a theme</li>
            <li>Download or share</li>
          </ol>
        </div>
        <div className="hero-art">
          <CardCanvas card={SAMPLES[0]} scale={0.4} label="Example card: Maya's year in books, 42 books finished" />
        </div>
      </section>

      <section className="privacy-card" aria-labelledby="privacy-heading">
        <h2 id="privacy-heading">Private by design</h2>
        <ul>
          <li>
            <strong>No uploads.</strong> Your card is drawn on your device; your photo never leaves the browser.
          </li>
          <li>
            <strong>No accounts, no backend, no analytics on your content.</strong> Names, stats, photos and goals are never sent anywhere.
          </li>
          <li>
            <strong>One anonymous visit count.</strong> The only outside request is a page-load counter that receives no card data
            (and it is skipped when Do Not Track or Global Privacy Control is on).
          </li>
        </ul>
      </section>

      <section aria-labelledby="templates-heading">
        <h2 id="templates-heading">Templates for every kind of year</h2>
        <ul className="template-list">
          {TEMPLATES.map((t) => (
            <li key={t.id}>
              <Icon name={t.icon} size={22} />
              <span>
                <strong>{t.name}</strong>
                <span className="small muted"> — {t.blurb}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="gallery-heading">
        <h2 id="gallery-heading">Example gallery</h2>
        <p className="muted">Sample cards with made-up data. Pick one to start from its template and theme.</p>
        <ul className="gallery">
          {SAMPLES.map((s, i) => (
            <li key={i} className="gallery-item">
              <CardCanvas card={s} scale={0.3} animate={false} />
              <div className="gallery-meta">
                <span className="small">
                  {getTemplate(s.template).name} · {getTheme(s.theme).name}
                </span>
                <button type="button" className="btn btn-sm" onClick={() => onStart({ ...s, format: 'story' })}>
                  Use this style
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="goals-teaser" aria-labelledby="goals-teaser-heading">
        <h2 id="goals-teaser-heading">Then set goals for 2027</h2>
        <p>
          After your card is made, turn this year's numbers into next year's goals and track your progress, saved on this device.
        </p>
        <a className="btn" href="#/goals">
          Set 2027 goals
        </a>
      </section>
    </div>
  );
}
