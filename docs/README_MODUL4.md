# CampusEvent Modul 4 — Database & Autentikasi (lanjutan asli Modul 1–3)

## Fitur yang dipertahankan
- Home, search dan filter event, detail event, favorite, form registrasi NIM, halaman sukses.
- Halaman kalender libur nasional via API dari Modul 3.
- Navigasi Expo Router.

## Penambahan Modul 4 sesuai rubrik Demo halaman 33–34
- `src/supabase.ts`: singleton Supabase, env, SecureStore sebagai storage sesi Android/iOS.
- `app/vault.tsx`: demonstrasi terpisah simpan / muat / hapus token non-sesi memakai SecureStore.
- `app/login.tsx`: daftar dan login Supabase, metadata callsign, validasi trim, loading/error.
- `src/context/AuthContext.tsx`: `onAuthStateChange()` menangani `INITIAL_SESSION` dan perubahan sesi berikutnya.
- `app/_layout.tsx`: `Stack.Protected` memastikan tamu hanya bisa login dan pengguna login masuk ke rute pribadi. Pendekatan ini lebih sesuai SDK 58 daripada `useSegments` lama (fitur guard sama).
- `src/context/EventContext.tsx`: event dari tabel `events`; registrasi lewat RPC cloud, optimistic decrement + rollback.
- `app/my-events.tsx`: data pendaftaran pribadi dan pembatalan, dengan skenario verifikasi dua akun di bawah.
- `supabase/schema.sql`: tabel, RLS, fungsi atomik register/cancel.

## Persiapan
1. Node.js 22.13+; gunakan Expo Go yang mendukung SDK 58.
2. Dari folder `CampusEvent_SDK58` jalankan `npm ci`.
3. Copy `.env.example` menjadi `.env`, isi `EXPO_PUBLIC_SUPABASE_URL` dan `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` dari project Supabase. Jangan isi service_role/secret key.
4. Buka Supabase > SQL Editor > New query; jalankan seluruh `supabase/schema.sql`.
5. Pada Supabase > Authentication > Providers > Email, aktifkan provider. Untuk tes tanpa email konfirmasi, nonaktifkan Confirm Email di project lab saja.
6. `npm run check`, kemudian `npx expo start --tunnel -c`.

## Skenario uji demo
1. Saat logout, hanya halaman login dapat diakses.
2. Register akun A lalu login; periksa `Authentication > Users` di Supabase.
3. Buka Secure Vault; Save, Load, Wipe token. Reload dan pastikan sesi tetap aktif.
4. Di Home tarik ke bawah untuk refresh event. Daftar satu event, perhatikan jumlah kursi.
5. Buka Event Saya, pastikan pendaftaran ada. Coba daftar event yang sama lagi: RPC harus menolak.
6. Logout, login akun B. `Event Saya` harus kosong; data akun A tidak bocor.
7. Login A, batalkan pendaftaran pada Event Saya, jumlah kursi kembali naik.
8. Logout dan verifikasi seluruh halaman privat terkunci.

## Penilaian & keterbatasan verifikasi
- Demo juga menuntut kerja kelompok 3 orang, tema unik dan jejak kontribusi GitHub — hal ini harus kamu siapkan di luar kode.
- Proyek memakai SDK 58. Halaman 3 modul menggunakan SDK 54.
- SQL harus benar-benar dijalankan di proyek Supabase milikmu. Pengujian akhir dua akun dan Expo Go memerlukan kredensial/internet nyata.
- Tanggal event seed mengikuti proyek Modul 1–3, termasuk tanggal yang sudah lewat.
- Gunakan `package-lock.json` yang disertakan untuk memasang versi dependensi yang sama dengan `npm ci`.
