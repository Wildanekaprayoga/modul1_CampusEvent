# CampusEvent — Demo Modul 6: Push Notification
Lanjutan langsung ZIP CampusEvent Modul 5 (Expo SDK 58). Tema, autentikasi Supabase, registrasi, check-in, kalender, dokumen dan secure vault tetap dipertahankan. Tidak perlu membuat database baru.

## 1. Jalankan dari VS Code (Windows)
1. Ekstrak ZIP, buka folder yang berisi package.json. Gunakan Node.js >= 22.13.0.
2. Di terminal:
   ```powershell
   npm ci
   npm run typecheck
   npm test
   npx expo start --go -c
   ```
3. Pakai Expo Go yang cocok dengan SDK 58. Scan QR, login dengan akun CampusEvent lama atau buat akun di aplikasi. Supabase publishable config dari ZIP lama tetap tersedia di .env; jangan commit .env ke GitHub.
4. Home sekarang punya tombol Notifikasi Lokal dan Push Notification. Jika koneksi LAN bermasalah, coba `npx expo start --go --tunnel -c`.

**Penting:** Modul menyebut Expo Go untuk pengujian remote push, tetapi Android Expo Go SDK 53 ke atas tidak mendukung remote push. Untuk rubrik token dan remote push, wajib gunakan development build dengan kredensial sebenarnya. Expo Go masih bisa menguji local notification.

## 2. Konfigurasi push jarak jauh (Android, sekali per proyek)
Tidak ada token palsu, projectId rekaan, maupun file Firebase palsu di ZIP ini. Siapkan dengan akun Expo/Firebase kelompok sendiri.

1. Jalankan dari root project:
   ```powershell
   npx eas-cli@latest login
   npx eas-cli@latest init
   ```
   Pilih atau buat proyek EAS milik kelompok. EAS menambahkan extra.eas.projectId di app.json. Pastikan proyek yang dipilih sesuai slug saat ini; jika kelompok sudah punya EAS project gunakan proyek tersebut.
2. Pada https://console.firebase.google.com/ buat/pilih proyek Firebase, tambah aplikasi Android dengan package **com.campusevent.demo** (harus sama dengan app.json). Unduh google-services.json dan simpan di folder yang sama dengan package.json.
3. Edit bagian android di app.json, menjadi:
   ```json
   "android": {
     "package": "com.campusevent.demo",
     "permissions": ["android.permission.SCHEDULE_EXACT_ALARM"],
     "googleServicesFile": "./google-services.json"
   }
   ```
   Jangan menghapus konfigurasi expo-notifications atau projectId EAS.
4. Buat atau gunakan service account dengan peran Firebase Cloud Messaging API Admin, pastikan FCM HTTP v1 aktif. Simpan file kunci service account **di luar folder project**, jangan commit atau bagikan. Jalankan `npx eas-cli@latest credentials`, pilih Android lalu profil development, dan kelola Google Service Account Key for Push Notifications (FCM V1). Upload kunci tersebut sesuai petunjuk CLI. Bisa juga lewat Expo dashboard.
5. Build APK development (file eas.json sudah disiapkan):
   ```powershell
   npx eas-cli@latest build --platform android --profile development
   ```
   Tunggu selesai, unduh APK dari EAS, instal pada HP Android fisik. Lalu di terminal VS Code:
   ```powershell
   npx expo start --dev-client -c
   ```
   Buka development build CampusEvent yang baru dipasang, bukan Expo Go, lalu hubungkan ke Metro. Jika perlu tambahkan --tunnel.
6. Masuk ke CampusEvent, buka Push Notification, tekan Daftarkan Perangkat / Ambil Token, izinkan notifikasi. Token asli akan ditampilkan bila izin, FCM, EAS, dan internet berfungsi.
7. Untuk iOS, diperlukan development build dengan kredensial APNs dan provisioning perangkat yang sesuai; panduan ini fokus pada Android.

Referensi resmi:
- https://docs.expo.dev/versions/latest/sdk/notifications/
- https://docs.expo.dev/push-notifications/push-notifications-setup/
- https://docs.expo.dev/push-notifications/fcm-credentials/

## 3. Urutan demo sesuai rubrik halaman 26–27
| Bobot | Kriteria | Cara menunjukkan hasil |
|---|---|---|
| 5% | Lokal & terjadwal | Home > Notifikasi Lokal > aktifkan izin > Kirim Notifikasi Instan; banner muncul. Pada Android 12+, izinkan Alarm Tepat Waktu jika diminta (gunakan development build jika tidak tersedia di Expo Go). Tekan Jadwalkan 5 Detik, tunggu banner. Tanpa izin exact alarm, OS dapat menunda waktu pengiriman. Isi jam pengingat harian dengan format HH:MM (contoh 08:30), jadwalkan, cek ID dan batalkan satu pengingat; buat dua dan pastikan yang lain tetap ada. |
| 5% | Token push | Development build > Push Notification > Daftarkan Perangkat > perlihatkan ExpoPushToken/ExponentPushToken asli dan Salin Token. |
| 10% | Remote push | Buka https://expo.dev/notifications; tempel token, title, body, data JSON, kirim; tunjukkan pesan muncul di HP. Alternatif tombol Kirim Push ke HP Ini (HTTP) mengirim sungguhan ke Expo API. Receipt OK bukan bukti banner sampai. |
| 15% | Receiver & routing | Pilih event pada layar Lokal/Push, ketuk banner -> Event Detail. Payload /my-events -> Event Saya. Uji foreground, background dan cold start dengan aplikasi dihapus dari recent apps (jangan Force Stop dari pengaturan Android). Payload tanpa tujuan/tujuan tidak dikenal -> Home. Lihat log payload pada layar Lokal/Push. |
| 15% | Jawab pertanyaan | Pelajari ringkasan kode di bawah. Dilakukan langsung oleh praktikan. |
| 20% | Live coding | Latihan modifikasi di bawah. Penilaian bergantung pada permintaan asisten lab. |
| 30% | Codelab 1–3 | Tugas terpisah dari Demo; ZIP ini fokus pada Demo dan tidak mengaku menyelesaikan tugas Codelab. |

