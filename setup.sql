begin;
create table public.shelves (
 owner uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 items jsonb not null default '[]'::jsonb check (jsonb_typeof(items)='array'),
 version bigint not null default 0
);
alter table public.shelves enable row level security;
revoke all on public.shelves from public, anon, authenticated;
grant select,insert,update on public.shelves to authenticated;
create policy own_shelf on public.shelves for all to authenticated
 using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
commit;
