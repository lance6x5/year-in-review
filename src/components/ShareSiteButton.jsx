import { useState } from 'react';
import { SITE_URL } from '../lib/cardlink.js';

/** Share the site URL itself (no personal data in it): OS share sheet or copy to clipboard. */
export default function ShareSiteButton({ className = 'btn' }) {
  const [msg, setMsg] = useState('');
  const onClick = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Yearglow — make your own year in review', url: SITE_URL });
        return;
      }
      await navigator.clipboard.writeText(SITE_URL);
      setMsg('Link copied!');
    } catch (e) {
      if (e?.name === 'AbortError') return;
      setMsg(`Copy this link: ${SITE_URL}`);
    }
  };
  return (
    <span className="share-site">
      <button type="button" className={className} onClick={onClick}>
        Share Yearglow
      </button>
      <span className="small muted" role="status">
        {msg}
      </span>
    </span>
  );
}
