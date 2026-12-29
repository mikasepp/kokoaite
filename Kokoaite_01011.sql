-- Kokoaite 0.10.1.1 | Run after 0.10.1
begin;
alter table ko010.sharing add column if not exists pictures boolean not null default false;
create table if not exists ko010.thumbs(
 pid uuid references ko010.profiles(pid) on delete cascade,
 book text, side text check(side in ('cover','back')), stamp text not null,
 token uuid unique not null default gen_random_uuid(), jpeg text not null check(length(jpeg) between 32 and 65536 and jpeg ~ '^/9j/[A-Za-z0-9+/]+=*$'),
 primary key(pid,book,side));
alter table ko010.thumbs enable row level security;
create table if not exists ko010.inbox(
 recipient_id uuid references ko010.profiles(pid) on delete cascade,
 actor uuid references ko010.profiles(pid) on delete cascade,
 id uuid unique not null default gen_random_uuid(), event text not null check(event in ('request','accepted')),
 happened timestamptz not null default now(), seen boolean not null default false,
 primary key(recipient_id,actor));
alter table ko010.inbox enable row level security;
revoke all on ko010.inbox,ko010.thumbs from public,anon,authenticated;
create or replace function ko010.notify_link() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op in ('UPDATE','DELETE') then
  delete from ko010.inbox where (recipient_id=old.recipient and actor=old.sender) or (recipient_id=old.sender and actor=old.recipient);
 end if;
 if tg_op<>'DELETE' then
  if new.accepted then
   insert into ko010.inbox(recipient_id,actor,event) values(new.sender,new.recipient,'accepted');
  else
   insert into ko010.inbox(recipient_id,actor,event) values(new.recipient,new.sender,'request');
  end if;
 end if;
 return null;
end $$;
drop trigger if exists ko_notify on ko010.links;
create trigger ko_notify after insert or update of accepted or delete on ko010.links for each row execute function ko010.notify_link();
insert into ko010.inbox(recipient_id,actor,event) select recipient,sender,'request' from ko010.links where not accepted on conflict do nothing;

create or replace function public.ko_inbox(action_name text default 'list',ids uuid[] default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid;
begin
 select pid into me from ko010.profiles where owner=auth.uid();
 if action_name='read' then
  update ko010.inbox set seen=true where recipient_id=me and id=any(ids);
 elsif action_name='count' then
  return to_jsonb((select count(*) from ko010.inbox where recipient_id=me and not seen));
 elsif action_name is distinct from 'list' then raise exception 'Invalid action'; end if;
 return coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'handle',p.handle,'event',i.event,'seen',i.seen,'at',i.happened) order by i.happened desc)
 from ko010.inbox i join ko010.profiles p on p.pid=i.actor where i.recipient_id=me),'[]');
end $$;
revoke all on function public.ko_inbox(text,uuid[]) from public,anon,authenticated;
grant execute on function public.ko_inbox(text,uuid[]) to authenticated;

-- Only the owner can populate thumbnails. Original paths never leave the owner's library.
create or replace function ko010.image_refs(who uuid) returns table(bid text,face text,stamp text)
language sql stable set search_path='' as $$
 select distinct b->>'id',k,md5(coalesce(b->>(k||'Path'),b->>k))
 from public.shelves h join ko010.profiles p on h.owner=p.owner
 cross join lateral jsonb_array_elements(h.items) b
 cross join (values('cover'),('back')) as sides(k)
 where p.pid=who and b?'id' and coalesce(b->>'wish','false')='false'
 and coalesce(b->>(k||'Path'),b->>k,'')<>''
 and not exists(select from ko010.visibility v where v.owner=h.owner and v.book=b->>'id' and v.hidden)
 and exists(select from ko010.sharing s where s.pid=who and s.pictures and
 (coalesce(b->>'room','base')=s.shelf or b->'shelfIds' @> jsonb_build_array(s.shelf)))
$$;
create or replace function public.ko_thumbnails(rev bigint,uploads jsonb default '[]')
returns jsonb language plpgsql security definer set search_path='' as $$
declare me uuid;
begin
 select pid into me from ko010.profiles where owner=auth.uid();
 if me is null then return '[]';end if;
 perform 1 from public.shelves where owner=auth.uid() and version=rev for share;
 if not found or jsonb_array_length(uploads)>12 then raise exception 'Refresh library';end if;
 delete from ko010.thumbs t where t.pid=me and not exists(select from ko010.image_refs(me) r where r.bid=t.book and r.face=t.side and r.stamp=t.stamp);
 insert into ko010.thumbs(pid,book,side,stamp,jpeg)
 select me,r.bid,r.face,r.stamp,x->>'jpeg' from ko010.image_refs(me) r join jsonb_array_elements(uploads) x on r.bid=x->>'bid' and r.face=x->>'face'
 on conflict(pid,book,side) do nothing;
 if jsonb_array_length(uploads)>0 then return '[]';end if;
 return coalesce((select jsonb_agg(jsonb_build_object('bid',bid,'face',face)) from ko010.image_refs(me) r where not exists(select from ko010.thumbs t where t.pid=me and t.book=r.bid and t.side=r.face)),'[]');
