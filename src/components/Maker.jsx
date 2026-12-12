import { useEffect, useMemo, useRef, useState } from 'react';
import { TEMPLATES, getTemplate, defaultValues, fieldLabel, MAX_CUSTOM, TEXT_LIMITS } from '../lib/templates.js';
import { THEMES } from '../lib/themes.js';
import { FORMATS, getFormat } from '../lib/formats.js';
import { cardFileName } from '../lib/render.js';
import { renderPng, renderAllZip, downloadBlob, shareOrDownload, canShareFiles, canCopyImage, copyImage } from '../lib/exporter.js';
import { suggestWords } from '../lib/words.js';
import { editLink } from '../lib/cardlink.js';
import { navigate } from '../hooks.js';
import CardCanvas from './CardCanvas.jsx';
import PhotoPicker from './PhotoPicker.jsx';
import Icon from './Icon.jsx';
import ShareSiteButton from './ShareSiteButton.jsx';

const STEPS = ['Template', 'Details', 'Style', 'Download & share'];
const SHORT = ['Template', 'Details', 'Style', 'Share'];
const PREVIEW_SCALE = { story: 0.5, square: 0.6, landscape: 0.6 };

function TemplateStep({ card, setCard }) {
  const choose = (id) =>
    setCard((c) => (c.template === id ? c : { ...c, template: id, values: defaultValues(id) }));
  return (
    <fieldset className="tiles">
      <legend>Pick a template</legend>
      {TEMPLATES.map((t) => (
        <label key={t.id} className={`tile ${card.template === t.id ? 'is-selected' : ''}`}>
          <input type="radio" name="template" value={t.id} checked={card.template === t.id} onChange={() => choose(t.id)} />
          <span className="tile-check" aria-hidden="true">
            <Icon name="check" size={16} />
          </span>
          <span className="tile-icon" aria-hidden="true">
            <Icon name={t.icon} size={22} />
          </span>
          <span className="tile-name">{t.name}</span>
          <span className="tile-hint">{t.blurb}</span>
        </label>
      ))}
    </fieldset>
  );
}

