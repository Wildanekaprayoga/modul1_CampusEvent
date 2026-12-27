# CampusEvent – Demo Modul 5, Expo SDK 58

Pengembangan dari project Modul 4 asli. File .env sudah diarahkan ke Supabase Anda. Tidak ada secret/service-role key. Gunakan akun baru pada project Anda.

## Jalankan di VS Code (Windows)
1. Extract ZIP, buka folder CampusEvent_DEMO_MODUL5_SDK58 yang langsung berisi package.json.
2. Pastikan Node.js minimal 22.13.0: `node -v`.
3. Buka Terminal > New Terminal, jalankan `npm install` (bukan npm ci; lockfile lama akan diperbarui karena dependency baru). Bila perlu `npx expo install --fix` untuk menyamakan versi SDK 58.
4. Jalankan `npm run typecheck` setelah dependency terpasang, lalu `npx expo start --go -c`. Scan QR dengan Expo Go yang kompatibel dengan SDK 58. Bila jaringan lokal gagal, coba `npx expo start --go --tunnel -c`.
5. Jangan jalankan npm audit fix --force karena dapat mengganti SDK.

## Supabase
- Jika SETUP_ALL.sql sebelumnya sudah berhasil, jangan jalankan ulang. File supabase/schema.sql adalah salinan script itu.
- SQL Editor > jalankan CEK_HASIL.sql untuk memastikan 4 tabel, RLS aktif, 2 bucket privat, 5 fungsi RPC, serta data event.
- Authentication: pastikan Email provider aktif dan pendaftaran user diizinkan. Jika Confirm email aktif, verifikasi email sebelum login. Untuk praktikum saja, bila disetujui, nonaktifkan Confirm email sebelum mendaftarkan akun baru. Jangan menggunakan password Supabase sebagai password akun aplikasi.
- Table Editor > events > pilih baris event (misalnya id 1), isi latitude dan longitude lokasi sebenarnya sebagai angka desimal; radius default 100 m. Simpan. Refresh Home. Untuk uji demo, gunakan lokasi uji yang benar-benar ditetapkan sebagai lokasi event uji (bukan lokasi kampus yang dikarang). Event lama belum punya koordinat; presensi ditolak sampai keduanya diisi.
- Storage: attendance-photos dan event-documents harus privat. Tidak perlu membuat bucket ulang bila SQL berhasil.

## Fitur dan pengujian
1. Daftar/login, cari event, daftar, lihat kuota dan Event Saya, batal pendaftaran seperti Modul 4.
2. Form Registration: pilih lampiran opsional (PDF/JPG/PNG/DOC/DOCX, 10 MB), metadata nama/ukuran/MIME tampil; cancel pemilihan tidak crash. Upload setelah registrasi berhasil. Jika gagal, ulang dari Event Saya > Kelola lampiran dokumen. Ganti/hapus/buka dokumen privat (tautan sementara 60 detik).
3. Success dan Event Saya: Simpan ke kalender HP, simpan event di dialog kalender sistem. Waktu mulai sesuai jadwal WIB; durasi default 2 jam karena tabel awal tidak menyimpan waktu akhir. Pengguna bisa edit durasi di dialog. Cancel dialog tidak dianggap berhasil disimpan.
4. Event Saya > Check-in GPS + Foto: izinkan GPS, ambil lokasi, lihat koordinat/akurasi/jarak, ambil foto depan/belakang, preview atau ulang, kirim. Posisi harus dalam radius dan diambil dalam 2 menit; server menghitung ulang radius dan memeriksa kepemilikan pendaftaran serta keberadaan foto. Coba izin ditolak, di luar radius, dan check-in ganda. GPS klien bukan bukti anti-spoofing. Tidak ada validasi waktu event pada RPC saat ini; fitur demo menggunakan batas lokasi saja.
5. Haptic Feedback pada hasil registrasi, presensi, dokumen, dan pembatalan; getaran bergantung pada dukungan perangkat/pengaturan.
6. Uji akun kedua untuk memastikan data akun pertama tidak terlihat. Pembatalan pendaftaran menghapus metadata secara cascade dan aplikasi mencoba menghapus berkas terkait; jika jaringan gagal, berkas yatim mungkin perlu dibersihkan pengelola.

## Lokasi kode utama
- app/register/[id].tsx — document picker dan registrasi.
- app/document/[id].tsx — pilih, unggah, buka, ganti dan hapus lampiran.
- app/check-in/[id].tsx — GPS, camera permissions, CameraView, capture, validasi dan submit.
- src/services/deviceService.ts — Haversine, Calendar legacy, Haptics, upload ArrayBuffer dan RPC.
- app/my-events.tsx dan app/success.tsx — integrasi fitur baru.
- src/context/EventContext.tsx — mengambil koordinat event, registrasi RPC, kuota.
- app/_layout.tsx — rute baru dilindungi login.
- supabase/schema.sql — schema, RLS, RPC dan storage.

## Batas verifikasi
Versi dependency baru dicocokkan dengan bundledNativeModules.json Expo dari ZIP asli. npm registry tidak bisa diakses dari lingkungan pengerjaan sehingga instalasi lengkap, typecheck dengan library baru, bundling, pengujian HP dan server belum dilakukan. Jangan anggap ini telah lulus demo sebelum tes. Laporan PDF 5–10 halaman merupakan tugas terpisah, belum dibuat pada ZIP ini.
