import List from '../components/List.jsx';
import { today, daysUntil, ratio, countdown } from '../utils/dates.js';

export default function Dashboard({ data, reload }) {
  const currentDate = today();
  const academicGoalIds = new Set(data.goals.filter(goal => goal.category === 'Academic').map(goal => goal.id));
  const academic = ratio([...data.academic_items, ...data.tasks.filter(task => task.area === 'academic')]);
  const personal = ratio([
    ...data.tasks.filter(task => task.area === 'personal'),
    ...data.milestones.filter(milestone => !academicGoalIds.has(milestone.goal_id)),
  ]);
  const top = data.tasks
    .filter(task => task.status === 'open' && task.due_date && task.due_date <= currentDate)
    .sort((a, b) => a.priority - b.priority || a.due_date.localeCompare(b.due_date))
    .slice(0, 3);
  const due = [...data.academic_items, ...data.milestones, ...data.goals.map(goal => ({ ...goal, due_date: goal.deadline }))]
    .filter(item => ['open', 'active'].includes(item.status) && item.due_date)
    .sort((a, b) => a.due_date.localeCompare(b.due_date))
    .slice(0, 5);
  const slots = data.timetable_slots
    .filter(slot => Number(slot.weekday) === new Date().getDay())
    .sort((a, b) => a.starts.localeCompare(b.starts));
  const week = data.tasks.filter(task => {
    if (!task.completed_at) return false;
    const completedDate = today(new Date(task.completed_at));
    const age = daysUntil(completedDate, currentDate);
    return age >= 0 && age < 7;
  });
  const Bar = ({ name, result, className }) => <section className={className}>
    <h2>{name}</h2><p className="big">{result.total ? `${Math.round(100 * result.done / result.total)}%` : 'No data'}</p>
    <progress value={result.done} max={result.total || 1} />
    <small>{result.done} of {result.total} recorded items done</small>
  </section>;

  return <>
    <h1>{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</h1>
    {!data.goals.length && <p className="empty">To start: add a semester and subject in Academics, add something you want to grow in Goals, then plan one task. Every step is optional.</p>}
    <div className="pair"><Bar name="Academic" result={academic} className="acad" /><Bar name="Personal growth" result={personal} className="grow" /></div>
    <p><small>Academic counts academic items and tasks. Personal counts personal tasks and non-academic milestones. Cancelled work is left out.</small></p>
    <h2>Focus for today</h2>
    <List table="tasks" rows={top} data={data} reload={reload} empty="Nothing due today. Choose from your backlog in Tasks if you like." />
    <div className="pair">
      <section><h2>Today’s schedule</h2>{slots.map(slot => <p key={slot.id}>{slot.starts.slice(0, 5)}–{slot.ends.slice(0, 5)} {slot.title}</p>)}{!slots.length && <p>No slots today.</p>}</section>
      <section><h2>Deadlines</h2>{due.map(item => <p key={`${item.id}-${item.due_date}`}>{item.title}: {countdown(item.due_date)}</p>)}{!due.length && <p>No deadlines set.</p>}</section>
    </div>
    <h2>Completed in the last 7 days: {week.length}</h2>
    {week.map(task => <p key={task.id}>{task.title}</p>)}
  </>;
}
