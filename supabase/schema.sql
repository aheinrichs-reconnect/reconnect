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
