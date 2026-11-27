import FeedbackMenu from './FeedbackMenu.jsx';
import VisitCounter from './VisitCounter.jsx';
import StudioCredit from './StudioCredit.jsx';
import { APP_VERSION } from '../lib/feedback.js';

export default function Footer() {
  return (
    <footer className="app-footer">
      <FeedbackMenu version={APP_VERSION} />
      <p className="small">
        Your cards, stats, photos and goals stay in this browser. No uploads, no accounts, no analytics on your content;
        the only outside request is one anonymous visit count.
      </p>
      <p className="app-version small">Yearglow v{APP_VERSION}</p>
      <VisitCounter />
      <StudioCredit />
    </footer>
  );
}