### Payload untuk Expo Push Tool
Title: CampusEvent • Pengumuman
Body: Cek informasi terbaru event kampus.
Data JSON: 
```json
{"screen":"/event/[id]","eventId":"1"}
```
Pakai ID event yang ada di database Anda. Alternatif:
```json
{"screen":"/my-events"}
```
Jika tersedia, gunakan channel ID **campus-events**, sound default, priority high.

## 4. Uji lifecycle
- Foreground: biarkan layar Push atau Lokal terbuka; kirim pesan. Banner dan log foreground muncul, layar tidak pindah sebelum diketuk.
- Background: tekan Home HP, kirim push, buka tray dan ketuk notifikasi. Aplikasi menuju screen payload.
- Cold start: tutup aplikasi dari recent apps, kirim push, ketuk banner. Setelah navigasi dan sesi login siap, aplikasi menuju screen payload. Jika belum login, login dulu untuk membuka tujuan. Jangan force-stop karena Android dapat menahan notifikasi.
- Fallback: kirim data {} atau {"screen":"/tidak-ada"}, ketuk banner -> beranda.
- Izin ditolak: pesan error muncul, aplikasi tetap dapat digunakan; aktifkan kembali di Pengaturan HP.
- Pembatalan: jadwalkan dua pengingat harian, batalkan satu berdasarkan ID, cek pengingat lainnya tetap terjadwal. Uji juga batalkan pengingat 5 detik segera sebelum tampil.

## 5. Kode dan live modification
- app/local.tsx: tombol, daftar jadwal, pembatalan spesifik, status dan payload.
- app/push.tsx: pendaftaran token, clipboard, uji HTTP, ticket dan receipt, payload.
- src/services/notificationService.ts: foreground handler, permission, channel Android, schedule, cancel, token, HTTP.
- src/notifications/NotificationContext.tsx: listener foreground, listener respons tap, cold start, cleanup, tunggu sesi dan navigator siap.
- src/notifications/routes.ts: routing payload dengan daftar rute yang diizinkan, fallback Home. ID event dinamis divalidasi.
- app/_layout.tsx: pemasangan provider pada root dan protected routes.
- app/index.tsx: akses menu baru. app/document/[id].tsx: memperbaiki nama file modifikasi.tsx yang tidak cocok dengan dynamic route Modul 5.
- app.json + eas.json: plugin notification dan profil development build.

Contoh pertanyaan:
1. Lokal vs remote? Lokal dijadwalkan OS tanpa internet; remote datang dari server melalui Expo/FCM/APNs.
2. Mengapa foreground handler? Agar banner dan suara tetap ditampilkan saat aplikasi aktif.
3. Mengapa simpan ID? Untuk membatalkan notifikasi spesifik; daftar mengambil kembali ID dari scheduler OS setelah layar dibuka lagi.
4. Mengapa Project ID? Menghubungkan token dengan proyek EAS yang benar.
5. Mengapa listener dibersihkan? Menghindari registrasi callback ganda dan kebocoran memori.
6. Perbedaan received dan response? Received mendeteksi pesan masuk, response mendeteksi tindakan pengguna mengetuk notifikasi. Cold start dibaca lewat getLastNotificationResponseAsync.
7. Bagaimana routing? Data screen dan eventId dipetakan ke Expo Router hanya setelah user/navigator siap; tidak dikenal kembali Home.

Latihan live:
- Ubah seconds: 5 menjadi 10 pada scheduleEventNotification dan sesuaikan tulisan UI.
- Pilih waktu pengingat harian dari kolom HH:MM, lalu pastikan jam dan menit tersimpan pada jadwal.
- Modifikasi data.screen menjadi /holidays untuk uji routing.
- Tambahkan tujuan yang aman di routeToMissionScreen dan test-nya; gunakan route yang sudah terdaftar.
- Coba jadwalkan 2 notifikasi, batalkan satu berdasarkan ID (bukan membatalkan semua).

## 6. Status verifikasi
- Dependency Expo SDK 58 ditambahkan dengan npm dan patch compatibility dependency lama diselaraskan; lockfile diperbarui. Pemeriksaan expo install --check: kompatibel. TypeScript tsc --noEmit: lulus.
- Unit test routing: 3 kelompok pengujian lulus (tujuan statis, ID detail valid, fallback).
- Expo config valid dan export bundle Android/Hermes berhasil.
- Fitur Modul 1–5 tidak dibangun ulang; database dan pengujian fisik perlu dilakukan menggunakan akun serta perangkat kelompok. Rute dokumen yang tidak sesuai diperbaiki.
- Belum ada uji native di HP maupun pengiriman FCM sungguhan dari akun kelompok; tidak ada klaim banner/receipt/token nyata telah diterima. Selesaikan langkah 2–4 sebelum demo.
- node_modules dan cache Expo sengaja tidak dimasukkan: npm ci memasang paket sesuai platform dengan lockfile. Tidak ada APK jadi karena konfigurasi FCM/EAS khusus kelompok belum tersedia.
