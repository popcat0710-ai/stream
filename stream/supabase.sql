-- Supabase > SQL Editor 에 통째로 붙여넣고 Run
create table profiles (id uuid primary key references auth.users on delete cascade, role text not null default 'user');
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles(id) values (new.id); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();
create function is_admin() returns boolean language sql security definer stable set search_path = public as $$
select exists(select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create table titles (id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('series','short')),
  name text not null, description text, thumb_path text, created_at timestamptz default now());
create table videos (id uuid primary key default gen_random_uuid(), title_id uuid not null references titles on delete cascade,
  ep_no int not null default 1, name text not null, video_path text not null, created_at timestamptz default now());
create table reactions (user_id uuid default auth.uid() references auth.users on delete cascade,
  video_id uuid references videos on delete cascade, value smallint not null check (value in (1,-1)), primary key (user_id, video_id));

alter table profiles enable row level security;
alter table titles enable row level security;
alter table videos enable row level security;
alter table reactions enable row level security;
create policy "own profile" on profiles for select using (id = auth.uid());
create policy "read titles" on titles for select to authenticated using (true);
create policy "admin titles" on titles for all using (is_admin()) with check (is_admin());
create policy "read videos" on videos for select to authenticated using (true);
create policy "admin videos" on videos for all using (is_admin()) with check (is_admin());
create policy "read reactions" on reactions for select to authenticated using (true);
create policy "own reactions" on reactions for all using (user_id = auth.uid()) with check (user_id = auth.uid());

insert into storage.buckets (id, name, public) values ('media', 'media', true);
create policy "admin upload" on storage.objects for insert with check (bucket_id = 'media' and is_admin());

-- 가입 후, 내 계정을 관리자로 지정 (이메일 바꿔서 실행)
-- update profiles set role = 'admin' where id = (select id from auth.users where email = '내이메일@example.com');
