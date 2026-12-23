create table profiles(id uuid primary key default gen_random_uuid(), user_id uuid not null unique default auth.uid() references auth.users on delete cascade, name text);
create table semesters(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null, start_date date, end_date date check(end_date>=start_date), unique(id,user_id), unique(user_id,name));
create table subjects(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null, semester_id uuid, unique(id,user_id),
 foreign key(semester_id,user_id) references semesters(id,user_id) on delete set null(semester_id));
create table academic_items(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
 title text not null, kind text not null default 'assignment' check(kind in('assignment','exam','practical','project')), subject_id uuid, due_date date, priority int not null default 2 check(priority between 1 and 4),
 status text not null default 'open' check(status in('open','done','cancelled')), notes text, link text,
 foreign key(subject_id,user_id) references subjects(id,user_id) on delete set null(subject_id));
create table goals(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
 title text not null, category text not null default 'Personal growth', horizon text not null default 'open' check(horizon in('open','yearly','monthly')),
 parent_id uuid, description text, why text, success text, start_date date default current_date, deadline date,
 status text not null default 'active' check(status in('active','paused','done','cancelled')), notes text, unique(id,user_id), check(parent_id is null or parent_id <> id),
 foreign key(parent_id,user_id) references goals(id,user_id) on delete set null(parent_id));
create table milestones(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
 title text not null, goal_id uuid not null, due_date date, status text not null default 'open' check(status in('open','done','cancelled')), unique(id,user_id),
 foreign key(goal_id,user_id) references goals(id,user_id) on delete cascade);
create table tasks(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
 title text not null, area text not null default 'personal' check(area in('academic','personal')), priority int not null default 2 check(priority between 1 and 4),
 due_date date, minutes int check(minutes>0), subject_id uuid, goal_id uuid, milestone_id uuid,
 status text not null default 'open' check(status in('open','done','cancelled')), completed_at timestamptz,
 foreign key(subject_id,user_id) references subjects(id,user_id) on delete set null(subject_id),
 foreign key(goal_id,user_id) references goals(id,user_id) on delete set null(goal_id),
 foreign key(milestone_id,user_id) references milestones(id,user_id) on delete set null(milestone_id));
create table timetable_slots(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
 title text not null, weekday int not null check(weekday between 0 and 6), starts time not null, ends time not null check(ends>starts), kind text not null default 'class' check(kind in('class','lab','break','lunch','travel','personal')));
create table habits(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade, title text not null);
create table progress_logs(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade, note text not null, log_date date not null default current_date);
create table weekly_reviews(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references auth.users on delete cascade,
 week_of date not null, completed text, unfinished text, changes text, unique(user_id,week_of));

create function touch() returns trigger language plpgsql as $$begin new.updated_at=now();return new;end$$;
do $$declare t text;begin
 foreach t in array array['profiles','semesters','subjects','academic_items','goals','milestones','tasks','timetable_slots','habits','progress_logs','weekly_reviews'] loop
  execute format('alter table %I add created_at timestamptz not null default now(), add updated_at timestamptz not null default now()',t);
  execute format('create trigger touch before update on %I for each row execute function touch()',t);
  execute format('create index on %I(user_id)',t);
  execute format('alter table %I enable row level security',t);
  execute format('create policy own on %I for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid())',t);
 end loop;end$$;

-- Index common foreign-key and dashboard lookup paths.
create index on subjects(user_id, semester_id);
create index on academic_items(user_id, subject_id, due_date);
create index on goals(user_id, parent_id);
create index on milestones(user_id, goal_id, due_date);
create index on tasks(user_id, due_date, status);
create index on tasks(user_id, goal_id);
create index on tasks(user_id, milestone_id);
create index on timetable_slots(user_id, weekday, starts);

-- Only the signed-in user may delete their own auth record. Cascading foreign keys remove their app data.
create function public.delete_account() returns void
language sql security definer set search_path=''
as $$ delete from auth.users where id = auth.uid() $$;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
