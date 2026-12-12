import { useRef, useState } from 'react';
import { buildBackup, parseBackup, mergeGoals } from '../lib/backup.js';
import { sanitizeCard } from '../lib/cardlink.js';
import { loadGoals, replaceGoals, resetAll } from '../lib/db.js';
import { downloadBlob } from '../lib/exporter.js';
import { newCard } from '../lib/templates.js';
import Icon from './Icon.jsx';

export default function DataPage({ card, setCard }) {
  const [status, setStatus] = useState('');
  const [mode, setMode] = useState('merge');
  const [confirming, setConfirming] = useState(false);
  const fileRef = useRef(null);
  const resetBtnRef = useRef(null);

  const onExport = async () => {
    try {
      const goals = await loadGoals();
      const data = buildBackup({ goals, draft: sanitizeCard(card) });
      const stamp = new Date().toISOString().slice(0, 10);
      downloadBlob(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), `yearglow-backup-${stamp}.json`);
      setStatus(`Exported ${goals.length} goal${goals.length === 1 ? '' : 's'} and your card draft.`);
    } catch (e) {
      setStatus(e?.message || 'The backup could not be made. Try again.');
    }
  };

  const onImport = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { goals, draft } = parseBackup(await file.text());
      const next = mode === 'replace' ? goals : mergeGoals(await loadGoals(), goals);
      await replaceGoals(next);
      if (draft) setCard(draft);
      setStatus(`Imported ${goals.length} goal${goals.length === 1 ? '' : 's'}${draft ? ' and a card draft' : ''}.`);
    } catch (err) {
      setStatus(err?.message ? `${err.message} Nothing was changed.` : 'That file could not be imported. Nothing was changed.');
    }
  };

  const onReset = async () => {
    await resetAll();
    setCard(newCard('fitness'));
    setConfirming(false);
    setStatus('All Yearglow data was deleted from this browser.');
    resetBtnRef.current?.focus();
  };

  return (
    <div className="data-page">
      <h1 tabIndex={-1}>Your data</h1>
      <p className="lede">
        Yearglow keeps everything in this browser: your card draft (text and numbers only) and your 2027 goals. Photos are never stored.
        Back up or move your data with a JSON file.
      </p>
      <p className="status" role="status" aria-live="polite">
        {status}
      </p>

      <div className="data-grid">
        <section className="page" aria-labelledby="export-heading">
          <span className="tape tape-sage" aria-hidden="true" />
          <h2 id="export-heading">Export</h2>
          <p className="small">Download a JSON backup of your goals and card draft.</p>
          <button type="button" className="btn btn-primary" onClick={onExport}>
            <Icon name="download" size={20} /> Export JSON
          </button>
        </section>

        <section className="page" aria-labelledby="import-heading">
          <span className="tape tape-sky" aria-hidden="true" />
          <h2 id="import-heading">Import</h2>
          <fieldset className="radio-row">
            <legend className="small">When importing goals</legend>
            <label className="check">
              <input type="radio" name="mode" value="merge" checked={mode === 'merge'} onChange={() => setMode('merge')} />
              <span>Merge with my current goals</span>
            </label>
            <label className="check">
              <input type="radio" name="mode" value="replace" checked={mode === 'replace'} onChange={() => setMode('replace')} />
              <span>Replace my current goals</span>
            </label>
          </fieldset>
          <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
            <Icon name="share" size={20} /> Import JSON…
          </button>
          <input ref={fileRef} hidden type="file" accept="application/json,.json" aria-label="Backup file" onChange={onImport} />
        </section>

        <section className="page panel-danger" aria-labelledby="reset-heading">
          <h2 id="reset-heading">Reset all data</h2>
          <p className="small">Deletes your goals and card draft from this browser. This can't be undone, so export a backup first.</p>
          {!confirming ? (
            <button ref={resetBtnRef} type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
              <Icon name="trash" size={20} /> Reset all data…
            </button>
          ) : (
            <div className="confirm" role="alertdialog" aria-labelledby="confirm-text">
              <p id="confirm-text">
                <strong>Delete all Yearglow data from this browser?</strong>
              </p>
              <div className="actions">
                <button type="button" className="btn btn-danger" onClick={onReset} autoFocus>
                  Delete all data
                </button>
                <button type="button" className="btn" onClick={() => setConfirming(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
