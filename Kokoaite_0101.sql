-- 0.10.1 | Run in Supabase after 0.10.0.
begin;
create table if not exists ko010.sharing(
 pid uuid references ko010.profiles(pid) on delete cascade,
 shelf text not null, audience text not null check(audience in ('public','friends','selected')),
 primary key(pid,shelf));
create table if not exists ko010.allowed(
 pid uuid, shelf text, viewer uuid references ko010.profiles(pid) on delete cascade,
 foreign key(pid,shelf) references ko010.sharing on delete cascade,
 primary key(pid,shelf,viewer));
create table if not exists ko010.visibility(
 owner uuid references auth.users on delete cascade, book text,
 hidden boolean not null default false, favorite boolean not null default false, reading boolean not null default false,
 primary key(owner,book));
alter table ko010.sharing enable row level security;
alter table ko010.allowed enable row level security;
alter table ko010.visibility enable row level security;
revoke all on all tables in schema ko010 from public,anon,authenticated;

create or replace function ko010.unlink() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from ko010.allowed where (pid=old.sender and viewer=old.recipient) or (pid=old.recipient and viewer=old.sender);
 return old;
end $$;
drop trigger if exists ko_unlink on ko010.links;
create trigger ko_unlink after delete on ko010.links for each row execute function ko010.unlink();

create or replace function ko010.prune() returns trigger language plpgsql security definer set search_path='' as $$
begin
 delete from ko010.sharing s using ko010.profiles p where p.owner=old.owner and p.pid=s.pid
 and (tg_op='DELETE' or not exists(select from jsonb_array_elements(new.items) z where z?'id') or not exists(select from jsonb_array_elements(new.items) x cross join lateral jsonb_array_elements(x->'rooms') r where x?'_kokoaite' and r->>'id'=s.shelf));
 return null;
end $$;
drop trigger if exists ko_prune on public.shelves;
create trigger ko_prune after update of items or delete on public.shelves for each row execute function ko010.prune();

create or replace function public.ko_share(op text, args jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); me uuid; tgt uuid; vpid uuid; own uuid; friend boolean:=false;
 room text:=args->>'room'; mode text:=args->>'mode'; bid text:=args->>'book';
 items0 jsonb; result jsonb; person jsonb; sel uuid;
