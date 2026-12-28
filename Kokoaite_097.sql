-- Kokoaite 0.9.7. Installation does not clear any shelves.
begin;
create or replace function public.ko_clear_library(p_rev bigint,p_confirm text,p_owner uuid)
returns bigint language plpgsql security definer set search_path='' as $clear$
declare u uuid:=auth.uid(); result bigint;
begin
 if u is null or u is distinct from p_owner or p_confirm is distinct from 'TYHJENNÄ'
 then raise exception 'KO_AUTH'; end if;
 if not exists(select from pg_trigger where tgrelid='public.shelves'::regclass
   and tgname='ko_snapshot' and tgenabled in ('O','A')) then raise exception 'KO_HISTORY'; end if;
 update public.shelves set items='[{"_kokoaite":6,"rooms":[{"id":"base","name":""}]}]'::jsonb,
 version=version+1 where owner=u and version=p_rev and ko_protocol=73
 and not exists(select from jsonb_array_elements(items) e where e ? '_kokoaite' and e->>'_kokoaite' is distinct from '6')
 returning version into result;
 if not found then raise exception 'KO_CONFLICT'; end if;
 return result;
end;
$clear$;
revoke all on function public.ko_clear_library(bigint,text,uuid) from public,anon;
grant execute on function public.ko_clear_library(bigint,text,uuid) to authenticated;
commit;
