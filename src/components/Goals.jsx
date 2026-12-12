import { useEffect, useMemo, useRef, useState } from 'react';
import { TEMPLATES, getTemplate } from '../lib/templates.js';
import { GOAL_YEAR, normalizeGoal, progressPct, setProgress, suggestGoals, sortGoals, isDone, MAX_GOALS } from '../lib/goals.js';
import { loadGoals, saveGoal, deleteGoal } from '../lib/db.js';
import { formatNumber } from '../lib/countup.js';
import Icon, { PressedLeaf } from './Icon.jsx';

const fmt = (n) => formatNumber(n, Number.isInteger(n) ? 0 : 1);

function GoalRow({ goal, onChange, onDelete }) {
  const [value, setValue] = useState(String(goal.progress));
  useEffect(() => setValue(String(goal.progress)), [goal.progress]);
  const pct = progressPct(goal);
  const done = isDone(goal);
  const commit = (v) => onChange(setProgress(goal, v));
  const unit = goal.unit ? ` ${goal.unit}` : '';
  return (
    <li className={`goal ${done ? 'is-done' : ''}`}>
      <div className="goal-head">
        <strong>{goal.label}</strong>
        <span className="small muted num">
          {fmt(goal.progress)} / {fmt(goal.target)}
          {unit} · {pct}%
        </span>
        {done && <span className="stamp">Done!</span>}
      </div>
      <div className="bar" role="progressbar" aria-label={`${goal.label} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
        <span style={{ width: `${pct}%` }} />
      </div>
      <form
        className="goal-actions"
        onSubmit={(e) => {
          e.preventDefault();
          commit(value);
        }}
      >
        <label className="field field-sm">
          <span>Progress so far</span>
          <input type="text" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} onBlur={() => commit(value)} />
        </label>
        <button type="button" className="btn btn-sm" onClick={() => commit(goal.progress + 1)} aria-label={`Add 1 to ${goal.label}`}>
          <Icon name="plus" size={18} /> 1
        </button>
        <button type="button" className="btn btn-sm btn-quiet" onClick={() => onDelete(goal)} aria-label={`Delete goal ${goal.label}`}>
          <Icon name="trash" size={18} /> Delete
        </button>
      </form>
    </li>
  );
}

export default function Goals({ card }) {
  const [goals, setGoals] = useState(null);
  const [error, setError] = useState('');
  const [removed, setRemoved] = useState(null);
  const [form, setForm] = useState({ category: card.template, label: '', target: '', unit: '' });
  const labelRef = useRef(null);

  useEffect(() => {
    let alive = true;
    loadGoals().then((g) => alive && setGoals(sortGoals(g.map((x) => normalizeGoal(x)).filter(Boolean))));
    return () => {
      alive = false;
    };
  }, []);

  const suggestions = useMemo(() => {
    const existing = new Set((goals || []).map((g) => `${g.category}|${g.label}`));
    return suggestGoals(card).filter((s) => !existing.has(`${s.category}|${s.label}`));
  }, [card, goals]);

  const persist = async (goal) => {
    setError('');
    try {
      await saveGoal(goal);
      setGoals((gs) => sortGoals([...(gs || []).filter((g) => g.id !== goal.id), goal]));
      return true;
    } catch (e) {
      setError(e?.message || 'The goal could not be saved. Your browser storage may be full or turned off.');
      return false;
    }
  };

  const add = (raw) => {
    if ((goals || []).length >= MAX_GOALS) {
      setError(`You can track up to ${MAX_GOALS} goals. Delete one to add another.`);
      return;
    }
    const g = normalizeGoal({ ...raw, progress: 0, year: GOAL_YEAR });
    if (g) {
      setRemoved(null);
      persist(g);
    }
  };

  // Deleting is instant; the undo bar puts the goal back exactly as it was.
  const remove = async (goal) => {
    await deleteGoal(goal.id);
    setGoals((gs) => gs.filter((g) => g.id !== goal.id));
    setRemoved(goal);
  };
  const undoRemove = async () => {
    if (!removed) return;
    const g = removed;
    setRemoved(null);
    await persist(g);
  };

  const grouped = TEMPLATES.map((t) => ({ t, items: (goals || []).filter((g) => g.category === t.id) })).filter((x) => x.items.length);
  const doneCount = (goals || []).filter(isDone).length;

  return (
    <div className="goals-page">
      <h1 tabIndex={-1}>Your {GOAL_YEAR} goals</h1>
      <p className="lede">Set goals in the same categories as your cards and update your progress through the year. Saved only on this device.</p>

      <div className="goals-layout">
        <div className="goals-side">
          {suggestions.length > 0 && (
            <section className="page" aria-labelledby="suggest-heading">
              <span className="tape tape-sage" aria-hidden="true" />
              <h2 id="suggest-heading">From your {getTemplate(card.template).name.toLowerCase()} card</h2>
              <p className="small muted">This year's numbers plus 10%, rounded.</p>
              <ul className="suggestions">
                {suggestions.map((s) => (
                  <li key={s.label} className="ticket">
                    <span>
                      {s.label}
                      <br />
                      <span className="target num">{fmt(s.target)}</span>
                    </span>
                    <button type="button" className="btn btn-sm" onClick={() => add(s)} aria-label={`Add goal: ${s.label}, ${fmt(s.target)}`}>
                      <Icon name="plus" size={18} /> Add goal
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="page" aria-labelledby="add-goal-heading">
            <span className="tape tape-left tape-mustard" aria-hidden="true" />
            <h2 id="add-goal-heading">Add your own</h2>
            <form
              className="form-grid"
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                if (!form.label.trim()) {
                  setError('Give your goal a name, for example “Books finished”.');
                  labelRef.current?.focus();
                  return;
                }
                add(form);
                setForm((f) => ({ ...f, label: '', target: '', unit: '' }));
              }}
            >
              <label className="field field-sm">
                <span>Category</span>
                <select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  {TEMPLATES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Goal</span>
                <input
                  ref={labelRef}
                  type="text"
                  maxLength={80}
                  placeholder="e.g. Books finished"
                  value={form.label}
                  aria-invalid={error.startsWith('Give your goal') || undefined}
                  aria-describedby={error ? 'goal-error' : undefined}
                  onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                />
              </label>
              <label className="field field-sm">
                <span>Target</span>
                <input type="text" inputMode="decimal" placeholder="50" value={form.target} onChange={(e) => setForm((f) => ({ ...f, target: e.target.value }))} />
              </label>
              <label className="field field-sm">
                <span>
                  Unit <span className="muted">(optional)</span>
                </span>
                <input type="text" maxLength={24} placeholder="books" value={form.unit} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))} />
              </label>
              <div className="field-end">
                <button type="submit" className="btn btn-primary">
                  <Icon name="plus" size={20} /> Add goal
                </button>
              </div>
            </form>
            {error && (
              <p className="error" id="goal-error" role="alert">
                {error}
              </p>
            )}
          </section>
        </div>

        <div className="goals-main">
          <div className="undo-bar" role="status">
            {removed ? (
              <>
                <p>Deleted “{removed.label}”.</p>
                <button type="button" className="btn btn-sm btn-ground" onClick={undoRemove}>
                  <Icon name="undo" size={18} /> Undo
                </button>
              </>
            ) : (
              goals &&
              goals.length > 0 && (
                <p className="muted">
                  {goals.length} {goals.length === 1 ? 'goal' : 'goals'}
                  {doneCount ? `, ${doneCount} done` : ''}
                </p>
              )
            )}
          </div>

          {goals === null ? (
            <p className="muted">Opening your goals…</p>
          ) : goals.length === 0 ? (
            <section className="page empty-page" aria-labelledby="empty-goals-heading">
              <span className="tape tape-sky" aria-hidden="true" />
              <PressedLeaf />
              <h2 id="empty-goals-heading">Your {GOAL_YEAR} page is empty</h2>
              <p>
                Goals you add land here as progress strips you can update all year. Start from a suggestion, or add your own; they
                stay on this device.
              </p>
            </section>
          ) : (
            grouped.map(({ t, items }) => (
              <section key={t.id} className="goal-group" aria-labelledby={`goal-${t.id}`}>
                <h2 id={`goal-${t.id}`} className="divider-tab">
                  <Icon name={t.icon} size={22} /> {t.name}
                </h2>
                <div className="page">
                  <ul className="goal-list">
                    {items.map((g) => (
                      <GoalRow key={g.id} goal={g} onChange={persist} onDelete={remove} />
                    ))}
                  </ul>
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
