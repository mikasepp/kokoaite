-- Kokoaite 0.10.2. Run after 0.10.1.3.
begin;
alter table ko010.sharing add column if not exists notice_id uuid not null default gen_random_uuid();
alter table ko010.sharing add column if not exists shared_at timestamptz not null default now();
alter table ko010.profiles add column if not exists tips_enabled boolean not null default true;
create table if not exists ko010.tips(
 id uuid primary key default gen_random_uuid(),
 sender uuid not null references ko010.profiles(pid) on delete cascade,
 recipient uuid not null references ko010.profiles(pid) on delete cascade,
 title text not null check(length(trim(title)) between 1 and 300),
 author text not null check(length(author)<=240), isbn text not null check(isbn='' or isbn ~ '^97[89][0-9]{10}$'),
 note text not null check(length(note)<=300), sent timestamptz not null default now(), seen boolean not null default false,
 check(sender<>recipient));
create index if not exists tips_to on ko010.tips(recipient,sent);
create table if not exists ko010.seen_shelves(
 viewer uuid references ko010.profiles(pid) on delete cascade,
 pid uuid, shelf text, primary key(viewer,pid,shelf),
 foreign key(pid,shelf) references ko010.sharing on delete cascade);
alter table ko010.tips enable row level security;
alter table ko010.seen_shelves enable row level security;
revoke all on ko010.tips,ko010.seen_shelves from public,anon,authenticated;

create or replace function ko010.clear_tips() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from ko010.tips where (sender,recipient) in ((old.sender,old.recipient),(old.recipient,old.sender));
 delete from ko010.seen_shelves where (viewer,pid) in ((old.sender,old.recipient),(old.recipient,old.sender));
 return old;
end $$;
drop trigger if exists clear_tips on ko010.links;
create trigger clear_tips after delete on ko010.links for each row execute function ko010.clear_tips();

create or replace function public.ko_feed(op text default 'list',args jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid; dest uuid; enabled boolean; result jsonb;
begin
 if auth.uid() is null then raise exception 'Login required';end if;
 select pid,tips_enabled into me,enabled from ko010.profiles where owner=auth.uid();
 if me is null then
  if op='list' then return '{"items":[],"profile":false}';end if;
  raise exception 'Profile required';
 end if;
 if op='settings' then
  update ko010.profiles set tips_enabled=(args->>'enabled')::boolean where pid=me;
  return 'true';
 elsif op='send' then
  dest:=(args->>'pid')::uuid;
  perform 1 from ko010.links l join ko010.profiles p on p.pid=dest where p.tips_enabled and l.accepted
   and (l.sender,l.recipient) in ((me,dest),(dest,me))
   and not exists(select from ko010.blocks where (blocker,target) in ((me,dest),(dest,me))) for share of l;
  if not found then raise exception 'Unavailable';end if;
  perform 1 from ko010.profiles where pid=me for no key update;
  if (select count(*) from ko010.tips where sender=me and sent>now()-interval '1 hour')>=30 then raise exception 'Limit';end if;
  insert into ko010.tips(sender,recipient,title,author,isbn,note)
  values(me,dest,args->>'title',coalesce(args->>'author',''),coalesce(args->>'isbn',''),coalesce(args->>'note',''));
  return 'true';
 elsif op='delete' then
  delete from ko010.tips where recipient=me and id=(args->>'id')::uuid;
  return 'true';
 elsif op='read' then
  update ko010.tips set seen=true where recipient=me and (args->'ids') ? id::text;
  update ko010.inbox set seen=true where recipient_id=me and (args->'ids') ? id::text;
  insert into ko010.seen_shelves(viewer,pid,shelf)
   select me,s.pid,s.shelf from ko010.sharing s join ko010.links l on l.accepted and (l.sender,l.recipient) in ((me,s.pid),(s.pid,me))
   where (args->'ids') ? s.notice_id::text and (s.audience in ('public','friends') or exists(select from ko010.allowed a where a.pid=s.pid and a.shelf=s.shelf and a.viewer=me))
   on conflict do nothing;
  return 'true';
 elsif op is distinct from 'list' then raise exception 'Invalid operation';end if;
 with friends as (
  select p.pid,p.handle from ko010.profiles p join ko010.links l on l.accepted and (l.sender,l.recipient) in ((me,p.pid),(p.pid,me))
  where not exists(select from ko010.blocks where (blocker,target) in ((me,p.pid),(p.pid,me)))
 ), events as (
  select value as item from jsonb_array_elements(public.ko_inbox())
  union all
  select jsonb_build_object('id',r.id,'event','tip','handle',f.handle,'at',r.sent,'seen',r.seen,'title',r.title,'author',r.author,'isbn',r.isbn,'note',r.note)
  from friends f join ko010.tips r on r.sender=f.pid and r.recipient=me
  union all
  select jsonb_build_object('id',s.notice_id,'event','shelf','handle',f.handle,'pid',f.pid,'at',s.shared_at,'seen',v.viewer is not null,'name',room->>'name')
  from friends f join ko010.sharing s on s.pid=f.pid join ko010.profiles p on p.pid=f.pid join public.shelves h on h.owner=p.owner
  left join ko010.seen_shelves v on v.viewer=me and v.pid=f.pid and v.shelf=s.shelf
  cross join lateral jsonb_array_elements(h.items) meta cross join lateral jsonb_array_elements(meta->'rooms') room
  where meta?'_kokoaite' and room->>'id'=s.shelf and (s.audience in ('friends','public') or exists(select from ko010.allowed a where a.pid=f.pid and a.shelf=s.shelf and a.viewer=me))
 )
 select coalesce(jsonb_agg(item order by item->>'at' desc),'[]') into result from events;
 return jsonb_build_object('profile',true,'enabled',enabled,'items',result);
end $$;
revoke all on function public.ko_feed(text,jsonb) from public,anon,authenticated;
grant execute on function public.ko_feed(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select '0.10.2' as versio,has_function_privilege('authenticated','public.ko_feed(text,jsonb)','execute') as ilmoitukset;