begin
 if u is null or not exists(select from auth.users where id=u and email is not null) then raise exception 'Login required'; end if;
 select pid into me from ko010.profiles where owner=u;
 if op='settings' then
  return jsonb_build_object('profile',me,'rooms',coalesce((select jsonb_object_agg(s.shelf,jsonb_build_object('mode',s.audience,'ids',coalesce((select jsonb_agg(a.viewer) from ko010.allowed a where a.pid=me and a.shelf=s.shelf),'[]'))) from ko010.sharing s where s.pid=me),'{}'),
  'books',coalesce((select jsonb_object_agg(v.book,to_jsonb(v)-'owner'-'book') from ko010.visibility v where v.owner=u),'{}'));
 elsif op='book' then
  if not exists(select from public.shelves h cross join lateral jsonb_array_elements(h.items) b where h.owner=u and b->>'id'=bid) then raise exception 'Invalid book'; end if;
  insert into ko010.visibility values(u,bid,(args->>'hidden')::boolean,(args->>'favorite')::boolean,(args->>'reading')::boolean)
  on conflict(owner,book) do update set hidden=excluded.hidden,favorite=excluded.favorite,reading=excluded.reading;
  return 'true';
 elsif op='room' then
  if me is null then raise exception 'Profile required'; end if;
  select h.items into items0 from public.shelves h where h.owner=u for update;
  delete from ko010.sharing where pid=me and shelf=room;
  if mode='private' then return 'true'; end if;
  if not exists(select from jsonb_array_elements(items0) x cross join lateral jsonb_array_elements(x->'rooms') r where x?'_kokoaite' and r->>'id'=room) then raise exception 'Invalid shelf'; end if;
  insert into ko010.sharing values(me,room,mode);
  if mode='selected' then
   for sel in select value::uuid from jsonb_array_elements_text(args->'ids') loop
    perform 1 from ko010.links where accepted and ((sender=me and recipient=sel) or (sender=sel and recipient=me)) for share;
    if not found then raise exception 'Invalid friend'; end if;
    insert into ko010.allowed values(me,room,sel);
   end loop;
   if sel is null then raise exception 'Select friends'; end if;
  end if;
  return 'true';
 elsif op='directory' then
  return coalesce((select jsonb_agg(jsonb_build_object('pid',p.pid,'handle',p.handle) order by p.handle) from ko010.profiles p where p.owner<>u
   and exists(select from ko010.sharing s where s.pid=p.pid and s.audience='public')
   and not exists(select from ko010.blocks where (blocker=me and target=p.pid) or (blocker=p.pid and target=me))),'[]');
 elsif op='preview' then
  tgt:=me;
  if mode='selected' then vpid:=(args->>'viewer')::uuid;
  elsif mode='friends' then friend:=true;
  elsif mode is distinct from 'public' then raise exception 'Invalid preview'; end if;
 elsif op='view' then
  tgt:=(args->>'pid')::uuid; vpid:=me;
 else raise exception 'Invalid operation';
 end if;
 if exists(select from ko010.blocks b where (b.blocker=vpid and b.target=tgt) or (b.blocker=tgt and b.target=vpid)) then return null; end if;
 if vpid is not null then
  friend:=exists(select from ko010.links where accepted and ((sender=tgt and recipient=vpid) or (sender=vpid and recipient=tgt)));
 end if;
 if op='preview' and mode='selected' and not friend then raise exception 'Invalid friend'; end if;
 select p.owner,jsonb_build_object('handle',p.handle,'avatar',case when friend or p.details and p.searchable then p.avatar end,'bio',case when friend or p.details and p.searchable then p.bio end)
 into own,person from ko010.profiles p where p.pid=tgt and (op='preview' or friend or (p.searchable and me is not null) or exists(select from ko010.sharing s where s.pid=tgt and s.audience='public'));
 if own is null then return null; end if;
 select h.items into items0 from public.shelves h where h.owner=own;
 select jsonb_agg(jsonb_build_object('name',r->>'name','books',coalesce((
  select jsonb_agg(jsonb_build_object('title',b->>'title','author',b->>'author','isbn',b->>'isbn','year',b->>'year','favorite',v.favorite,'reading',v.reading,
  'coverUrl',case when b->>'coverUrl' ~ '^https://(api[.]finna[.]fi|books[.]google[.]com|covers[.]openlibrary[.]org)/' then b->>'coverUrl' end) order by n)
  from jsonb_array_elements(items0) with ordinality as z(b,n) left join ko010.visibility v on v.owner=own and v.book=b->>'id'
  where not coalesce(v.hidden,false) and b?'id' and not b?'_kokoaite' and coalesce(b->>'wish','false')='false'
  and coalesce(b->>'nook','false')='false' and not (b ?| array['decor','decoration'])
  and (coalesce(b->>'room','base')=s.shelf or b->'shelfIds' @> jsonb_build_array(s.shelf))
 ),'[]')) order by r->>'name') into result
 from jsonb_array_elements(items0) x cross join lateral jsonb_array_elements(x->'rooms') r
 join ko010.sharing s on s.shelf=r->>'id' and s.pid=tgt
 where x?'_kokoaite' and (s.audience='public' or friend and (s.audience='friends' or exists(select from ko010.allowed a where a.pid=tgt and a.shelf=s.shelf and a.viewer=vpid)));
 return person||jsonb_build_object('rooms',coalesce(result,'[]'::jsonb));
end $$;
revoke all on function public.ko_share(text,jsonb) from public,anon,authenticated;
grant execute on function public.ko_share(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select '0.10.1' as versio,has_function_privilege('authenticated','public.ko_share(text,jsonb)','execute') as jako;
