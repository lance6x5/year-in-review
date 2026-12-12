import { SAMPLES } from '../lib/samples.js';
import { getTemplate, cardTitle } from '../lib/templates.js';
import { getTheme } from '../lib/themes.js';
import CardCanvas from './CardCanvas.jsx';
import Icon, { PressedLeaf } from './Icon.jsx';
import ShareSiteButton from './ShareSiteButton.jsx';

const TAPES = ['', 'tape-sage', 'tape-mustard', 'tape-sky'];

export default function Landing({ onStart }) {
  const hero = SAMPLES[0];
  return (
    <div className="landing">
      <section className="hero" aria-labelledby="hero-heading">
        <div className="hero-copy">
          <h1 id="hero-heading" tabIndex={-1}>
            Make your own year in review
          </h1>
          <p className="lede">
            Turn the stats streaming apps don't track (your miles, books, trips, family firsts, career wins and hobbies) into a
            card worth keeping, in under two minutes.
          </p>
          <div className="actions">
            <a className="btn btn-primary btn-lg" href="#/make">
              Start your card <Icon name="arrowRight" size={20} />
            </a>
            <ShareSiteButton className="btn btn-ground btn-lg" />
          </div>
          <p className="hero-note small">Free, no account, and nothing is uploaded.</p>
          <ol className="steps-inline" aria-label="How it works">
            <li>Pick a template</li>
            <li>Fill in a few stats</li>
            <li>Choose a look</li>
            <li>Download or share</li>
          </ol>
        </div>
        <figure className="polaroid hero-art">
          <span className="tape" aria-hidden="true" />
          <CardCanvas card={hero} scale={0.4} label={`Example card: ${cardTitle(hero)}, 42 books finished`} />
          <figcaption className="caption">{cardTitle(hero)}, {hero.year}</figcaption>
        </figure>
      </section>

      <section aria-labelledby="gallery-heading">
        <div className="section-head">
          <h2 id="gallery-heading">Start from a page you like</h2>
          <p className="muted">Made-up examples. Each one opens in the maker with its template and look.</p>
        </div>
        <ul className="gallery">
          {SAMPLES.map((s, i) => (
            <li key={i} className="gallery-item">
              <figure className="polaroid">
                <span className={`tape ${TAPES[i % TAPES.length]}`} aria-hidden="true" />
                <CardCanvas card={s} scale={0.3} animate={false} />
                <figcaption className="caption">
                  {getTemplate(s.template).name} · {getTheme(s.theme).name}
                </figcaption>
              </figure>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => onStart({ ...s, format: 'story' })}
                aria-label={`Use this style: ${getTemplate(s.template).name}, ${getTheme(s.theme).name}`}
              >
                Use this style
              </button>
            </li>
          ))}
        </ul>
      </section>

      <div className="keepsakes">
        <section className="page privacy-card" aria-labelledby="privacy-heading">
          <span className="tape tape-left tape-sky" aria-hidden="true" />
          <PressedLeaf />
          <h2 id="privacy-heading">Private by design</h2>
          <ul>
            <li>
              <strong>No uploads.</strong> Your card is drawn on your device; your photo never leaves the browser.
            </li>
            <li>
              <strong>No accounts, no backend, no analytics on your content.</strong> Names, stats, photos and goals are never sent
              anywhere.
            </li>
            <li>
              <strong>One anonymous visit count.</strong> The only outside request is a page-load counter that receives no card data
              (and it is skipped when Do Not Track or Global Privacy Control is on).
            </li>
          </ul>
        </section>

        <section className="ticket goals-teaser" aria-labelledby="goals-teaser-heading">
          <h2 id="goals-teaser-heading">Then set goals for 2027</h2>
          <p>Turn this year's numbers into next year's goals and track your progress, saved on this device.</p>
          <a className="btn" href="#/goals">
            Set 2027 goals <Icon name="arrowRight" size={18} />
          </a>
        </section>
      </div>
    </div>
  );
}
