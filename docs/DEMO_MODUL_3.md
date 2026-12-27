# Panduan Demo Modul 3 — CampusEvent

## 1. Tujuan fitur yang ditambahkan

CampusEvent memiliki fitur Kalender Hari Libur Nasional. Fitur ini meminta data dari Nager.Date API, menerima response JSON, mengubahnya menjadi Object sesuai TypeScript Interface, kemudian menampilkan daftar hari libur di aplikasi.

## 2. Pemetaan dengan rubrik penilaian

| Kriteria pada modul | Letak penerapan dalam proyek | Yang ditunjukkan saat demo |
|---|---|---|
| Mengambil data dari External API | `src/services/holidayService.ts` | URL API dan pemanggilan `fetch()` |
| Memasukkan data ke Object menggunakan Interface | `src/types/holiday.ts` dan `holidayService.ts` | Interface `HolidayApiItem`, `HolidayItem`, dan `holidayObjects.map()` |
| Custom Async Function | `fetchNationalHolidays()` di `holidayService.ts` | Kata kunci `async`, `await`, dan return `Promise<HolidayItem[]>` |
| Pre-built Async Function | `fetch()` di `holidayService.ts` | `fetch()` mengirim HTTP GET request dan mengembalikan Promise<Response> |
| Promise dan `resolve()` | `getNationalHolidays()` di `holidayService.ts` | `new Promise<HolidayItem[]>` dan `resolve(holidayObjects)` ketika berhasil |
| Promise dan `reject()` | `getNationalHolidays()` di `holidayService.ts` | `reject(error)` ketika proses gagal |
| `.then()` | `app/holidays.tsx` | Menyimpan hasil API ke state `holidays` |
| Error handling | `app/holidays.tsx` | `.catch()` menampilkan pesan error dan tombol Coba Lagi |
| Loading | `app/holidays.tsx` | `loading` dan `ActivityIndicator` |
| Modifikasi kode langsung | Dilakukan saat demo sesuai instruksi asisten | Praktikkan mengubah tahun API atau menambahkan filter data |

## 3. Urutan output yang ditunjukkan

1. Jalankan aplikasi dan tunjukkan Home CampusEvent.
2. Tunjukkan daftar event, pencarian, kategori, dan fitur Modul 2 tetap berjalan.
3. Pilih salah satu event, buka Detail, lalu tunjukkan jumlah seat.
4. Lakukan registrasi dengan nama dan NIM. Tunjukkan seat berkurang satu setelah berhasil.
5. Kembali ke Home dan tunjukkan angka seat yang sudah diperbarui.
6. Dari Home, tekan kartu **Kalender Hari Libur Nasional**.
7. Tunjukkan indikator **Mengambil data...** saat request berlangsung.
8. Setelah request selesai, tunjukkan daftar hari libur yang berasal dari API.
9. Tekan **Refresh** untuk mengulang request.
10. Jika ingin menunjukkan error handling, matikan koneksi internet lalu tekan Refresh. Tunjukkan pesan gagal dan tombol Coba Lagi. Nyalakan internet kembali untuk memulihkan data.

## 4. Penjelasan kode yang perlu dihafalkan

### A. Interface

File: `src/types/holiday.ts`

- `HolidayApiItem` menjelaskan bentuk response yang diterima dari API.
- `HolidayItem` menjelaskan bentuk Object yang digunakan aplikasi.
- Interface membantu TypeScript memeriksa struktur data.

### B. Pre-built Async Function

File: `src/services/holidayService.ts`

- `fetch()` adalah fungsi bawaan untuk mengirim HTTP request.
- `fetch()` bersifat asynchronous dan mengembalikan Promise.
- `await response.json()` menunggu proses membaca JSON selesai.

### C. Custom Async Function

File: `src/services/holidayService.ts`

- `fetchNationalHolidays()` adalah fungsi buatan sendiri.
- Kata kunci `async` membuat fungsi mengembalikan Promise.
- `await` menunggu response API dan proses JSON.
- Data mentah diubah menjadi `HolidayItem[]`.