end $$;
revoke all on function public.ko_thumbnails(bigint,jsonb) from public,anon,authenticated;
grant execute on function public.ko_thumbnails(bigint,jsonb) to authenticated;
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
  return jsonb_build_object('profile',me,'rooms',coalesce((select jsonb_object_agg(s.shelf,jsonb_build_object('pictures',s.pictures,'mode',s.audience,'ids',coalesce((select jsonb_agg(a.viewer) from ko010.allowed a where a.pid=me and a.shelf=s.shelf),'[]'))) from ko010.sharing s where s.pid=me),'{}'),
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
  insert into ko010.sharing(pid,shelf,audience,pictures) values(me,room,mode,coalesce((args->>'pictures')::boolean,false));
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
 select jsonb_agg(jsonb_build_object('name',r->>'name','light',r->>'light','leaf',r->>'leaf','books',coalesce((
  select jsonb_agg(jsonb_build_object('nook',b->>'nook'='true','scene',b->>'scene','w',b->>'w','h',b->>'h','d',b->>'d',
  'lean',b->>'lean','color',b->>'color','tone',b->>'tone',
  'front',c.token,'spine',d.token,'title',b->>'title','author',b->>'author','isbn',b->>'isbn','year',b->>'year','favorite',v.favorite,'reading',v.reading,
  'coverUrl',case when b->>'coverUrl' ~ '^https://(api[.]finna[.]fi|books[.]google[.]com|covers[.]openlibrary[.]org)/' then b->>'coverUrl' end) order by (select pos from jsonb_array_elements(x->'rooms'->0->'orders') o cross join lateral jsonb_array_elements_text(o->'ids') with ordinality ord(id0,pos) where o->>'scope'=s.shelf and coalesce(o->>'name','')='' and id0=b->>'id' limit 1) nulls last,n)
  from jsonb_array_elements(items0) with ordinality as z(b,n) left join ko010.visibility v on v.owner=own and v.book=b->>'id'
  left join ko010.thumbs c on s.pictures and c.pid=tgt and c.book=b->>'id' and c.side='cover' and c.stamp=md5(coalesce(b->>'coverPath',b->>'cover'))
  left join ko010.thumbs d on s.pictures and d.pid=tgt and d.book=b->>'id' and d.side='back' and d.stamp=md5(coalesce(b->>'backPath',b->>'back'))
  where not coalesce(v.hidden,false) and b?'id' and not b?'_kokoaite' and coalesce(b->>'wish','false')='false'
  and (coalesce(b->>'nook','false')='false' or b->>'scene' in ('0','1','2'))
  and (coalesce(b->>'room','base')=s.shelf or b->'shelfIds' @> jsonb_build_array(s.shelf))
 ),'[]')) order by r->>'name') into result
 from jsonb_array_elements(items0) x cross join lateral jsonb_array_elements(x->'rooms') r
 join ko010.sharing s on s.shelf=r->>'id' and s.pid=tgt
 where x?'_kokoaite' and (s.audience='public' or friend and (s.audience='friends' or exists(select from ko010.allowed a where a.pid=tgt and a.shelf=s.shelf and a.viewer=vpid)));
 if args?'tokens' then
  if jsonb_array_length(args->'tokens')>12 then raise exception 'Too many images'; end if;
  return coalesce((select jsonb_object_agg(t.token,t.jpeg) from ko010.thumbs t where t.pid=tgt and (args->'tokens') ? t.token::text
    and exists(select from jsonb_array_elements(result) g cross join lateral jsonb_array_elements(g->'books') entry where t.token::text in (entry->>'front',entry->>'spine'))),'{}');
 end if;
 return person||jsonb_build_object('rooms',coalesce(result,'[]'::jsonb));
end $$;
revoke all on function public.ko_share(text,jsonb) from public,anon,authenticated;
grant execute on function public.ko_share(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select '0.10.1.1' as versio,has_function_privilege('authenticated','public.ko_share(text,jsonb)','execute') as jako,has_function_privilege('authenticated','public.ko_inbox(text,uuid[])','execute') as ilmoitukset,has_function_privilege('authenticated','public.ko_thumbnails(bigint,jsonb)','execute') as kuvat;
