-- Progression des élèves : une ligne par leçon terminée.
create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_slug text not null,
  lesson_slug text not null,
  completed_at timestamptz not null default now(),
  primary key (user_id, course_slug, lesson_slug)
);

alter table public.lesson_progress enable row level security;

create policy "Lire sa progression" on public.lesson_progress
  for select using (auth.uid() = user_id);

create policy "Enregistrer sa progression" on public.lesson_progress
  for insert with check (auth.uid() = user_id);

create policy "Effacer sa progression" on public.lesson_progress
  for delete using (auth.uid() = user_id);

-- Accès aux formations : une ligne par élève et par formation ouverte.
create table if not exists public.course_access (
  user_id uuid not null references auth.users (id) on delete cascade,
  course_slug text not null,
  granted_at timestamptz not null default now(),
  primary key (user_id, course_slug)
);

alter table public.course_access enable row level security;

create policy "Voir ses formations" on public.course_access
  for select using (auth.uid() = user_id);

-- Droits explicites (les nouveaux projets Supabase n'exposent plus les tables automatiquement)
grant select, insert, update, delete on public.course_access to service_role;
grant select on public.course_access to authenticated;
grant select, insert, update, delete on public.lesson_progress to service_role, authenticated;
notify pgrst, 'reload schema';

-- Statut des formations : published (publié), preview, draft. Sans ligne : publiée.
create table if not exists public.course_status (
  course_slug text primary key,
  status text not null default 'published' check (status in ('published', 'preview', 'draft')),
  updated_at timestamptz not null default now()
);
alter table public.course_status enable row level security;
create policy "Lire les statuts" on public.course_status
  for select to authenticated using (true);
grant select, insert, update, delete on public.course_status to service_role;
grant select on public.course_status to authenticated;
notify pgrst, 'reload schema';

-- Demandes d'information des élèves sur les formations en preview
create table if not exists public.course_interest (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  email text not null,
  course_slug text not null,
  message text not null default '',
  created_at timestamptz not null default now()
);
alter table public.course_interest enable row level security;
grant select, insert, update, delete on public.course_interest to service_role;
notify pgrst, 'reload schema';
