# 💸 Moneta — Smart Personal Finance & Expense Tracker

Moneta adalah aplikasi web pencatatan keuangan pribadi berbasis **Next.js (App Router)** dengan tampilan **mobile-first** dan dukungan **PWA** (bisa di-install ke layar utama dengan *app shortcuts*). Pantau banyak dompet dengan *Privacy Mode*, catat pemasukan & pengeluaran via **AI Multi-Transaksi & Scan Struk**, dapatkan **AI Insight & Daily Burn Rate**, kelola **tagihan rutin** dan **utang & piutang**, terima **notifikasi real-time (Socket.IO + Web Push)**, hingga ekspor laporan ke **PDF / Excel / Email**.

🌐 **Live Demo:** [https://moneta.my.id](https://moneta.my.id/)

> Repositori ini adalah **frontend client**. Aplikasi ini terhubung ke **REST API & Socket.IO backend** terpisah (lihat bagian [Integrasi Backend](#-integrasi-backend)).

---

## ✨ Fitur Utama

### 🔐 Autentikasi
- Login & registrasi dengan email dan password.
- **Verifikasi email via OTP 6 digit** saat registrasi.
- **Google Sign-In** menggunakan `@react-oauth/google`.
- **Lupa password** multi-langkah: kirim OTP → verifikasi kode → atur password baru.
- Sesi berbasis **JWT** (`localStorage`), otomatis dikirim lewat Axios interceptor dan Socket.IO handshake. Jika token kedaluwarsa (401), sesi dibersihkan dan pengguna diarahkan ke `/auth?session=expired`.

### 🏠 Dashboard & Privacy Mode Global
- Ringkasan **Total Net Worth**, pemasukan, dan pengeluaran bulan berjalan.
- **Privacy Mode Global**: preferensi sembunyikan saldo (`••••••••`) disimpan di `localStorage` dan tersinkron otomatis antara **Dasbor**, **Daily Burn Rate**, dan **Dompet**.
- **Pengeluaran Harian (Daily Burn Rate)**: menghitung rata-rata pengeluaran harian berjalan vs **batas aman harian** berdasarkan sisa anggaran dan sisa hari bulan ini.
- **Banner peringatan anggaran** (≥ 80% / ≥ 100%) dan **banner tagihan jatuh tempo**.
- **Akses Cepat** (6 pintasan): Analitik, Tagihan, Utang, Anggaran, Impian, dan Cetak PDF.

### 💳 Multi Dompet & Transfer
- Kelola dompet **Bank**, **E-Wallet**, **E-Money**, **Tunai**, dan **Investasi** dalam tampilan kartu virtual.
- **Transfer antar dompet** tanpa memengaruhi statistik pengeluaran riil.

### 🧾 Transaksi, AI Multi-Transaksi & Scan Struk
- ✨ **AI Quick Parser Multi-Transaksi**: ketik satu atau beberapa transaksi sekaligus (misal *"beli kopi 25rb gopay sama parkir 5rb cash"*). Jika terdeteksi lebih dari 1 transaksi, muncul daftar preview dengan tombol **Simpan Semua**.
- 📸 **Scan Struk Belanja (Gemini Vision)**: foto/upload struk kasir untuk ekstraksi otomatis nominal, merchant, kategori, tanggal, dan dompet.
- **Halaman Detail Transaksi Khusus** (`/dashboard/transactions/[id]`): klik transaksi dari Dasbor maupun Riwayat langsung membuka halaman detail lengkap (edit, hapus dengan konfirmasi, rincian waktu WIB).
- **Filter Lanjutan**: pencarian ter-debounce, tipe transaksi, dompet, **chip kategori**, dan rentang tanggal.

### 🏷️ Kategori, Anggaran & Impian
- **Kategori Kustom**: ikon dan warna pilihan.
- **Anggaran Bulanan**: batas pengeluaran per kategori + **Salin Anggaran Bulan Lalu (1 Klik)**.
- **Target Impian & Tabungan**: pantau progres tabungan setiap target finansial.

### 🔁 Tagihan Rutin & 🤝 Utang Piutang
- **Tagihan Rutin**: pengingat jatuh tempo (H-1 s/d H-7), pilih dompet pembayaran saat klik **Bayar**, dan sinkronisasi otomatis saldo/transaksi saat mengganti dompet pada tagihan yang sudah lunas bulan berjalan.
- **Utang & Piutang**: tab *Berjalan* dan *Selesai* (dengan pagination bertahap), bayar/terima cicilan, serta blok **Sering Bertransaksi (Lunas)** yang interaktif (ketuk untuk filter kontak).

### 📊 Analitik & Evaluasi Keuangan AI
- **Daily Burn Rate Card**, **Pie Chart** pengeluaran per kategori, dan **Bar Chart** arus kas tahunan (**Recharts**).
- ✨ **Evaluasi Keuangan AI**: tombol **Analisis AI Bulan Ini** yang menganalisis arus kas, kategori terbesar, burn rate, dan anggaran menjadi 3 poin insight + saran hemat. Hasil tersimpan di `localStorage` per periode bulan/tahun lengkap dengan timestamp dan tombol hapus analisis.

### 🔔 Pusat Notifikasi Real-Time (Socket.IO + Web Push)
- **Angka Dinamis di Ikon Lonceng** pada Header yang ter-update real-time via Socket.IO (`/api/socket.io`).
- **Kotak Masuk Notifikasi** (`/dashboard/notifications`): klik notifikasi langsung mengarah ke halaman detail terkait; dilengkapi tombol 1-klik untuk **Filter** (*Semua, Belum Dibaca, Transaksi, Anggaran, Tagihan, Utang, Ringkasan*), **Tandai Semua Dibaca**, dan **Hapus yang Dibaca** (dengan `ConfirmModal`).
- **Pengaturan Push Terpisah** (`/dashboard/notifications/settings`): aktivasi Web Push perangkat (`sw.js`, ikon `moneta-nobg.png`), preferensi per jenis notifikasi, dan tombol test notif.

### 📄 Ekspor & Laporan
- Filter laporan berdasarkan **bulan, tahun, rentang tanggal kustom, dompet, dan tipe transaksi**.
- Pratinjau & unduh **PDF** berlogo Moneta (`jsPDF`), ekspor **Excel (.xlsx)** (`write-excel-file`), atau kirim langsung ke email.

### 🎨 UI/UX, Motion & SEO
- **Moneta Motion System**: transisi *ease-out* (200–260ms), animasi *stagger* daftar, efek tekan `scale: 0.96` *spring-back*, dan modal/dropdown *origin-aware* (terkunci dari klik luar).
- **Terkunci Mobile-First (`max-w-[430px]`)**, Dark/Light Mode (dipindah ke Hub Menu), Skeleton Loading, `ToastViewport`, dan `AmountInput`.
- **PWA & SEO**: `manifest.json` dengan *app shortcuts*, Service Worker offline caching (`sw.js`), `robots.ts`, `sitemap.ts`, `opengraph-image.tsx`, `twitter-image.tsx`, dan JSON-LD `SoftwareApplication`.

---

## 🛠️ Tech Stack

| Kategori | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI Library | React 19 |
| Bahasa | TypeScript |
| Styling | Tailwind CSS v4 |
| Ikon | `lucide-react` |
| Grafik | `recharts` |
| HTTP & Real-Time | `axios`, `socket.io-client` |
| OAuth & Tema | `@react-oauth/google`, `next-themes` |
| Ekspor | `jspdf`, `jspdf-autotable`, `write-excel-file` |
| Push Notif | Web Push API + Service Worker (`/sw.js`) |
| Deployment | Docker (standalone output) di VPS |

---

## 📁 Struktur Proyek

```text
moneta-app/
├── public/                          # Ikon PWA (192x192, 512x512, moneta-nobg.png) & Service Worker (sw.js)
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Landing / launch page
│   │   ├── layout.tsx               # Root layout (metadata SEO, JSON-LD, ToastViewport, PwaInstallModal, mobile frame)
│   │   ├── opengraph-image.tsx      # Generator gambar OpenGraph (1200x630)
│   │   ├── twitter-image.tsx        # Konfigurasi gambar Twitter card
│   │   ├── robots.ts                # Aturan crawl robots.txt
│   │   ├── sitemap.ts               # Generator sitemap.xml
│   │   ├── manifest.json            # PWA manifest + app shortcuts
│   │   ├── auth/page.tsx            # Login/register/OTP/lupa password
│   │   └── dashboard/
│   │       ├── layout.tsx           # Layout terproteksi + NotificationProvider + bottom nav + SW registration
│   │       ├── page.tsx             # Beranda dashboard
│   │       ├── transactions/
│   │       │   ├── page.tsx         # Riwayat, debounce search, filter kategori/dompet/tanggal
│   │       │   └── [id]/page.tsx    # Halaman detail transaksi khusus
│   │       ├── wallets/             # Dompet, transfer, kartu virtual
│   │       ├── categories/          # Kelola kategori
│   │       ├── budgets/             # Anggaran bulanan + salin bulan lalu
│   │       ├── subscriptions/       # Tagihan rutin & langganan
│   │       ├── debts/               # Utang & piutang
│   │       ├── goals/               # Target impian
│   │       ├── stats/               # Analitik, Daily Burn Rate & Evaluasi AI
│   │       ├── export/              # Ekspor PDF / Excel / Email
│   │       ├── notifications/
│   │       │   ├── page.tsx         # Kotak masuk notifikasi real-time
│   │       │   └── settings/page.tsx# Pengaturan push notification & preferensi
│   │       ├── profile/             # Pengaturan profil & keamanan akun
│   │       └── menu/                # Hub fitur terkelompok, tema & pengaturan
│   ├── components/
│   │   ├── cards/                   # SummaryCards, DailyBurnRateCard, ExpenseChart, RecentTx, VirtualWalletCard
│   │   ├── modals/                  # Transaction (+ Multi-AI & Scan Struk), NotificationDetail, Transfer, Wallet, Budget, Goal, Category, Subscription, Debt, PayDebt, Confirm, PdfPreview
│   │   ├── providers/               # NotificationProvider (Socket.IO)
│   │   └── ui/                      # BottomNav, Header, QuickAccess, CustomDropdown, AmountInput, BackLink, Skeletons, ToastViewport, dll.
│   └── lib/
│       ├── api.ts                   # Axios instance + JWT & tzOffset interceptor
│       ├── privacyMode.ts           # Hook Privacy Mode global (localStorage)
│       ├── pushClient.ts            # Helper Service Worker & Web Push subscribe
│       ├── refreshBus.ts            # Event bus silent refresh
│       ├── toast.ts                 # Event emitter toast notifications
│       ├── walletUi.ts              # Helper badge & ikon tipe dompet
│       └── utils.ts                 # Helper formatRupiah, tanggal lokal, jatuh tempo
```

---

## 🔑 Environment Variables

Salin `.env.example` menjadi `.env.local` (development) atau `.env` (build produksi):

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id_here.apps.googleusercontent.com
```

> ⚠️ Variabel berawalan `NEXT_PUBLIC_` ditanam saat **build time**. Jika nilainya berubah, aplikasi harus di-build ulang.

---

## 🚦 Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

---

## 👨‍💻 Pengembang

**Septian Hadi Nugroho**

- LinkedIn: [septian-hadi-nugroho](https://www.linkedin.com/in/septian-hadi-nugroho)
- Instagram: [@septianhnr](https://instagram.com/septianhnr)

---

© Moneta — Kelola Keuangan Pribadi Lebih Mudah.
