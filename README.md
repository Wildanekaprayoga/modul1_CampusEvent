# CampusEvent

Aplikasi kegiatan kampus: eksplorasi event, pendaftaran, kalender, presensi, lampiran, penyimpanan aman, dan notifikasi.

## Menjalankan saat pengembangan
Buka folder yang berisi package.json. Node.js minimal 22.13.0.
```cmd
npm install
npm run typecheck
npm test
npx expo start --go --tunnel -c
```
Expo Go untuk pengembangan; notifikasi push jarak jauh Android diuji di build mandiri.

## Membuat APK Android mandiri (tanpa Expo Go)
```cmd
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile preview
```
Login menggunakan akun yang memiliki akses ke project EAS yang telah tertaut. Jangan jalankan eas init atau ubah package/slug/projectId tanpa mengatur kembali Firebase/EAS. Profil preview menghasilkan APK release internal, bukan development client. Variabel EXPO_PUBLIC yang memang publik disertakan pada profil preview agar bundle mandiri dapat terhubung ke Supabase. Jangan tambahkan secret/service-role key ke file aplikasi. Konfigurasi FCM untuk remote push tetap harus aktif pada akun EAS yang berwenang.

Setelah build berhasil, unduh APK dari halaman EAS, instal pada Android, dan buka ikon CampusEvent. Metro/tunnel tidak diperlukan untuk APK preview. Jika sudah ada APK versi lama, update dengan APK bertanda tangan sama. Jika tanda tangan berbeda, Android mungkin menolak pemasangan; hapus aplikasi lama hanya setelah memastikan data lokal yang diperlukan telah diamankan.

## Branding
- app.json: nama CampusEvent, ikon launcher, adaptive icon Android, dan ikon notifikasi.
- assets/icon.png: ikon utama beresolusi 1024x1024.
- assets/adaptive-icon.png: foreground transparan Android.
- assets/notification-icon.png: ikon notifikasi putih transparan.
- Package Android, slug internal, EAS Project ID, owner, dan Firebase config dipertahankan agar kredensial tetap kompatibel.
- Penjelasan praktikum dipindahkan ke dokumentasi sumber; layar aplikasi hanya menampilkan fungsi pengguna dan diagnostik notifikasi.
- Pengingat, Receiver/Payload, pengiriman push, dan penyimpanan token tetap tersedia agar fungsi dapat diuji.

## Database
Konfigurasi Supabase lama dipertahankan. Jika sudah berfungsi, tidak perlu menjalankan schema lagi. Untuk cek instalasi SQL, gunakan supabase/CEK_HASIL.sql pada proyek yang benar. GPS presensi memerlukan koordinat event yang sesuai dan izin perangkat.

## Panduan pengujian
Dokumentasi sebelumnya tersedia di folder docs (bukan bagian dari UI aplikasi). Petunjuk lama dapat menyebut struktur folder atau branding yang sudah berubah. Untuk menjalankan dan membuat APK, ikuti README utama ini.

TypeScript dan unit test routing telah diperiksa; keberhasilan instalasi APK, pengiriman push, permissions, GPS, kalender, dan koneksi database tetap harus diuji langsung di perangkat Android. File ini adalah kode sumber siap build, bukan APK hasil build yang telah ditandatangani.
