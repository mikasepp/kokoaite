-- Kokoaite 0.5. Run once in this project's Supabase SQL Editor.
begin;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('kokoaite-books','kokoaite-books',false,184320,array['image/jpeg'])
on conflict (id) do nothing;
do $$ begin
 if not exists (select 1 from storage.buckets where id='kokoaite-books' and not public)
 then raise exception 'Expected a private bucket'; end if;
end $$;
drop policy if exists kokoaite_read on storage.objects;
drop policy if exists kokoaite_write on storage.objects;
drop policy if exists kokoaite_remove on storage.objects;
create policy kokoaite_read on storage.objects for select to authenticated
using(bucket_id='kokoaite-books' and (storage.foldername(name))[1]=(select auth.uid()::text));
create policy kokoaite_write on storage.objects for insert to authenticated
with check(bucket_id='kokoaite-books' and (storage.foldername(name))[1]=(select auth.uid()::text));
create policy kokoaite_remove on storage.objects for delete to authenticated
using(bucket_id='kokoaite-books' and (storage.foldername(name))[1]=(select auth.uid()::text));
alter table public.shelves add column if not exists storage_ready boolean not null default true;
notify pgrst,'reload schema';
commit;