function DetailsStep({ card, setCard, photo, setPhoto, crop, setCrop }) {
  const t = getTemplate(card.template);
  const setField = (key, value) => setCard((c) => ({ ...c, values: { ...c.values, [key]: value } }));
  const setPair = (i, patch) =>
    setCard((c) => ({ ...c, custom: c.custom.map((p, j) => (j === i ? { ...p, ...patch } : p)) }));
  const addPair = () => setCard((c) => ({ ...c, custom: [...c.custom, { label: '', value: '' }].slice(0, MAX_CUSTOM) }));
  const removePair = (i) => setCard((c) => ({ ...c, custom: c.custom.filter((_, j) => j !== i) }));
  const [undo, setUndo] = useState(null);
  const [round, setRound] = useState(0);
  const ideas = useMemo(() => suggestWords(round, 5), [round]);
  // Keep what was there, so "Restore example values" and "Clear all values" can be undone.
  const remember = (message) => setUndo({ message, values: card.values, custom: card.custom });
  const restore = () => {
    remember('Example values restored.');
    setCard((c) => ({ ...c, values: defaultValues(c.template) }));
  };
  const clearAll = () => {
    remember('All values cleared.');
    setCard((c) => {
      const values = {};
      for (const f of getTemplate(c.template).fields) values[f.key] = f.kind === 'select' ? c.values[f.key] || f.default : '';
      return { ...c, values, custom: c.custom.map(() => ({ label: '', value: '' })) };
    });
  };
  const undoLast = () => {
    if (!undo) return;
    setCard((c) => ({ ...c, values: undo.values, custom: undo.custom }));
    setUndo(null);
  };

  return (
    <div className="details">
      <fieldset>
        <legend>About you</legend>
        <div className="form-grid">
          <label className="field">
            <span>Name or title</span>
            <input type="text" value={card.name} maxLength={TEXT_LIMITS.name} autoComplete="off" onChange={(e) => setCard((c) => ({ ...c, name: e.target.value }))} />
          </label>
          <label className="field field-sm">
            <span>Year</span>
            <input
              type="number"
              inputMode="numeric"
              min="1900"
              max="2100"
              value={card.year}
              onChange={(e) => setCard((c) => ({ ...c, year: e.target.value === '' ? '' : Number(e.target.value) }))}
              onBlur={(e) => {
                const y = Number.parseInt(e.target.value, 10);
                setCard((c) => ({ ...c, year: y >= 1900 && y <= 2100 ? y : 2026 }));
              }}
            />
          </label>
          <label className="field">
            <span>
              Word of the year <span className="muted">(optional)</span>
            </span>
            <input type="text" value={card.wordOfYear} maxLength={TEXT_LIMITS.wordOfYear} autoComplete="off" onChange={(e) => setCard((c) => ({ ...c, wordOfYear: e.target.value }))} />
          </label>
        </div>
        <div className="word-ideas" role="group" aria-label="Word of the year ideas">
          <span>Stuck for a word? Try</span>
          {ideas.map((w) => (
            <button
              key={w}
              type="button"
              className="word-chip"
              aria-pressed={card.wordOfYear === w}
              onClick={() => setCard((c) => ({ ...c, wordOfYear: c.wordOfYear === w ? '' : w }))}
            >
              {w}
            </button>
          ))}
          <button type="button" className="btn btn-sm btn-quiet" onClick={() => setRound((r) => r + 1)}>
            <Icon name="shuffle" size={18} /> More ideas
          </button>
        </div>
      </fieldset>

      <fieldset className="fieldset-rule">
        <legend>{t.name} stats</legend>
        {t.id === 'custom' ? (
          <div className="pairs">
            {card.custom.map((p, i) => (
              <div className="pair" key={i}>
                <label className="field">
                  <span>Stat {i + 1} label</span>
                  <input type="text" value={p.label} maxLength={TEXT_LIMITS.customLabel} onChange={(e) => setPair(i, { label: e.target.value })} />
                </label>
                <label className="field">
                  <span>Stat {i + 1} value</span>
                  <input type="text" value={p.value} maxLength={TEXT_LIMITS.customValue} onChange={(e) => setPair(i, { value: e.target.value })} />
                </label>
                <button type="button" className="btn btn-sm btn-quiet" onClick={() => removePair(i)} aria-label={`Remove stat ${i + 1}`}>
                  Remove
                </button>
              </div>
            ))}
            <button type="button" className="btn btn-sm" onClick={addPair} disabled={card.custom.length >= MAX_CUSTOM}>
              Add a stat ({card.custom.length}/{MAX_CUSTOM})
            </button>
          </div>
        ) : (
          <div className="form-grid">
            {t.fields.map((f) =>
              f.kind === 'select' ? (
                <label className="field field-sm" key={f.key}>
                  <span>{f.label}</span>
                  <select value={card.values[f.key] || f.default} onChange={(e) => setField(f.key, e.target.value)}>
                    {f.options.map(([v, l]) => (
                      <option key={v} value={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <label className={`field ${f.kind === 'number' ? 'field-sm' : ''}`} key={f.key}>
                  <span>{fieldLabel(f, card.values)}</span>
                  <input
                    type="text"
                    inputMode={f.kind === 'number' ? 'decimal' : undefined}
                    value={card.values[f.key] ?? ''}
                    maxLength={f.kind === 'number' ? TEXT_LIMITS.number : f.maxLength || TEXT_LIMITS.text}
                    autoComplete="off"
                    onChange={(e) => setField(f.key, e.target.value)}
                  />
                </label>
              )
            )}
          </div>
        )}
        <p className="hint">Leave a field empty to hide it on the card. Long text shrinks to fit.</p>
        <div className="actions">
          <button type="button" className="btn btn-sm btn-quiet" onClick={restore}>
            Restore example values
          </button>
          <button type="button" className="btn btn-sm btn-quiet" onClick={clearAll}>
            Clear all values
          </button>
        </div>
        <div className="undo-bar" role="status">
          {undo && (
            <>
              <p>{undo.message}</p>
              <button type="button" className="btn btn-sm" onClick={undoLast}>
                <Icon name="undo" size={18} /> Undo
              </button>
            </>
          )}
        </div>
      </fieldset>

      <PhotoPicker photo={photo} setPhoto={setPhoto} crop={crop} setCrop={setCrop} />
    </div>
  );
}

function StyleStep({ card, setCard }) {
  return (
    <div>
      <fieldset className="tiles tiles-themes">
        <legend>Pick a look</legend>
        {THEMES.map((th) => (
          <label key={th.id} className={`tile ${card.theme === th.id ? 'is-selected' : ''}`}>
            <input type="radio" name="theme" value={th.id} checked={card.theme === th.id} onChange={() => setCard((c) => ({ ...c, theme: th.id }))} />
            <span className="tile-check" aria-hidden="true">
              <Icon name="check" size={16} />
            </span>
            <span className="swatch" style={{ background: th.swatch }} aria-hidden="true" />
            <span className="tile-name">{th.name}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="tiles tiles-formats fieldset-rule">
        <legend>Size</legend>
        {FORMATS.map((f) => (
          <label key={f.id} className={`tile ${card.format === f.id ? 'is-selected' : ''}`}>
            <input type="radio" name="format" value={f.id} checked={card.format === f.id} onChange={() => setCard((c) => ({ ...c, format: f.id }))} />
            <span className="tile-check" aria-hidden="true">
              <Icon name="check" size={16} />
            </span>
            <span className={`format-shape format-${f.id}`} aria-hidden="true" />
            <span className="tile-name">{f.name}</span>
            <span className="tile-hint">{f.hint}</span>
          </label>
        ))}
      </fieldset>
      <label className="check">
        <input type="checkbox" checked={card.madeWith !== false} onChange={(e) => setCard((c) => ({ ...c, madeWith: e.target.checked }))} />
        <span>
          Show a small “Made with Yearglow” footer on the card <span className="muted">(optional, thanks for spreading the word!)</span>
        </span>
      </label>
    </div>
  );
}

function ShareStep({ card, photo, crop }) {
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState('');
  const ready = useRef({ key: '', blob: null });
  const shareSupported = useMemo(() => {
    try {
      return canShareFiles(navigator, new File([new Uint8Array(1)], 'test.png', { type: 'image/png' }));
    } catch {
      return false;
    }
  }, []);

  // Pre-render the PNG so the share sheet opens straight from the tap (some browsers require it).
  const key = JSON.stringify(card) + (photo ? `|p${crop.zoom},${crop.x},${crop.y}` : '');
  useEffect(() => {
    if (!shareSupported) return undefined;
    let cancelled = false;
    const t = setTimeout(() => {
      renderPng(card, { photo, crop })
        .then((blob) => {
          if (!cancelled) ready.current = { key, blob };
        })
        .catch(() => {});
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, shareSupported]);

  const getBlob = async () => (ready.current.key === key && ready.current.blob ? ready.current.blob : renderPng(card, { photo, crop }));
  const copySupported = useMemo(() => canCopyImage(), []);

  const run = async (working, fn) => {
    setBusy(true);
    setStatus(working);
    try {
      setStatus(await fn());
    } catch (e) {
      setStatus(e?.message || 'The image could not be made. Try again, or try a different size.');
    } finally {
      setBusy(false);
    }
  };

  const onDownload = () =>
    run('Drawing your card…', async () => {
      downloadBlob(await getBlob(), cardFileName(card));
      return `Downloaded ${cardFileName(card)}.`;
    });
  const onShare = () =>
    run('Drawing your card…', async () => {
      const result = await shareOrDownload(await getBlob(), cardFileName(card));
      return result === 'shared' ? 'Shared!' : result === 'cancelled' ? 'Share cancelled.' : 'Sharing is not available here, so the image was downloaded.';
    });
  const onCopy = () =>
    run('Copying your card…', async () => {
      await copyImage(getBlob());
      return 'Card copied. Paste it into a message or document.';
    });
  const onZip = () =>
    run('Drawing all three sizes…', async () => {
      const name = `yearglow-${card.year}-${card.template}-all-sizes.zip`;
      downloadBlob(await renderAllZip(card, { photo, crop }), name);
      return `Downloaded ${name} (story, square and landscape).`;
    });
  const onCopyLink = async () => {
    const url = editLink(card);
    setLink(url);
    try {
      await navigator.clipboard.writeText(url);
      setStatus('Edit link copied. Remember: anyone with it can see these stats.');
    } catch {
      setStatus('Copy the edit link from the box below.');
    }
  };

  const f = getFormat(card.format);
  return (
    <div className="share-step" aria-busy={busy}>
      <h2 className="step-title">Your card is ready</h2>
      <div className="actions export-actions">
        {shareSupported && (
          <button type="button" className="btn btn-primary" onClick={onShare} disabled={busy}>
            <Icon name="share" size={20} /> Share…
          </button>
        )}
        <button type="button" className={shareSupported ? 'btn' : 'btn btn-primary'} onClick={onDownload} disabled={busy}>
          <Icon name="download" size={20} /> Download PNG <span className="small">({f.width}×{f.height})</span>
        </button>
        {copySupported && (
          <button type="button" className="btn" onClick={onCopy} disabled={busy}>
            <Icon name="copy" size={20} /> Copy image
          </button>
        )}
        <button type="button" className="btn" onClick={onZip} disabled={busy}>
          <Icon name="box" size={20} /> All sizes (ZIP)
        </button>
      </div>
      <p className="status" role="status" aria-live="polite">
        {status}
      </p>

      <div className="share-keepsakes">
        <div className="ticket">
          <h3>Reopen and edit later</h3>
          <p className="small">
            Save an edit link that stores this card's text and numbers in the link itself (after the #, which isn't sent to any server).
            <strong> Anyone with the link can see those stats.</strong> Your photo is never included.
          </p>
          <button type="button" className="btn btn-sm" onClick={onCopyLink}>
            <Icon name="link" size={18} /> Copy edit link
          </button>
          {link && (
            <label className="field">
              <span className="visually-hidden">Edit link</span>
              <input type="text" readOnly value={link} onFocus={(e) => e.target.select()} />
            </label>
          )}
        </div>

        <div className="ticket">
          <h3>Tell a friend</h3>
          <p className="small">Share the Yearglow link: just the site address, with none of your data in it.</p>
          <ShareSiteButton className="btn btn-sm" />
        </div>

        <div className="ticket ticket-accent">
          <h3>Set goals for 2027</h3>
          <p className="small">Turn this year's numbers into next year's goals and track your progress through the year.</p>
          <button type="button" className="btn btn-sm" onClick={() => navigate('/goals')}>
            Set goals for 2027 <Icon name="arrowRight" size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Maker({ card, setCard, photo, setPhoto, crop, setCrop, notice, clearNotice }) {
  const [step, setStep] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const panelRef = useRef(null);
  const didMount = useRef(false);

  // Replay the count-up when the template, theme or size changes.
  useEffect(() => {
    setAnimKey((k) => k + 1);
  }, [card.template, card.theme, card.format]);

  // Move focus to the step heading when the step changes (not on first render).
  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      return;
    }
    panelRef.current?.querySelector('.step-heading')?.focus();
  }, [step]);

  const go = (i) => setStep(Math.max(0, Math.min(STEPS.length - 1, i)));
  const f = getFormat(card.format);

  return (
    <div className="maker">
      <div className="maker-head">
        <h1 id="maker-title" tabIndex={-1}>
          Make your card
        </h1>
        <p className="muted">Saved as you go, on this device only.</p>
        {notice && (
          <div className="notice" role="status">
            <p>{notice}</p>
            <button type="button" className="btn btn-sm btn-quiet" onClick={clearNotice}>
              Dismiss
            </button>
          </div>
        )}
      </div>
      <section className="maker-panel" ref={panelRef} aria-labelledby="maker-title">
        <ol className="stepper">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button type="button" className={i === step ? 'is-current' : ''} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
                <span className="step-num" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="step-label">{s}</span>
                <span className="step-label-short">{SHORT[i]}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="page maker-page">
          <h2 className="step-heading visually-hidden" tabIndex={-1}>
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </h2>
          <div className="step-body" key={step}>
            {step === 0 && <TemplateStep card={card} setCard={setCard} />}
            {step === 1 && <DetailsStep card={card} setCard={setCard} photo={photo} setPhoto={setPhoto} crop={crop} setCrop={setCrop} />}
            {step === 2 && <StyleStep card={card} setCard={setCard} />}
            {step === 3 && <ShareStep card={card} photo={photo} crop={crop} />}
          </div>
          <div className="step-nav">
            {step > 0 && (
              <button type="button" className="btn" onClick={() => go(step - 1)}>
                <Icon name="arrowLeft" size={20} /> Back
              </button>
            )}
            {step < STEPS.length - 1 && (
              <button type="button" className="btn btn-primary" onClick={() => go(step + 1)}>
                Next: <span className="step-label">{STEPS[step + 1]}</span>
                <span className="step-label-short">{SHORT[step + 1]}</span> <Icon name="arrowRight" size={20} />
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="maker-preview" aria-label="Live preview">
        <div className={`polaroid corners preview-frame preview-${f.id}${step === STEPS.length - 1 ? ' is-done' : ''}`}>
          <span className="tape tape-mustard" aria-hidden="true" />
          <CardCanvas card={card} photo={photo} crop={crop} scale={PREVIEW_SCALE[f.id]} animateKey={animKey} />
        </div>
        <div className="preview-bar">
          <span className="caption">
            {f.name} · {f.width}×{f.height}
          </span>
          <button type="button" className="btn btn-sm btn-ground" onClick={() => setAnimKey((k) => k + 1)}>
            <Icon name="replay" size={18} /> Replay count-up
          </button>
        </div>
      </section>
    </div>
  );
}
