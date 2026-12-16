-- Pinkik: схема базы для Supabase.
-- Открой Supabase > SQL Editor > New query, вставь файл целиком и нажми Run.

create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  handle text not null unique check (handle ~ '^[a-z0-9]{3,20}$'),
  name text not null default '' check (char_length(name) <= 24),
  status text not null default '' check (char_length(status) <= 60),
  about text not null default '' check (char_length(about) <= 300),
  banner text not null default '' check (char_length(banner) <= 80),
  av jsonb not null default '{"hair":0,"eyes":0,"bg":0}',
  photo text not null default '' check (char_length(photo) <= 120000),
  created_at timestamptz not null default now()
);

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  text text not null default '' check (char_length(text) <= 600),
  img text not null default '' check (char_length(img) <= 200000),
  at bigint not null
);

create table public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  by_id uuid not null references public.profiles(id) on delete cascade,
  primary key (post_id, by_id)
);

create table public.follows (
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  primary key (a, b),
  check (a <> b)
);

create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('heart','star','flower','cake','cloud','tea')),
  at bigint not null
);

create table public.chat (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  text text not null check (char_length(text) between 1 and 300),
  at bigint not null
);

create table public.blocks (
  a uuid not null references public.profiles(id) on delete cascade,
  b uuid not null references public.profiles(id) on delete cascade,
  primary key (a, b),
  check (a <> b)
);

create table public.reports (
  id text primary key,
  from_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('post','chat')),
  ref text not null,
  target uuid,
  text text not null default '' check (char_length(text) <= 240),
  reason text not null default '' check (char_length(reason) <= 40),
  at bigint not null,
  resolved boolean not null default false
);

-- Правила доступа (RLS). Читать может только вошедший пользователь.
alter table public.admins   enable row level security;
alter table public.profiles enable row level security;
alter table public.posts    enable row level security;
alter table public.likes    enable row level security;
alter table public.follows  enable row level security;
alter table public.gifts    enable row level security;
alter table public.chat     enable row level security;
alter table public.blocks   enable row level security;
alter table public.reports  enable row level security;

create policy "admins: read own" on public.admins for select to authenticated using (user_id = auth.uid());

create policy "profiles: read"   on public.profiles for select to authenticated using (true);
create policy "profiles: insert" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "profiles: update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "posts: read"   on public.posts for select to authenticated using (true);
create policy "posts: insert" on public.posts for insert to authenticated with check (from_id = auth.uid());
create policy "posts: delete" on public.posts for delete to authenticated using (from_id = auth.uid() or to_id = auth.uid() or public.is_admin());

create policy "likes: read"   on public.likes for select to authenticated using (true);
create policy "likes: insert" on public.likes for insert to authenticated with check (by_id = auth.uid());
create policy "likes: delete" on public.likes for delete to authenticated using (by_id = auth.uid());

create policy "follows: read"   on public.follows for select to authenticated using (true);
create policy "follows: insert" on public.follows for insert to authenticated with check (a = auth.uid());
create policy "follows: delete" on public.follows for delete to authenticated using (a = auth.uid());

create policy "gifts: read"   on public.gifts for select to authenticated using (true);
create policy "gifts: insert" on public.gifts for insert to authenticated with check (from_id = auth.uid());

create policy "chat: read"   on public.chat for select to authenticated using (true);
create policy "chat: insert" on public.chat for insert to authenticated with check (from_id = auth.uid());
create policy "chat: delete" on public.chat for delete to authenticated using (public.is_admin());

-- Чёрный список виден только участникам пары: тому, кто заблокировал, и тому, кого заблокировали.
create policy "blocks: read"   on public.blocks for select to authenticated using (a = auth.uid() or b = auth.uid());
create policy "blocks: insert" on public.blocks for insert to authenticated with check (a = auth.uid());
create policy "blocks: delete" on public.blocks for delete to authenticated using (a = auth.uid());

-- Жалобы: отправить может любой, читать и закрывать только администратор (автор видит свои).
create policy "reports: insert" on public.reports for insert to authenticated with check (from_id = auth.uid());
create policy "reports: read"   on public.reports for select to authenticated using (public.is_admin() or from_id = auth.uid());
create policy "reports: update" on public.reports for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "reports: delete" on public.reports for delete to authenticated using (public.is_admin());

-- Живые обновления (чат, лента, лайки).
alter publication supabase_realtime add table public.profiles, public.posts, public.likes, public.follows, public.gifts, public.chat, public.blocks, public.reports;

-- Общее пиксельное полотно 32x32. Один пиксель в минуту на человека (проверяет сама база).
create table public.pixels (
  x smallint not null check (x between 0 and 31),
  y smallint not null check (y between 0 and 31),
  c smallint not null check (c between 0 and 15),
  by_id uuid not null references public.profiles(id) on delete cascade,
  at bigint not null,
  primary key (x, y)
);
alter table public.pixels enable row level security;
create policy "pixels: read"   on public.pixels for select to authenticated using (true);
create policy "pixels: insert" on public.pixels for insert to authenticated with check (by_id = auth.uid());
create policy "pixels: update" on public.pixels for update to authenticated using (true) with check (by_id = auth.uid());

create or replace function public.pixel_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare now_ms bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
begin
  if exists (select 1 from public.pixels where by_id = auth.uid() and at > now_ms - 59000) then
    raise exception 'pixel_cooldown';
  end if;
  new.by_id := auth.uid();
  new.at := now_ms;
  return new;
end $$;
create trigger pixel_guard before insert or update on public.pixels for each row execute function public.pixel_guard();

alter publication supabase_realtime add table public.pixels;
