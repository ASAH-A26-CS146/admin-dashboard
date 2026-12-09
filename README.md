# Bloomcraft AI — Admin Dashboard

Panel admin berbasis web untuk mengelola seluruh operasional toko bunga **Bloomcraft AI** — mulai dari aset bunga dan kertas *wrapping* untuk kanvas interaktif, katalog buket siap pesan, jadwal kelas *workshop*, hingga aturan kalkulasi harga dan konfigurasi asisten AI.

![Private](https://img.shields.io/badge/Repository-Private-DC2626?style=flat-square)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Radix UI](https://img.shields.io/badge/Radix_UI-Primitives-161618?style=flat-square&logo=radixui&logoColor=white)

---

## Daftar Isi

- [Tentang Project](#tentang-project)
- [Fitur Utama](#fitur-utama)
- [Tech Stack](#tech-stack)
- [Struktur Direktori](#struktur-direktori)
- [Memulai (Getting Started)](#memulai-getting-started)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Daftar Script](#daftar-script)
- [Ringkasan Endpoint API](#ringkasan-endpoint-api)
- [Deployment](#deployment)

---

## Tentang Project

Aplikasi ini adalah *back-office* yang digunakan oleh *owner* dan tim admin **Bloomcraft AI** agar tidak perlu lagi mengubah data produk, aset kanvas, atau konfigurasi AI secara manual di sisi kode maupun database.

Semua perubahan yang dilakukan di dashboard ini langsung terhubung ke Backend REST API Bloomcraft AI, sehingga konten yang tampil di aplikasi pelanggan (kanvas merangkai buket, halaman katalog, jadwal *workshop*, hingga respons ChatBot AI) selalu sinkron dan mutakhir.

---

## Fitur Utama

- **Ringkasan & Analitik Toko**
  Menampilkan ringkasan jumlah aset aktif, grafik distribusi kategori katalog (*donut chart*), indikator kesiapan konten (*content readiness gauge*), serta pintasan cepat menuju modul pengelolaan.
- **Manajemen Aset Kanvas**
  Kelola empat kategori komponen kanvas interaktif:
  - **Elemen Bunga**: atur nama, harga satuan, tinggi default di kanvas (`defaultHeightPx`), status aktif, dan gambar berlatar transparan.
  - **Fillers**: atur daun atau bunga pelengkap dengan tinggi default kanvas `140 px`, harga per tangkai, dan gambar transparan.
  - **Others**: atur aksesori tambahan (pita, topper, boneka mini, dsb.) dengan tinggi default kanvas `120 px`, harga per item, dan gambar transparan.
  - **Kertas Wrapping**: atur harga dasar, opasitas lapisan depan (`frontLayerOpacity` `0`–`1`), serta gambar dua lapis (lapisan depan dan belakang) agar buket terlihat realistis di kanvas.
- **Manajemen Katalog Produk**
  Tambah, ubah, dan nonaktifkan koleksi buket siap pesan lengkap dengan harga normal, harga diskon, *slug*, kategori dinamis, *occasion*, tag pencarian, komposisi bunga resmi (terhubung ke aset bunga), warna *wrapping*, ukuran, serta konfigurasi opsional **2D Builder Preset** (`wrappingId` dan daftar item kanvas) lengkap dengan tombol *auto-generate*. Data katalog ini juga dipakai sebagai referensi rekomendasi AI.
- **Manajemen Workshop**
  Atur jadwal kelas merangkai bunga mulai dari judul, gambar *banner*, deskripsi, tanggal & jam, lokasi studio, harga tiket, hingga daftar fasilitas yang didapatkan peserta.
- **Pengaturan Toko & Konfigurasi AI**
  - **Profil Toko**: nama *brand*, nomor WhatsApp pemesanan, alamat studio, dan jam operasional.
  - **Aturan Harga AI**: biaya jasa rangkai dasar (*base arrangement fee*), batas skala ukuran (kecil/sedang/besar), *multiplier wrapping*, serta persentase toleransi rentang estimasi harga.
  - **Asisten AI (ChatBot)**: pesan pembuka (*welcome message*) dan daftar pertanyaan lanjutan otomatis (*suggested follow-ups*).
- **Upload & Validasi Media Otomatis**
  Validasi langsung di sisi klien sebelum gambar diunggah ke server — batas ukuran maksimal **5 MB**, wajib format **PNG/WEBP** transparan untuk aset kanvas, serta mendukung **PNG/WEBP/JPG** untuk katalog dan *workshop*.
- **Autentikasi & Pengalaman Pengguna yang Nyaman**
  Login admin berbasis *Bearer Token* dengan pemeriksaan sesi otomatis, dukungan tema gelap & terang (*Dark/Light Mode*), form responsif (*dialog* di desktop dan *sheet/drawer* di mobile), serta notifikasi *toast* yang jelas.

---

## Tech Stack

| Kategori | Teknologi |
| --- | --- |
| **Core Framework** | React 18, TypeScript, Vite 5 |
| **Styling & UI** | Tailwind CSS, Radix UI Primitives, `class-variance-authority`, `lucide-react` |
| **Form & Validasi** | React Hook Form, Zod (`@hookform/resolvers`) |
| **Notifikasi** | Sonner |
| **State & Networking** | React Context API, native `fetch` dengan timeout & *error handling* terpusat |

---

## Struktur Direktori

```text
admin-dashboard/
├── public/
│   ├── _redirects               # Fallback routing SPA untuk static hosting
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── assets/              # Pengelolaan elemen bunga & wrapping kanvas
│   │   ├── auth/                # Halaman login admin
│   │   ├── catalog/             # Pengelolaan katalog produk buket
│   │   ├── common/              # Komponen reusable (uploader, dialog hapus, banner, dll.)
│   │   ├── dashboard/           # Halaman ringkasan & visualisasi metrik
│   │   ├── layout/              # Kerangka layout admin & top header
│   │   ├── settings/            # Pengaturan profil toko, harga AI, & ChatBot
│   │   ├── ui/                  # Komponen dasar berbasis Radix UI + Tailwind
│   │   └── workshops/           # Pengelolaan jadwal kelas workshop
│   ├── config/                  # Pembacaan env & konfigurasi media
│   ├── context/                 # AdminContext (auth & state) & ThemeContext
│   ├── data/                    # Konfigurasi menu navigasi
│   ├── hooks/                   # Custom hooks (mis. useMediaQuery)
│   ├── lib/                     # Utility helper (cn, dll.)
│   ├── services/                # API client & service per domain (auth, assets, catalog, dll.)
│   ├── types/                   # Definisi tipe TypeScript (admin.types.ts)
│   ├── utils/                   # Formatter rupiah/tanggal & validator gambar
│   ├── App.tsx
│   └── main.tsx
├── .env.example                 # Template variabel environment
├── amplify.yml                  # Konfigurasi build & deploy AWS Amplify
├── tailwind.config.js
└── vite.config.ts
```

---

## Memulai (Getting Started)

### Prasyarat

Pastikan perangkat Anda sudah terpasang:

- **Node.js** versi `18.x` atau lebih baru (disarankan LTS)
- **npm** versi `9.x` atau lebih baru
- Akses ke server **Backend REST API Bloomcraft AI** yang sedang berjalan

### Instalasi & Menjalankan Secara Lokal

1. **Clone repository ini**

   ```bash
   git clone <url-repository-internal>
   cd admin-dashboard
   ```

2. **Install seluruh dependencies**

   ```bash
   npm install
   ```

3. **Siapkan file environment**

   Salin `.env.example` menjadi `.env`, lalu sesuaikan URL backend API Anda:

   ```bash
   cp .env.example .env
   ```

4. **Jalankan server development**

   ```bash
   npm run dev
   ```

   Secara default aplikasi akan berjalan di `http://localhost:5174` (sesuai konfigurasi di `vite.config.ts`).

---

## Konfigurasi Environment

Semua variabel environment wajib diawali dengan `VITE_` agar terbaca oleh Vite. Anda cukup mengisi `VITE_API_BASE_URL` — variabel endpoint lainnya bersifat opsional jika ingin melakukan *override* per modul.

| Variabel | Wajib | Default / Keterangan |
| --- | :---: | --- |
| `VITE_API_BASE_URL` | Ya | Base URL Backend REST API, contoh: `https://api.domainanda.com/api/v1` |
| `VITE_API_TIMEOUT_MS` | Tidak | Batas waktu *timeout* request dalam milidetik (`1000`–`60000`, default: `15000`) |
| `VITE_ADMIN_AUTH_API_URL` | Tidak | *Override* endpoint autentikasi (default: `<BASE_URL>/admin/auth`) |
| `VITE_ADMIN_FLOWERS_API_URL` | Tidak | *Override* endpoint aset bunga (default: `<BASE_URL>/admin/assets/flowers`) |
| `VITE_ADMIN_FILLERS_API_URL` | Tidak | *Override* endpoint aset fillers (default: `<BASE_URL>/admin/assets/fillers`) |
| `VITE_ADMIN_OTHERS_API_URL` | Tidak | *Override* endpoint aset others (default: `<BASE_URL>/admin/assets/others`) |
| `VITE_ADMIN_WRAPPINGS_API_URL` | Tidak | *Override* endpoint aset wrapping (default: `<BASE_URL>/admin/assets/wrappings`) |
| `VITE_ADMIN_CATALOG_API_URL` | Tidak | *Override* endpoint katalog produk (default: `<BASE_URL>/admin/catalog`) |
| `VITE_ADMIN_WORKSHOPS_API_URL` | Tidak | *Override* endpoint workshop (default: `<BASE_URL>/admin/workshops`) |
| `VITE_ADMIN_SETTINGS_API_URL` | Tidak | *Override* endpoint pengaturan toko & AI (default: `<BASE_URL>/admin/settings`) |
| `VITE_ADMIN_UPLOAD_API_URL` | Tidak | *Override* endpoint upload media (default: `<BASE_URL>/admin/media/upload`) |
| `VITE_AI_HEALTH_API_URL` | Tidak | *Override* endpoint status kesehatan layanan AI (default: `<BASE_URL>/ai/health`) |

---

## Daftar Script

| Perintah | Deskripsi |
| --- | --- |
| `npm run dev` | Menjalankan Vite dev server dengan *Hot Module Replacement* di port `5174`. |
| `npm run build` | Melakukan pengecekan TypeScript (`tsc -b`) lalu mem-build bundle produksi ke folder `dist/`. |
| `npm run lint` | Menjalankan *type-checking* TypeScript tanpa menghasilkan file output (`tsc --noEmit`). |
| `npm run preview` | Menjalankan server lokal untuk pratinjau hasil build produksi di folder `dist/`. |

---

## Ringkasan Endpoint API

Dashboard ini berkomunikasi dengan backend menggunakan format JSON standar dengan *envelope* respons:

```json
{
  "success": true,
  "message": "Pesan opsional dari server",
  "data": {}
}
```

Seluruh endpoint (kecuali login) menyertakan header `Authorization: Bearer <token>`.

| Modul | Path Default | Keterangan |
| --- | --- | --- |
| **Autentikasi** | `/admin/auth/login`, `/me`, `/logout` | Login admin, validasi sesi aktif, dan logout |
| **Aset Bunga** | `/admin/assets/flowers` | CRUD elemen bunga untuk kanvas |
| **Aset Fillers** | `/admin/assets/fillers` | CRUD elemen filler untuk kanvas (default tinggi `140 px`) |
| **Aset Others** | `/admin/assets/others` | CRUD elemen pelengkap/aksesori untuk kanvas (default tinggi `120 px`) |
| **Aset Wrapping** | `/admin/assets/wrappings` | CRUD kertas *wrapping* depan & belakang beserta `frontLayerOpacity` |
| **Katalog** | `/admin/catalog` | CRUD produk buket siap pesan |
| **Workshop** | `/admin/workshops` | CRUD jadwal kelas merangkai bunga |
| **Pengaturan** | `/admin/settings` | Ambil & perbarui profil toko, aturan harga AI, dan ChatBot |
| **Upload Media** | `/admin/media/upload` | Unggah gambar (`multipart/form-data`) ke folder `flowers`, `fillers`, `others`, `wrappings`, `catalog`, atau `workshops` |
| **AI Health** | `/ai/health` | Cek status koneksi layanan AI (`200 OK` / `503`) dan jumlah produk katalog yang terbaca AI |

---

## Deployment

Project ini menghasilkan *static bundle* (`dist/`) sehingga mudah di-deploy ke berbagai platform hosting modern:

- **AWS Amplify**: Sudah tersedia file [`amplify.yml`](./amplify.yml) yang langsung menjalankan `npm ci` dan `npm run build` dengan direktori output `dist`.
- **Netlify / Cloudflare Pages / Vercel**: File [`public/_redirects`](./public/_redirects) sudah disiapkan untuk menangani *fallback* SPA (`/* /index.html 200`). Pastikan seluruh variabel environment (`VITE_API_BASE_URL`, dsb.) ikut ditambahkan pada pengaturan *environment variables* di platform tujuan.

---

> **Catatan:** Repository ini bersifat **privat (internal Bloomcraft AI)** dan tidak dibuka untuk kontribusi eksternal maupun distribusi publik.
