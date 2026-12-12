-- CreatorFlow Studio cloud persistence foundation
-- Apply only to the dedicated CreatorFlow Supabase project.
-- Browser access is authenticated and owner-scoped by RLS.

create table if not exists public.content_packs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  topic text not null check (char_length(topic) between 1 and 200),
  platform text not null check (platform in ('tiktok', 'instagram', 'youtube', 'facebook')),
  tone text not null check (tone in ('bold', 'friendly', 'educational', 'motivational')),
  brand_name text not null default '' check (char_length(brand_name) <= 60),
  target_audience text not null default '' check (char_length(target_audience) <= 100),
  outputs jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint content_packs_outputs_object check (jsonb_typeof(outputs) = 'object'),
  constraint content_packs_outputs_required check (
    outputs ?& array['hook', 'script', 'caption', 'cta', 'hashtags']
    and jsonb_typeof(outputs -> 'hook') = 'string'
    and jsonb_typeof(outputs -> 'script') = 'string'
    and jsonb_typeof(outputs -> 'caption') = 'string'
    and jsonb_typeof(outputs -> 'cta') = 'string'
    and jsonb_typeof(outputs -> 'hashtags') = 'string'
  )
);

create index if not exists content_packs_user_updated_idx
  on public.content_packs (user_id, updated_at desc);

alter table public.content_packs enable row level security;

grant select, insert, update, delete on public.content_packs to authenticated;
revoke all on public.content_packs from anon;

drop policy if exists "Users can read their own content packs" on public.content_packs;
create policy "Users can read their own content packs"
  on public.content_packs for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own content packs" on public.content_packs;
create policy "Users can create their own content packs"
  on public.content_packs for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own content packs" on public.content_packs;
create policy "Users can update their own content packs"
  on public.content_packs for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own content packs" on public.content_packs;
create policy "Users can delete their own content packs"
  on public.content_packs for delete to authenticated
  using ((select auth.uid()) = user_id);

create or replace function public.set_content_pack_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

revoke all on function public.set_content_pack_updated_at() from public, anon, authenticated;

drop trigger if exists set_content_pack_updated_at on public.content_packs;
create trigger set_content_pack_updated_at
  before update on public.content_packs
  for each row execute function public.set_content_pack_updated_at();
