import { useState } from 'react';
import { Plus, Check, Pencil, Trash2 } from 'lucide-react';
import { SCHEMA, DAYS } from './schema.js';
import { save, remove } from '../services/db.js';
import { countdown } from '../utils/dates.js';
import { normalizeFieldValue, validateRow, hasTimeOverlap } from '../utils/validation.js';

export default function List({ table, rows, data, reload, empty }) {
  const [label, fields] = SCHEMA[table];
  const [form, setForm] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async fn => {
    setBusy(true);
    setErr('');
    try {
      await fn();
      const refreshed = await reload();
      if (refreshed !== false) setForm(null);
    } catch (error) {
      setErr(error.code === '23505' ? 'That already exists.' : error.message || 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  };

  const fresh = () => Object.fromEntries(fields.map(field => [
    field.key,
    field.def ?? (field.type === 'select'
      ? (Array.isArray(field.options?.[0]) ? field.options[0][0] : field.options?.[0] ?? '')
      : ''),
  ]));

  const submit = event => {
    event.preventDefault();
    const row = { ...(form.id && { id: form.id }) };
    try {
      for (const field of fields) {
        row[field.key] = normalizeFieldValue(field, form[field.key]);
      }
      const missing = fields.find(field => field.required && (row[field.key] === null || row[field.key] === ''));
      if (missing) throw new Error(`${missing.label} is required.`);

      if (table === 'tasks') {
        row.completed_at = row.status === 'done'
          ? (form.completed_at || new Date().toISOString())
          : null;
      }
      if (table === 'timetable_slots' && hasTimeOverlap(row, data.timetable_slots, form.id)) {
        throw new Error('This slot overlaps another timetable entry on the same day.');
      }
      if (table === 'tasks' && row.milestone_id) {
        const milestone = data.milestones.find(item => item.id === row.milestone_id);
        if (milestone && row.goal_id && milestone.goal_id !== row.goal_id) {
          throw new Error('The selected milestone belongs to a different goal.');
        }
        if (milestone && !row.goal_id) row.goal_id = milestone.goal_id;
      }
      validateRow(table, row);
      run(() => save(table, row));
    } catch (error) {
      setErr(error.message);
    }
  };

  const done = row => run(() => save(table, {
    id: row.id,
    status: 'done',
    ...(table === 'tasks' && { completed_at: new Date().toISOString() }),
  }));

  const meta = row => [
    row.weekday != null && `${DAYS[Number(row.weekday)] ?? 'Day'} ${row.starts?.slice(0, 5) ?? ''}–${row.ends?.slice(0, 5) ?? ''}`,
    row.category, row.area, row.kind, row.status,
    data.goals.find(goal => goal.id === (row.goal_id || row.parent_id))?.title,
    data.subjects.find(subject => subject.id === row.subject_id)?.name,
    (row.due_date || row.deadline) && (row.status === 'done' ? row.due_date || row.deadline : countdown(row.due_date || row.deadline)),
  ].filter(Boolean).join(', ');

  return <div>
    {err && <p className="error" role="alert">{err}</p>}
    {form ? (
      <form onSubmit={submit}>
        {fields.map(field => {
          const props = {
            value: form[field.key] ?? '',
            required: field.required,
            onChange: event => setForm(current => ({ ...current, [field.key]: event.target.value })),
          };
          let options = field.type === 'ref'
            ? data[field.table]
                .filter(item => item.id !== form.id && (!field.filter || field.filter(item)))
                .map(item => [item.id, item.title || item.name])
            : field.options?.map(option => Array.isArray(option) ? option : [option, option]);

          if (field.key === 'milestone_id' && form.goal_id) {
            options = options?.filter(([id]) => data.milestones.find(item => item.id === id)?.goal_id === form.goal_id);
          }
          return <label key={field.key}>{field.label}
            {options ? (
              <select {...props}>
                {field.type === 'ref' && <option value="">None</option>}
                {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
              </select>
            ) : field.type === 'area' ? <textarea {...props} /> : (
              <input type={field.type} min={field.type === 'number' ? 1 : undefined} {...props} />
            )}
          </label>;
        })}
        <button disabled={busy}>Save {label.toLowerCase()}</button>
        <button type="button" className="quiet" disabled={busy} onClick={() => { setForm(null); setErr(''); }}>Close</button>
      </form>
    ) : <button onClick={() => { setErr(''); setForm(fresh()); }}><Plus size={16} />Add {label.toLowerCase()}</button>}

    <ul>{rows.map(row => <li key={row.id}>
      <div><strong>{row.title || row.name || `Week of ${row.week_of}`}</strong><small>{meta(row)}</small></div>
      {row.status === 'open' && <button className="quiet" disabled={busy} aria-label="Mark done" onClick={() => done(row)}><Check size={16} /></button>}
      <button className="quiet" disabled={busy} aria-label="Edit" onClick={() => { setErr(''); setForm({ ...row }); }}><Pencil size={16} /></button>
      <button className="quiet" disabled={busy} aria-label="Delete" onClick={() => window.confirm('Delete this permanently?') && run(() => remove(table, row.id))}><Trash2 size={16} /></button>
    </li>)}</ul>
    {!rows.length && <p className="empty">{empty || `No ${label.toLowerCase()} yet. Add one when you’re ready.`}</p>}
  </div>;
}
