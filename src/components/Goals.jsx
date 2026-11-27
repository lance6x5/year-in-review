import { useEffect, useMemo, useState } from 'react';
import { TEMPLATES, getTemplate } from '../lib/templates.js';
import { GOAL_YEAR, normalizeGoal, progressPct, setProgress, suggestGoals, sortGoals, isDone, MAX_GOALS } from '../lib/goals.js';
import { loadGoals, saveGoal, deleteGoal } from '../lib/db.js';
import { formatNumber } from '../lib/countup.js';
import Icon from './Icon.jsx';

const fmt = (n) => formatNumber(n, Number.isInteger(n) ? 0 : 1);

function GoalRow({ goal, onChange, onDelete }) {
  const [value, setValue] = useState(String(goal.progress));
  useEffect(() => setValue(String(goal.progress)), [goal.progress]);
  const pct = progressPct(goal);
  const commit = (v) => onChange(setProgress(goal, v));
  const unit = goal.unit ? ` ${goal.unit}` : '';
  return (
    <li className={`goal ${isDone(goal) ? 'is-done' : ''}`}>
      <div className="goal-head">
        <strong>{goal.label}</strong>
        <span className="small muted">
          {fmt(goal.progress)} / {fmt(goal.target)}
          {unit} · {pct}%{isDone(goal) ? ' · done!' : ''}
        </span>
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
          +1
        </button>
        <button type="button" className="btn btn-sm btn-quiet" onClick={() => onDelete(goal)} aria-label={`Delete goal ${goal.label}`}>
          Delete
        </button>
      </form>
    </li>
  );
}

export default function Goals({ card }) {
  const [goals, setGoals] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ category: card.template, label: '', target: '', unit: '' });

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
    } catch (e) {
      setError(e?.message || 'Could not save the goal.');
    }
  };

  const add = (raw) => {
    if ((goals || []).length >= MAX_GOALS) {
      setError(`You can track up to ${MAX_GOALS} goals.`);
      return;
    }
    const g = normalizeGoal({ ...raw, progress: 0, year: GOAL_YEAR });
    if (g) persist(g);
  };

  const remove = async (goal) => {
    await deleteGoal(goal.id);
    setGoals((gs) => gs.filter((g) => g.id !== goal.id));
  };

  const grouped = TEMPLATES.map((t) => ({ t, items: (goals || []).filter((g) => g.category === t.id) })).filter((x) => x.items.length);

  return (
    <div className="goals-page">
      <h1 tabIndex={-1}>Your {GOAL_YEAR} goals</h1>
      <p className="lede">Set goals in the same categories as your cards and update your progress through the year. Saved only on this device.</p>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {suggestions.length > 0 && (
        <section className="panel panel-accent" aria-labelledby="suggest-heading">
          <h2 id="suggest-heading">Suggested from your {getTemplate(card.template).name.toLowerCase()} card</h2>
          <p className="small">This year's numbers plus 10%, rounded.</p>
          <ul className="suggestions">
            {suggestions.map((s) => (
              <li key={s.label}>
                <span>
                  {s.label}: <strong>{fmt(s.target)}</strong>
                </span>
                <button type="button" className="btn btn-sm" onClick={() => add(s)}>
                  Add goal
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="panel" aria-labelledby="add-goal-heading">
        <h2 id="add-goal-heading">Add a goal</h2>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault();
            if (!form.label.trim()) {
              setError('Give your goal a name.');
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
            <input type="text" maxLength={80} placeholder="e.g. Books finished" value={form.label} onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))} />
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
              Add goal
            </button>
          </div>
        </form>
      </section>

      {goals === null ? (
        <p className="muted">Loading…</p>
      ) : goals.length === 0 ? (
        <p className="muted">No goals yet. Add one above, or start from a card's suggestions.</p>
      ) : (
        grouped.map(({ t, items }) => (
          <section key={t.id} className="goal-group" aria-labelledby={`goal-${t.id}`}>
            <h2 id={`goal-${t.id}`}>
              <Icon name={t.icon} size={22} /> {t.name}
            </h2>
            <ul className="goal-list">
              {items.map((g) => (
                <GoalRow key={g.id} goal={g} onChange={persist} onDelete={remove} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
