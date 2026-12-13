-- Buyer Hunter CRM schema. Apply to CreatorFlow's dedicated Supabase project.
create table if not exists public.bh_prospects (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 company_name text not null, website text not null, canonical_domain text not null,
 description text not null default '', relevant_product text not null default '', fit_reason text not null default '',
 decision_maker_role text not null default '', contact_email text,
 contact_status text not null default 'unverified' check (contact_status in ('officially_published','independently_verified','contact_form_only','unverified','bounced_or_rejected')),
 contact_url text, source_url text not null, researched_at timestamptz not null default now(),
 category text not null check (category in ('acquisition_buyer','licensing_partner','white_label_partner','potential_customer','marketplace','agency')),
 score int not null default 0 check (score between 0 and 100), score_explanation text not null default '',
 priority text not null default 'low' check (priority in ('high','medium','low')),
 pipeline_stage text not null default 'discovered' check (pipeline_stage in ('discovered','researched','qualified','contact_verified','draft_prepared','approved','sent','replied','interested','negotiation','won','lost')),
 next_action text not null default '', notes text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(owner_id, canonical_domain)
);
create index if not exists bh_prospects_owner_priority_idx on public.bh_prospects(owner_id, priority, score desc);
create index if not exists bh_prospects_owner_stage_idx on public.bh_prospects(owner_id, pipeline_stage);
create table if not exists public.bh_sources (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 prospect_id uuid not null references public.bh_prospects(id) on delete cascade, source_url text not null,
 source_type text not null default 'official_website', source_note text not null default '', checked_at timestamptz not null default now()
);
create index if not exists bh_sources_prospect_idx on public.bh_sources(prospect_id);
create table if not exists public.bh_research_runs (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 query text not null default '', sources_searched text[] not null default '{}', discovered_count int not null default 0,
 saved_count int not null default 0, status text not null default 'completed' check (status in ('running','completed','partial','failed')),
 error text not null default '', started_at timestamptz not null default now(), finished_at timestamptz
);
create table if not exists public.bh_outreach_drafts (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 prospect_id uuid not null references public.bh_prospects(id) on delete cascade,
 channel text not null check (channel in ('gmail','contact_form','linkedin')), subject text not null default '', body text not null,
 status text not null default 'draft' check (status in ('draft','approved','sent','cancelled')), gmail_draft_id text,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 unique(owner_id, prospect_id, channel, status) deferrable initially immediate
);
create index if not exists bh_drafts_owner_idx on public.bh_outreach_drafts(owner_id, created_at desc);
create table if not exists public.bh_outreach_events (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 prospect_id uuid not null references public.bh_prospects(id) on delete cascade, draft_id uuid references public.bh_outreach_drafts(id) on delete set null,
 event_type text not null check (event_type in ('sent','reply_received','bounce','follow_up_due','meeting','offer_received','note')),
 channel text not null default 'manual', details text not null default '', occurred_at timestamptz not null default now()
);
create index if not exists bh_events_owner_idx on public.bh_outreach_events(owner_id, occurred_at desc);
create table if not exists public.bh_followups (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 prospect_id uuid not null references public.bh_prospects(id) on delete cascade, due_at timestamptz not null,
 note text not null default '', status text not null default 'open' check (status in ('open','done','cancelled')), created_at timestamptz not null default now()
);
create index if not exists bh_followups_due_idx on public.bh_followups(owner_id, status, due_at);
create table if not exists public.bh_sales (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references auth.users(id) on delete cascade,
 prospect_id uuid references public.bh_prospects(id) on delete set null, customer_name text not null,
 offer_type text not null check (offer_type in ('starter_pack','monthly_package','subscription','licensing','white_label','acquisition','other')),
 amount numeric(12,2) not null check (amount >= 0), currency text not null default 'USD',
 payment_status text not null default 'pending' check (payment_status in ('pending','confirmed','refunded','cancelled')),
 paid_at timestamptz, evidence_note text not null default '', created_at timestamptz not null default now()
);
create index if not exists bh_sales_owner_idx on public.bh_sales(owner_id, payment_status, paid_at desc);
do $$ declare t text; begin
 foreach t in array array['bh_prospects','bh_sources','bh_research_runs','bh_outreach_drafts','bh_outreach_events','bh_followups','bh_sales'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('grant select, insert, update, delete on public.%I to authenticated',t);
  execute format('revoke all on public.%I from anon',t);
  execute format('drop policy if exists owner_all on public.%I',t);
  execute format('create policy owner_all on public.%I for all to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id)',t);
 end loop;
end $$;
