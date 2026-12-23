import { createRoot } from 'react-dom/client';
import { useEffect, useState, useCallback } from 'react';
import { Home, BookOpen, Target, ListChecks, CalendarDays, NotebookPen, Settings } from 'lucide-react';
import { supabase, loadAll, deleteAccount } from './services/db.js';
import List from './components/List.jsx';
import Dashboard from './pages/Dashboard.jsx';
import './styles/app.css';

const NAV = {
  Today: [Home], Academics: [BookOpen, 'academic_items', 'subjects', 'semesters'],
  Goals: [Target, 'goals', 'milestones'], Tasks: [ListChecks, 'tasks'],
  Timetable: [CalendarDays, 'timetable_slots'], Reviews: [NotebookPen, 'weekly_reviews'],
  Account: [Settings],
};
const HEAD = { academic_items: 'Assignments, exams and projects', subjects: 'Subjects', semesters: 'Semesters', goals: 'Goals', milestones: 'Milestones' };

function Auth() {
  const [join, setJoin] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async event => {
    event.preventDefault();
    setBusy(true);
    setMsg('Please wait…');
    try {
      const credentials = Object.fromEntries(new FormData(event.currentTarget));
      const { data, error } = await (join
        ? supabase.auth.signUp(credentials)
        : supabase.auth.signInWithPassword(credentials));
      if (error) throw error;
      setMsg(join && !data.session ? 'Check your email to confirm your account.' : '');
    } catch (error) {
      setMsg(error.message || 'Authentication failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  return <main className="auth"><h1>Build your future while managing your present.</h1>
    <form onSubmit={go}>
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete={join ? 'new-password' : 'current-password'} minLength="8" required /></label>
      <button disabled={busy}>{busy ? 'Please wait…' : join ? 'Create account' : 'Sign in'}</button>
      <button type="button" className="quiet" disabled={busy} onClick={() => { setJoin(!join); setMsg(''); }}>{join ? 'I have an account' : 'Create an account'}</button>
    </form><p role="status">{msg}</p>
  </main>;
}

function Account({ data }) {
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const exportData = () => {
    const payload = { exported_at: new Date().toISOString(), format_version: 1, data };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'student-growth-data.json';
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const removeAccount = async () => {
    const confirmation = window.prompt('This permanently deletes your account and records. Type DELETE to confirm.');
    if (confirmation !== 'DELETE') return;
    setBusy(true);
    setErr('');
    try { await deleteAccount(); }
    catch (error) { setErr(error.message || 'Account deletion failed.'); }
    finally { setBusy(false); }
  };
  return <><h1>Account</h1>
    <button onClick={exportData}>Export my data</button>
    <button className="quiet" onClick={() => supabase.auth.signOut()}>Sign out</button>
    <h2>Delete account</h2>
    <p>This permanently removes your sign-in and all your records. Export first if you want a copy.</p>
    <button className="danger" disabled={busy} onClick={removeAccount}>{busy ? 'Deleting…' : 'Delete my account'}</button>
    <p className="error" role="alert">{err}</p>
  </>;
}

function App() {
  const [user, setUser] = useState(undefined);
  const [data, setData] = useState(null);
  const [page, setPage] = useState('Today');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data: sessionData, error }) => {
      if (!active) return;
      if (error) setErr(error.message);
      setUser(sessionData?.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null);
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  const reload = useCallback(async () => {
    try {
      const next = await loadAll();
      setData(next);
      setErr('');
      return true;
    } catch (error) {
      setErr(error.message || 'Could not load your data.');
      return false;
    }
  }, []);

  useEffect(() => {
    setData(null);
    if (user) reload();
  }, [user?.id, reload]);

  useEffect(() => {
    if (!user) return undefined;
    let previousDay = new Date().toDateString();
    const interval = window.setInterval(() => {
      const currentDay = new Date().toDateString();
      if (currentDay !== previousDay) { previousDay = currentDay; reload(); }
    }, 60000);
    return () => window.clearInterval(interval);
  }, [user, reload]);

  if (!supabase) return <main className="auth"><h1>Connect Supabase</h1><p>Copy .env.example to .env.local, add your project URL and anon key, then restart. See README.md.</p></main>;
  if (user === undefined) return <main className="auth">Loading account…</main>;
  if (user === null) return <Auth />;
  if (!data) return <main className="auth">{err ? <><p className="error">{err}</p><button onClick={reload}>Try again</button></> : <p>Loading your data…</p>}</main>;

  const [, ...tables] = NAV[page];
  return <div className="shell"><nav aria-label="Main navigation">
    {Object.entries(NAV).map(([name, [Icon]]) => <button key={name} aria-current={name === page ? 'page' : undefined} onClick={() => setPage(name)}><Icon size={18} />{name}</button>)}
  </nav><main>
    {err && <p className="error" role="alert">{err}</p>}
    {page === 'Today' ? <Dashboard data={data} reload={reload} /> : page === 'Account' ? <Account data={data} /> : <>
      <h1>{page}</h1>
      {tables.map(table => <section key={table}>{HEAD[table] && <h2>{HEAD[table]}</h2>}<List table={table} rows={data[table]} data={data} reload={reload} /></section>)}
    </>}
  </main></div>;
}

createRoot(document.getElementById('root')).render(<App />);
