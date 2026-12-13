drop policy if exists owner_all on public.bh_outreach_events;
create policy owner_all on public.bh_outreach_events for all to authenticated
using ((select auth.uid()) = owner_id
 and exists (select 1 from public.bh_prospects p where p.id = prospect_id and p.owner_id = (select auth.uid()))
 and (draft_id is null or exists (select 1 from public.bh_outreach_drafts d where d.id = draft_id and d.owner_id = (select auth.uid()))))
with check ((select auth.uid()) = owner_id
 and exists (select 1 from public.bh_prospects p where p.id = prospect_id and p.owner_id = (select auth.uid()))
 and (draft_id is null or exists (select 1 from public.bh_outreach_drafts d where d.id = draft_id and d.owner_id = (select auth.uid()))));
