# Bukti implementasi Demo Modul 4

Rubrik Assignment pada halaman 34 bernilai 60%. Codelab 1–5 bernilai 40%.

| Kriteria | Bobot | Bukti saat demo |
| --- | --- | --- |
| Secure Token Storage | 5% | Di Android/iOS, buka `app/vault.tsx`. Simpan token uji, tutup dan buka kembali aplikasi, muat token, lalu hapus dan muat lagi. Tunjukkan adapter penyimpanan sesi di `src/supabase.ts`. |
| Supabase Auth Flow | 10% | Di `app/login.tsx`, daftar, coba password salah, lalu login dengan benar. Tunjukkan indikator proses saat kirim formulir dan status keluar di `app/index.tsx`. Jika konfirmasi email aktif, konfirmasi akun sebelum login. |
| Global AuthContext & Real-time Session Subscription | 5% | Tutup dan buka kembali aplikasi setelah login. Tunjukkan pemulihan sesi native serta perubahan layar setelah logout melalui `src/context/AuthContext.tsx`. |
| Route Protection Guards | 5% | Saat logout, buka deep link `campusevent://event/1` pada build yang menggunakan skema tersebut atau gunakan URL Expo Go yang sesuai. Aplikasi harus mengarahkan ke login. Logout lagi setelah membuka halaman privat dan pastikan tombol Back tidak membukanya. |
| Answer Question | 15% | Jelaskan alur sesi, peran SecureStore, serta hubungan antara guard dan RLS. |
| Completing Challenge | 20% | Ubah kode secara langsung dalam lima menit sesuai permintaan aslab. |

## Tanya jawab

- **Apa yang terjadi saat aplikasi dibuka?** Supabase membaca sesi native melalui SecureStore dan mengirim `INITIAL_SESSION`. `AuthContext` memperbarui state dari `onAuthStateChange` dan menampilkan loading hingga status sesi tersedia. Mode web menyimpan sesi di memori selama halaman terbuka.
- **Bagaimana layar berubah saat login atau logout?** Event auth memperbarui sesi global. `Stack.Protected` menggunakan status pengguna untuk menentukan rute yang dapat dibuka dan menghapus rute yang kehilangan akses dari riwayat.
- **Mengapa perlu guard dan RLS?** Guard mengendalikan navigasi di aplikasi. RLS mengendalikan akses langsung ke data di Supabase menggunakan `auth.uid()`. RPC reservasi memvalidasi pengguna dan mengunci baris event agar perebutan kursi diproses secara atomik.

## Latihan live coding

Berlatih mengosongkan input password saat mode daftar atau login berubah. Temukan tombol pengalih mode di `app/login.tsx`, tambahkan pengosongan state password, lalu verifikasi kedua arah perpindahan dan validasi form. Aslab menentukan perubahan sebenarnya saat demo.

## Uji database dan fitur sebelumnya

Dengan akun A, daftar satu event dan periksa jumlah kursi serta halaman Event Saya. Keluar, masuk dengan akun B, dan pastikan pendaftaran A tidak muncul. Kembali ke akun A, batalkan pendaftaran, dan periksa jumlah kursi. Uji juga pencarian, filter, detail event, dan API hari libur.
