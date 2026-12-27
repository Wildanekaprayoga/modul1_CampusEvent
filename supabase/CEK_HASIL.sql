-- Jalankan setelah SETUP_ALL.sql untuk memeriksa hasil. Tidak mengubah data.
select id,title,date,seats,latitude,longitude,check_in_radius_m from public.events order by id;
select tablename,rowsecurity from pg_tables where schemaname='public' and tablename in ('events','registrations','attendance','documents') order by tablename;
select id,public,file_size_limit from storage.buckets where id in ('attendance-photos','event-documents');
select routine_name from information_schema.routines where routine_schema='public' and routine_name in ('register_for_event','cancel_registration','check_in_event','save_event_document','remove_event_document') order by routine_name;
