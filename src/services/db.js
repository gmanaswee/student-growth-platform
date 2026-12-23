import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key) : null;

export const TABLES = [
  'semesters', 'subjects', 'academic_items', 'goals',
  'milestones', 'tasks', 'timetable_slots', 'weekly_reviews',
];

const PAGE_SIZE = 1000;

function unwrap({ data, error }) {
  if (error) throw error;
  return data;
}

async function loadTable(table) {
  const rows = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const page = unwrap(await supabase
      .from(table)
      .select('*')
      .order('created_at', { ascending: true })
      .range(from, from + PAGE_SIZE - 1));
    rows.push(...page);
    if (page.length < PAGE_SIZE) break;
  }
  return rows;
}

export const loadAll = async () => {
  if (!supabase) throw new Error('Supabase is not configured.');
  const entries = await Promise.all(TABLES.map(async table => [table, await loadTable(table)]));
  return Object.fromEntries(entries);
};

export async function save(table, row) {
  if (!supabase) throw new Error('Supabase is not configured.');
  const query = row.id
    ? supabase.from(table).update(row).eq('id', row.id)
    : supabase.from(table).insert(row);
  return unwrap(await query.select().single());
}

export async function remove(table, id) {
  if (!supabase) throw new Error('Supabase is not configured.');
  return unwrap(await supabase.from(table).delete().eq('id', id));
}

export async function deleteAccount() {
  if (!supabase) throw new Error('Supabase is not configured.');
  unwrap(await supabase.rpc('delete_account'));
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}
