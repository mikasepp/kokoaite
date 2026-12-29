-- Kokoaite 0.10.0 | Run the entire script in Supabase SQL Editor.
begin;
create schema if not exists ko010;
revoke all on schema ko010 from public, anon, authenticated;
create table if not exists ko010.profiles(
 owner uuid primary key references auth.users(id) on delete cascade,
 pid uuid unique not null default gen_random_uuid(),
 handle text not null check(handle ~ '^[A-Za-z0-9ÄÖÅäöå_-]{3,30}$'),
 bio text not null check(length(bio)<=300),
 avatar text not null check(length(avatar)<=65536 and (avatar='' or avatar ~ '^/9j/[A-Za-z0-9+/]+=*$')),
 searchable boolean not null, details boolean not null, requests boolean not null
);
create unique index if not exists ko_handle on ko010.profiles(lower(translate(handle,'ÄÖÅ','äöå')));
create table if not exists ko010.links(
 sender uuid references ko010.profiles(pid) on delete cascade,
 recipient uuid references ko010.profiles(pid) on delete cascade,
 accepted boolean not null default false,
 primary key(sender,recipient), check(sender<>recipient)
);
create unique index if not exists ko_pair on ko010.links(least(sender,recipient),greatest(sender,recipient));
create table if not exists ko010.blocks(
 blocker uuid references ko010.profiles(pid) on delete cascade,
 target uuid references ko010.profiles(pid) on delete cascade,
 primary key(blocker,target), check(blocker<>target)
);
alter table ko010.profiles enable row level security;
alter table ko010.links enable row level security;
alter table ko010.blocks enable row level security;
revoke all on all tables in schema ko010 from public,anon,authenticated;

create or replace function public.ko_social(p_op text,p_data jsonb default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 u uuid:=auth.uid(); me uuid; other uuid; q text; result jsonb;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email is not null) then raise exception 'Login required'; end if;
 if p_op='save' then
  insert into ko010.profiles(owner,handle,bio,avatar,searchable,details,requests)
  values(u,btrim(p_data->>'handle'),btrim(coalesce(p_data->>'bio','')),coalesce(p_data->>'avatar',''),
    coalesce((p_data->>'searchable')::boolean,false),coalesce((p_data->>'details')::boolean,false),coalesce((p_data->>'requests')::boolean,false))
  on conflict(owner) do update set handle=excluded.handle,bio=excluded.bio,avatar=excluded.avatar,
   searchable=excluded.searchable, details=excluded.details, requests=excluded.requests;
 elsif p_op='delete' then
  delete from ko010.profiles where owner=u;
  return 'true'::jsonb;
 end if;
 if p_op in ('save','me') then
  select to_jsonb(p)-'owner' into result from ko010.profiles p where owner=u;
  return result;
 end if;
 select pid into me from ko010.profiles where owner=u;
 if me is null then raise exception 'Profile required'; end if;
 if p_op in ('search','list') then
  q:=lower(translate(btrim(p_data->>'q'),'ÄÖÅ','äöå'));
  if p_op='search' and (q is null or length(q) not between 3 and 30) then raise exception 'Invalid search'; end if;
  select coalesce(jsonb_agg(to_jsonb(a) order by a.handle),'[]') into result from (
   select p.pid,p.handle,
    case when b.blocker is not null then 'blocked' when l.accepted then 'friend'
     when l.sender=me then 'sent' when l.recipient=me then 'received' when p.requests then 'available' else 'closed' end as state,
    case when b.blocker is null and (l.accepted or (p.searchable and p.details)) then p.bio end as bio,
    case when b.blocker is null and (l.accepted or (p.searchable and p.details)) then p.avatar end as avatar
   from ko010.profiles p
   left join ko010.links l on (l.sender=me and l.recipient=p.pid) or (l.recipient=me and l.sender=p.pid)
   left join ko010.blocks b on b.blocker=me and b.target=p.pid
   where p.pid<>me and (
    (p_op='list' and (l.sender is not null or b.blocker is not null)) or
    (p_op='search' and p.searchable and starts_with(lower(translate(p.handle,'ÄÖÅ','äöå')),q)
     and b.blocker is null and not exists(select 1 from ko010.blocks where blocker=p.pid and target=me)))
   order by p.handle limit case when p_op='search' then 20 end
  ) a;
  return result;
 end if;
 other:=(p_data->>'pid')::uuid;
 if other is null or other=me then raise exception 'Invalid user'; end if;
 perform 1 from ko010.profiles where pid in (me,other) order by pid for update;
 if not exists(select 1 from ko010.profiles where pid=other) then raise exception 'Unavailable'; end if;
 if p_op='block' then
  insert into ko010.blocks values(me,other) on conflict do nothing;
  delete from ko010.links where (sender=me and recipient=other) or (sender=other and recipient=me);
 elsif p_op='unblock' then
  delete from ko010.blocks where blocker=me and target=other;
 elsif p_op='request' then
  if not exists(select 1 from ko010.profiles where pid=other and searchable and requests)
   or exists(select 1 from ko010.blocks where (blocker=me and target=other) or (blocker=other and target=me))
   then raise exception 'Unavailable'; end if;
  insert into ko010.links(sender,recipient) values(me,other);
 elsif p_op='accept' then
  update ko010.links set accepted=true where sender=other and recipient=me and not accepted;
  if not found then raise exception 'Unavailable'; end if;
 elsif p_op='remove' then
  delete from ko010.links where (sender=me and recipient=other) or (sender=other and recipient=me);
 else raise exception 'Invalid operation';
 end if;
 return 'true'::jsonb;
end;
$$;
revoke all on function public.ko_social(text,jsonb) from public,anon,authenticated;
grant execute on function public.ko_social(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
select '0.10.0' as versio, has_function_privilege('authenticated','public.ko_social(text,jsonb)','execute') as yhteiso;
