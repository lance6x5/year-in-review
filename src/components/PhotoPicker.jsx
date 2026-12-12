import { useId, useRef, useState } from 'react';
import { loadPhoto, DEFAULT_CROP, MAX_ZOOM } from '../lib/photo.js';

/** Optional photo: picked from the device, kept in memory only, with crop/position controls. */
export default function PhotoPicker({ photo, setPhoto, crop, setCrop }) {
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const id = useId();

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      setPhoto(await loadPhoto(file));
      setCrop(DEFAULT_CROP);
    } catch (err) {
      setError(err?.message || 'That image could not be read.');
    }
  };

  const slider = (key, label, min, max, stepSize) => (
    <label className="field slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={stepSize} value={crop[key]} onChange={(e) => setCrop((c) => ({ ...c, [key]: Number(e.target.value) }))} />
    </label>
  );

  return (
    <fieldset className="fieldset-rule">
      <legend>
        Photo <span className="muted">(optional)</span>
      </legend>
      <p className="small muted">Your photo stays on this device. It isn't uploaded, saved, exported in backups or included in edit links.</p>
      <div className="actions">
        <button type="button" className="btn btn-sm" onClick={() => inputRef.current?.click()}>
          {photo ? 'Choose a different photo' : 'Choose a photo'}
        </button>
        <input id={id} ref={inputRef} hidden type="file" accept="image/*" aria-label="Photo file" onChange={onFile} />
        {photo && (
          <button type="button" className="btn btn-sm btn-quiet" onClick={() => setPhoto(null)}>
            Remove photo
          </button>
        )}
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {photo && (
        <div className="crop-controls">
          {slider('zoom', 'Zoom', 1, MAX_ZOOM, 0.05)}
          {slider('x', 'Left or right', -1, 1, 0.02)}
          {slider('y', 'Up or down', -1, 1, 0.02)}
          <button type="button" className="btn btn-sm btn-quiet" onClick={() => setCrop(DEFAULT_CROP)}>
            Reset crop
          </button>
        </div>
      )}
    </fieldset>
  );
}