### D. Promise, resolve, dan reject

File: `src/services/holidayService.ts`

- `new Promise()` membuat Promise baru.
- `resolve(holidayObjects)` menandakan proses berhasil dan mengirim data.
- `reject(error)` menandakan proses gagal dan mengirim alasan kegagalan.

### E. then, catch, finally

File: `app/holidays.tsx`

- `.then()` dijalankan ketika Promise berhasil.
- `.catch()` dijalankan ketika Promise gagal.
- `.finally()` dijalankan setelah proses selesai, baik berhasil maupun gagal.

## 5. Contoh pertanyaan dan jawaban demo

**1. Apa perbedaan synchronous dan asynchronous?**

Synchronous menjalankan tugas secara berurutan dan menunggu tugas sebelumnya selesai. Asynchronous memungkinkan proses yang membutuhkan waktu berjalan tanpa menghentikan seluruh proses aplikasi.

**2. Apa itu API?**

API adalah perantara agar aplikasi dapat meminta dan menerima data dari sistem atau server lain.

**3. Apa fungsi fetch()?**

fetch() digunakan untuk mengirim HTTP request ke endpoint API dan mengembalikan Promise berisi response.

**4. Apa itu Promise?**

Promise adalah object yang mewakili hasil proses asynchronous yang belum selesai. Hasilnya dapat berhasil atau gagal.

**5. Apa fungsi async dan await?**

`async` menandai fungsi asynchronous dan membuat fungsi mengembalikan Promise. `await` menunggu Promise selesai sebelum menjalankan baris berikutnya di dalam fungsi async.

**6. Apa perbedaan resolve() dan reject()?**

`resolve()` dipanggil saat proses berhasil. `reject()` dipanggil saat proses gagal.

**7. Apa fungsi then()?**

`.then()` menjalankan callback ketika Promise berhasil dan menerima nilai hasil Promise.

**8. Apa fungsi catch()?**

`.catch()` menangani error atau Promise yang ditolak.

**9. Mengapa menggunakan Interface?**

Interface menentukan bentuk data sehingga properti object lebih terstruktur dan dapat diperiksa oleh TypeScript.

**10. Mengapa data API diubah menjadi Object?**

Agar response memiliki struktur yang sesuai dengan kebutuhan aplikasi dan mudah ditampilkan atau diolah.

**11. Apa yang terjadi ketika API gagal diakses?**

Promise ditolak, `.catch()` menangani error, pesan error ditampilkan, dan pengguna dapat mencoba kembali.

**12. Mengapa ada loading?**

Karena request API membutuhkan waktu. Loading memberi tahu pengguna bahwa aplikasi sedang mengambil data.

## 6. Latihan modifikasi langsung

Latihan berikut untuk mempersiapkan bagian modifikasi kode (15%). Jangan hanya menghafal; pahami lokasi dan alurnya.

1. Ubah tahun yang dikirim ke `fetchNationalHolidays(year)` agar data tahun tertentu diminta.
2. Tambahkan filter agar hanya hari libur dengan nama tertentu yang ditampilkan.
3. Ubah teks loading atau pesan error di `app/holidays.tsx`.
4. Tunjukkan bagian `resolve()` dan jelaskan kapan bagian tersebut dipanggil.
5. Tunjukkan bagian `reject()` dan jelaskan bagaimana error diteruskan ke `.catch()`.

## 7. Catatan penting

- Fitur kalender memerlukan koneksi internet karena data berasal dari External API.
- Data seat pada proyek ini tetap menggunakan state lokal seperti versi Modul 2; data seat akan kembali ke nilai awal setelah aplikasi dimulai ulang.
- Bobot Codelab 1 sebesar 40% terpisah dari Tugas Pekan Demo sebesar 60%. File proyek CampusEvent ini mengerjakan pengembangan Tugas Pekan Demo, bukan menggantikan Codelab 1.
- Asisten dapat meminta modifikasi kode yang berbeda dari contoh latihan. Praktikan harus memahami alur kode, bukan hanya menghafal jawaban.
