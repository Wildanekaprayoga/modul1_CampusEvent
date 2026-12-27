-- CampusEvent Modul 4 + persiapan Modul 5. Jalankan pada project Supabase sendiri yang baru.
-- Script gabungan: tidak perlu menjalankan file 01-04 lagi.
begin;

-- ===== 01_database.sql =====
-- CAMPUS EVENT MODUL 4: jalankan di Supabase Dashboard > SQL Editor.
-- Hanya untuk project praktikum; cek data lama sebelum menjalankan.
create extension if not exists pgcrypto;
create table if not exists public.events (
 id integer primary key,
 title text not null,
 category text not null,
 date text not null,
 time text not null,
 location text not null,
 seats integer not null check (seats >= 0),
 description text not null,
 emoji text not null,
 "accentColor" text not null,
 "softColor" text not null
);
create table if not exists public.registrations (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 event_id integer not null references public.events(id),
 name text not null,
 nim text not null,
 created_at timestamptz not null default now(),
 unique (user_id,event_id)
);

-- Modul 5: lokasi aktual diisi oleh pengelola event, bukan koordinat tebakan.
alter table public.events add column if not exists latitude double precision check (latitude between -90 and 90);
alter table public.events add column if not exists longitude double precision check (longitude between -180 and 180);
alter table public.events add column if not exists check_in_radius_m integer not null default 100 check (check_in_radius_m between 1 and 10000);

