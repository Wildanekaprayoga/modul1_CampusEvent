# CampusEvent — Demo Modul 6

Panduan utama: [README_MODUL6.md](README_MODUL6.md). Dokumen lama di bawah dipertahankan sebagai referensi Modul sebelumnya.

---

# CampusEvent — Lanjutan Modul 1, 2, dan 3 (Expo SDK 58)

CampusEvent adalah proyek berkelanjutan. Fitur Modul 1 dan Modul 2 dari proyek sebelumnya dipertahankan, kemudian Modul 3 ditambahkan melalui fitur **Kalender Hari Libur Nasional** yang mengambil data dari External API.

## Fitur yang dipertahankan

- Home berisi daftar event kampus.
- Search dan filter kategori.
- Halaman detail event dengan dynamic route.
- Favorite menggunakan state.
- Form registrasi nama dan NIM.
- Seat berkurang satu setelah registrasi berhasil.
- Jumlah seat terbaru terlihat kembali di Home, Detail, dan Success.
- Navigasi Expo Router: `router.push()`, `router.back()`, `router.replace()`, dan `router.canGoBack()`.

## Fitur tambahan Modul 3

- Mengambil data hari libur Indonesia dari Nager.Date External API.
- Mengubah response API menjadi Array of Object bertipe `HolidayItem` menggunakan TypeScript Interface.
- Menggunakan `fetch()` sebagai pre-built asynchronous function.
- Menggunakan custom `async function fetchNationalHolidays()`.
- Menggunakan `Promise`, `resolve()`, dan `reject()` melalui `getNationalHolidays()`.
- Menggunakan `.then()`, `.catch()`, dan `.finally()` pada halaman Kalender.
- Menampilkan loading, error, retry, dan daftar data API.

Endpoint yang digunakan:

```text
https://date.nager.at/api/v3/PublicHolidays/{tahun}/ID
```

Tahun diambil otomatis dari perangkat saat aplikasi dijalankan. Koneksi internet diperlukan untuk memuat data.

## Persiapan dan menjalankan aplikasi

Persyaratan Node.js: minimal `22.13.x`.

Jalankan perintah berikut dari folder yang berisi `package.json`:

```bash
npm install
npx expo install --fix
npx expo-doctor
npx expo start --go
```

Jika QR tidak dapat dipindai melalui jaringan lokal, gunakan:

```bash
npx expo start --tunnel
```

Expo SDK 58 menggunakan React Native 0.88 dan React 19.3. Pastikan Expo Go pada HP mendukung SDK 58.

## Struktur folder penting

```text
CampusEvent_SDK58/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── holidays.tsx
│   ├── event/
│   │   └── [id].tsx
│   ├── register/
│   │   └── [id].tsx
│   └── success.tsx
├── src/
│   ├── context/
│   │   └── EventContext.tsx
│   ├── data/
│   │   └── events.ts
│   ├── services/
│   │   └── holidayService.ts
│   ├── styles/
│   │   └── styles.ts
│   └── types/
│       └── holiday.ts
├── DEMO_MODUL_2.md
├── DEMO_MODUL_3.md
├── README.md
├── app.json
├── package.json
└── tsconfig.json
```

## Dokumen panduan demo

Buka `DEMO_MODUL_3.md` untuk melihat pemetaan kode dengan rubrik, urutan output yang perlu ditunjukkan, dan contoh pertanyaan asisten praktikum.

**Catatan penilaian:** proyek ini ditujukan untuk bagian Tugas Pekan Demo (60%). Codelab 1 memiliki bobot tersendiri sebesar 40% pada rubrik Modul 3 dan perlu ditunjukkan/dikerjakan sesuai instruksi Codelab 1 di modul.
