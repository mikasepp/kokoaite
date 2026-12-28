begin;
create or replace function public.ko_my_ratings()
returns jsonb language sql stable security definer set search_path = ''
as $votes$
 select coalesce(jsonb_agg(jsonb_build_object('isbn',isbn,'quarters',quarters) order by isbn),'[]'::jsonb)
 from ko0986.votes where voter=auth.uid();
$votes$;
revoke all on function public.ko_my_ratings() from public,anon,authenticated;
grant execute on function public.ko_my_ratings() to authenticated;
commit;