create table if not exists public.attendance (
 id uuid primary key default gen_random_uuid(),
 registration_id uuid not null unique references public.registrations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 event_id integer not null references public.events(id),
 latitude double precision not null check (latitude between -90 and 90),
 longitude double precision not null check (longitude between -180 and 180),
 accuracy_m double precision check (accuracy_m >= 0),
 distance_m double precision not null check (distance_m >= 0),
 photo_path text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.documents (
 id uuid primary key default gen_random_uuid(),
 registration_id uuid not null unique references public.registrations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 file_name text not null,
 file_size bigint check (file_size >= 0),
 mime_type text,
 file_path text not null,
 created_at timestamptz not null default now()
);
create index if not exists attendance_user_idx on public.attendance(user_id);
create index if not exists documents_user_idx on public.documents(user_id);


-- ===== 02_seed_data.sql =====
-- Jadwal contoh relatif terhadap hari setup, bukan event resmi.
-- Tidak menimpa kursi yang sudah berubah di proyek yang pernah digunakan.
insert into public.events (id,title,category,date,time,location,seats,description,emoji,"accentColor","softColor") values
(1,'Future Tech Seminar','Technology',to_char((now() at time zone 'Asia/Jakarta')::date + 1, 'FMDD FMMonth YYYY'),'09:00','GKB IV - Auditorium',120,'Discover AI, mobile development, and digital innovation with inspiring campus speakers.','💻','#7C3AED','#EDE9FE'),
(2,'UMM Music Night','Music',to_char((now() at time zone 'Asia/Jakarta')::date + 5, 'FMDD FMMonth YYYY'),'18:30','UMM Dome',350,'Enjoy student bands, acoustic performances, and a lively night with the campus community.','🎵','#EC4899','#FCE7F3'),
(3,'Campus Sport Festival','Sport',to_char((now() at time zone 'Asia/Jakarta')::date + 11, 'FMDD FMMonth YYYY'),'07:00','UMM Stadium',200,'Join basketball, mini soccer, badminton, and fun competitions between students.','🏀','#F97316','#FFEDD5'),
(4,'Design & Creative Expo','Creative',to_char((now() at time zone 'Asia/Jakarta')::date + 16, 'FMDD FMMonth YYYY'),'10:00','Student Center',90,'Explore UI design, posters, photography, and visual projects created by talented students.','🎨','#0891B2','#CFFAFE')
on conflict (id) do nothing;



-- ===== 04_storage.sql =====
-- Bucket privat; gunakan API Storage untuk upload/download/hapus berkas.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types) values
 ('attendance-photos','attendance-photos',false,10485760,array['image/jpeg','image/png','image/webp']),
 ('event-documents','event-documents',false,10485760,array['application/pdf','image/jpeg','image/png','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;
-- Folder pertama UID pengguna; folder kedua ID pendaftaran miliknya.
drop policy if exists campus_files_read on storage.objects;
create policy campus_files_read on storage.objects for select to authenticated using (
 bucket_id in ('attendance-photos','event-documents') and (storage.foldername(name))[1]=(select auth.uid())::text
);
drop policy if exists campus_files_insert on storage.objects;
create policy campus_files_insert on storage.objects for insert to authenticated with check (
 bucket_id in ('attendance-photos','event-documents') and (storage.foldername(name))[1]=(select auth.uid())::text
 and exists(select 1 from public.registrations r where r.user_id=(select auth.uid()) and r.id::text=(storage.foldername(name))[2])
);
-- Tidak memberikan UPDATE: gunakan nama file unik (upsert: false).
-- Hapus file lama hanya setelah metadata diganti/dihapus; foto yang dirujuk presensi tidak boleh dihapus.
drop policy if exists campus_files_delete on storage.objects;
create policy campus_files_delete on storage.objects for delete to authenticated using (
 bucket_id in ('attendance-photos','event-documents') and (storage.foldername(name))[1]=(select auth.uid())::text
 and not exists(select 1 from public.attendance a where storage.objects.bucket_id='attendance-photos' and a.photo_path=storage.objects.name)
 and not exists(select 1 from public.documents d where storage.objects.bucket_id='event-documents' and d.file_path=storage.objects.name)
);


-- ===== 03_rls_policies.sql =====
alter table public.events enable row level security;
alter table public.registrations enable row level security;
drop policy if exists "events_authenticated_read" on public.events;
create policy "events_authenticated_read" on public.events for select to authenticated using (true);
drop policy if exists "registrations_own_read" on public.registrations;
create policy "registrations_own_read" on public.registrations for select to authenticated using ((select auth.uid()) = user_id);
-- Insert/delete only through SECURITY DEFINER RPC with explicit auth.uid checks.
revoke insert,update,delete on public.events from anon,authenticated;
revoke insert,update,delete on public.registrations from anon,authenticated;
grant select on public.events to authenticated;
grant select on public.registrations to authenticated;

create or replace function public.register_for_event(p_event_id integer,p_name text,p_nim text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid();v_id uuid;
begin
 if v_user is null then raise exception 'Silakan login dulu'; end if;
 if length(btrim(p_name)) < 3 or length(btrim(p_nim)) < 5 then raise exception 'Nama atau NIM tidak valid'; end if;
 -- Kunci baris event agar dua user tidak dapat mengambil kursi terakhir bersama.
 perform 1 from public.events where id=p_event_id for update;
 if not found then raise exception 'Event tidak ditemukan'; end if;
 if exists(select 1 from public.registrations where user_id=v_user and event_id=p_event_id) then
   raise exception 'Anda sudah terdaftar di event ini';
 end if;
 update public.events set seats=seats-1 where id=p_event_id and seats>0;
 if not found then raise exception 'Kursi habis'; end if;
 insert into public.registrations(user_id,event_id,name,nim)
 values (v_user,p_event_id,btrim(p_name),btrim(p_nim)) returning id into v_id;
 return v_id;
end;$$;

create or replace function public.cancel_registration(p_registration_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_user uuid:=auth.uid();v_event_id integer;
begin
 if v_user is null then raise exception 'Silakan login dulu'; end if;
 -- Lock registration to avoid double cancellation and double seat increments.
 select event_id into v_event_id from public.registrations
 where id=p_registration_id and user_id=v_user for update;
 if not found then raise exception 'Pendaftaran tidak ditemukan'; end if;
 delete from public.registrations where id=p_registration_id and user_id=v_user;
 update public.events set seats=seats+1 where id=v_event_id;
end;$$;
revoke all on function public.register_for_event(integer,text,text) from public,anon;
revoke all on function public.cancel_registration(uuid) from public,anon;
grant execute on function public.register_for_event(integer,text,text) to authenticated;
grant execute on function public.cancel_registration(uuid) to authenticated;

-- Modul 5: data hanya dapat dibaca pemilik. Mutasi melalui RPC di bawah.
alter table public.attendance enable row level security;
alter table public.documents enable row level security;
revoke all on public.attendance, public.documents from public, anon, authenticated;
grant select on public.attendance, public.documents to authenticated;
drop policy if exists attendance_own_read on public.attendance;
create policy attendance_own_read on public.attendance for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists documents_own_read on public.documents;
create policy documents_own_read on public.documents for select to authenticated using ((select auth.uid()) = user_id);

-- Presensi: hanya pemilik pendaftaran; jarak dihitung server dengan Haversine.
-- Jalur foto wajib: <user_id>/<registration_id>/<nama_file>.
-- GPS berasal dari klien: bukan perlindungan terhadap pemalsuan GPS.
create or replace function public.check_in_event(
 p_registration_id uuid, p_latitude double precision, p_longitude double precision,
 p_accuracy_m double precision, p_photo_path text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid := auth.uid(); v_event_id integer; v_lat double precision; v_lon double precision;
 v_radius integer; v_distance double precision; v_a double precision; v_id uuid;
begin
 if v_user is null then raise exception 'Silakan login dulu'; end if;
 if p_latitude is null or p_longitude is null or not (p_latitude between -90 and 90) or not (p_longitude between -180 and 180) then
  raise exception 'Koordinat tidak valid';
 end if;
 if p_accuracy_m is not null and not (p_accuracy_m between 0 and 100000) then raise exception 'Akurasi tidak valid'; end if;
 select r.event_id into v_event_id from public.registrations r where r.id=p_registration_id and r.user_id=v_user for update;
 if not found then raise exception 'Pendaftaran tidak ditemukan'; end if;
 if exists(select 1 from public.attendance where registration_id=p_registration_id) then raise exception 'Anda sudah presensi'; end if;
 select e.latitude,e.longitude,e.check_in_radius_m into v_lat,v_lon,v_radius from public.events e where e.id=v_event_id;
 if v_lat is null or v_lon is null then raise exception 'Koordinat event belum diatur'; end if;
 v_a := power(sin(radians(p_latitude-v_lat)/2),2) + cos(radians(v_lat))*cos(radians(p_latitude))*power(sin(radians(p_longitude-v_lon)/2),2);
 v_distance := 6371000 * 2 * asin(sqrt(least(1.0,greatest(0.0,v_a))));
 if v_distance > v_radius then raise exception 'Lokasi di luar radius event'; end if;
 if p_photo_path is null or split_part(p_photo_path,'/',1) <> v_user::text or split_part(p_photo_path,'/',2) <> p_registration_id::text or split_part(p_photo_path,'/',3) = '' then raise exception 'Path foto tidak valid'; end if;
 if not exists(select 1 from storage.objects where bucket_id='attendance-photos' and name=p_photo_path) then raise exception 'Unggah foto terlebih dahulu'; end if;
 insert into public.attendance(registration_id,user_id,event_id,latitude,longitude,accuracy_m,distance_m,photo_path)
 values(p_registration_id,v_user,v_event_id,p_latitude,p_longitude,p_accuracy_m,v_distance,p_photo_path) returning id into v_id;
 return v_id;
end;$$;

-- Pilih dokumen sebelum daftar bila diinginkan, lalu upload dan simpan metadata setelah RPC daftar berhasil.
create or replace function public.save_event_document(
 p_registration_id uuid, p_file_name text, p_file_size bigint, p_mime_type text, p_file_path text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid:=auth.uid(); v_id uuid;
begin
 if v_user is null then raise exception 'Silakan login dulu'; end if;
 perform 1 from public.registrations where id=p_registration_id and user_id=v_user for update;
 if not found then raise exception 'Pendaftaran tidak ditemukan'; end if;
 if p_file_name is null or btrim(p_file_name)='' or p_file_size is not null and p_file_size < 0 then raise exception 'Metadata file tidak valid'; end if;
 if p_file_path is null or split_part(p_file_path,'/',1) <> v_user::text or split_part(p_file_path,'/',2) <> p_registration_id::text or split_part(p_file_path,'/',3)='' then raise exception 'Path dokumen tidak valid'; end if;
 if not exists(select 1 from storage.objects where bucket_id='event-documents' and name=p_file_path) then raise exception 'Unggah dokumen terlebih dahulu'; end if;
 insert into public.documents(registration_id,user_id,file_name,file_size,mime_type,file_path)
 values(p_registration_id,v_user,p_file_name,p_file_size,p_mime_type,p_file_path)
 on conflict(registration_id) do update set file_name=excluded.file_name,file_size=excluded.file_size,mime_type=excluded.mime_type,file_path=excluded.file_path
 returning id into v_id;
 return v_id;
end;$$;
create or replace function public.remove_event_document(p_registration_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare v_user uuid:=auth.uid(); v_path text;
begin
 if v_user is null then raise exception 'Silakan login dulu'; end if;
 delete from public.documents where registration_id=p_registration_id and user_id=v_user returning file_path into v_path;
 return v_path;
end;$$;
revoke all on function public.check_in_event(uuid,double precision,double precision,double precision,text) from public,anon;
revoke all on function public.save_event_document(uuid,text,bigint,text,text) from public,anon;
revoke all on function public.remove_event_document(uuid) from public,anon;
grant execute on function public.check_in_event(uuid,double precision,double precision,double precision,text) to authenticated;
grant execute on function public.save_event_document(uuid,text,bigint,text,text) to authenticated;
grant execute on function public.remove_event_document(uuid) to authenticated;

notify pgrst, 'reload schema';
commit;
