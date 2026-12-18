<div align="center">

<img src="public/favicon.svg" width="76" alt="Logo Nexora" />

# Nexora

**Platform SaaS untuk mengelola produk, pelanggan, pesanan, tim, dan langganan bisnis — dari satu dashboard.**

Landing publik + pricing, autentikasi, multi-workspace, dashboard real-time, CRUD lengkap, billing per paket, dan API keys. Semua fitur langsung terhubung ke data workspace Anda.

<br/>

![Vue 3](https://img.shields.io/badge/Vue.js-3.x-42b883?style=for-the-badge&logo=vue.js&logoColor=white)
![Vite 5](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-2.x-FFD859?style=for-the-badge&logo=pinia&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

![License](https://img.shields.io/badge/License-Apache_2.0-blue?style=for-the-badge)
![Version](https://img.shields.io/github/package-json/v/rezkihunter/nexora-saas?style=for-the-badge&label=version&color=blueviolet)
![Repo Size](https://img.shields.io/github/repo-size/rezkihunter/nexora-saas?style=for-the-badge&color=informational)

[Fitur](#fitur-utama) · [Paket & Harga](#paket--harga) · [Demo Akun](#demo-akun) · [Mulai Cepat](#memulai-cepat) · [Lisensi](#lisensi)

</div>

---

## Daftar Isi

- [Fitur Utama](#fitur-utama)
- [Paket & Harga](#paket--harga)
- [Demo Akun](#demo-akun)
- [Mulai Cepat](#memulai-cepat)
- [Alur Pemakaian](#alur-pemakaian)
- [Stack Teknologi](#stack-teknologi)
- [Struktur Project](#struktur-project)
- [Penyimpanan & Keamanan](#penyimpanan--keamanan)
- [Catatan Mode Aplikasi](#catatan-mode-aplikasi)
- [Kontribusi](#kontribusi)
- [Lisensi](#lisensi)

---

## Fitur Utama

### Landing Page & Pricing

- Hero, showcase dashboard, grid fitur, dan FAQ accordion interaktif.
- Pricing SaaS 3 paket dengan **toggle bulanan/tahunan** (tahunan hemat 20%).
- Tombol pilih paket membawa pilihan plan & siklus ke formulir registrasi.

### Autentikasi

- Registrasi: nama, email, nama workspace, pilihan paket — validasi password minimal 8 karakter + konfirmasi.
- Login menerima **email atau username** (mis. `ega`).
- Password tidak pernah disimpan polos: di-hash **SHA-256 + salt unik per akun**.
- Sesi persisten per perangkat; halaman `/app/*` terproteksi route guard.

### Multi-Workspace

- Satu akun dapat membuat banyak workspace dan berpindah dari sidebar.
- Setiap workspace terisolasi penuh: produk, pelanggan, pesanan, tim, langganan, invoice, dan API key masing-masing.
- Setiap workspace baru otomatis terisi data contoh siap eksplorasi.

### Dashboard

- Kartu ringkasan: pendapatan pesanan selesai, pesanan pending, produk aktif, pelanggan.
- Grafik pendapatan 7 hari terakhir (SVG, terhitung dari pesanan berstatus *completed*).
- Daftar pesanan terbaru + peringatan **stok menipis** (≤ 10 unit).
- Bar pemakaian kuota paket (produk, pelanggan, anggota tim).

### Produk

- CRUD produk: nama, kategori, harga (Rp), stok.
- Pencarian nama + filter kategori, badge status stok (aman / menipis / habis).
- Limit jumlah produk per paket ditegakkan otomatis.

### Pelanggan

- CRUD pelanggan: nama, email, telepon, perusahaan.
- Pencarian nama/email/perusahaan dan hitungan total pesanan per pelanggan.
- Limit pelanggan per paket ditegakkan otomatis.

### Pesanan

- Buat pesanan multi-item dari beberapa produk sekaligus.
- **Stok otomatis berkurang** saat pesanan dibuat. Stok tidak cukup → pesanan ditolak dengan pesan jelas.
- Status: `pending` → `completed` / `cancelled`. Pembatalan **mengembalikan stok**; penghapusan pesanan aktif juga mengembalikan stok.
- Total terhitung otomatis dari harga produk × jumlah.

### Tim & Role

| Role | Kelola data bisnis | Undang/ubah/hapus anggota | Buat & cabut API key | Workspace |
|---|---|---|---|---|
| Owner | Ya | Ya | Ya | Pemilik workspace |
| Admin | Ya | Ya | Ya | — |
| Member | Ya | Tidak | Tidak | — |

- Undang anggota by nama + email + role (`admin` / `member`); status awal `invited`.
- Role owner tidak dapat diubah atau dihapus.
- Limit anggota tim mengikuti paket.

### Billing & Langganan

- Ganti paket dan siklus (bulanan/tahunan) kapan saja dari halaman Billing.
- Checkout kartu: validasi nomor 16 digit (format otomatis per 4 digit), kedaluwarsa `MM/YY`, CVC, deteksi brand (Visa/Mastercard/Amex). **Hanya 4 digit terakhir yang disimpan.**
- Paket berbayar wajib metode pembayaran; paket gratis langsung aktif.
- Setiap perubahan paket menghasilkan **invoice baru** berstatus lunas lengkap dengan riwayatnya.
- Ringkasan paket aktif, metode pembayaran tersimpan, dan pemakaian kuota.

### Pengaturan & API Keys

- Ubah profil, nama workspace (slug ter-update otomatis), dan kata sandi.
- Generate API key per workspace: key asli **hanya ditampilkan sekali** (bisa disalin), yang disimpan hanya prefix + hash SHA-256.
- Cabut API key kapan saja.

---

## Paket & Harga

Harga per bulan, dalam Rupiah. Diedit dari satu sumber: `src/data/plans.ts`.

| Paket | Bulanan | Tahunan (/bln) | Total tagih tahunan | Produk | Pelanggan | Tim | Pesanan |
|---|---|---|---|---|---|---|---|
| **Starter** | Rp 0 | Rp 0 | Rp 0 | 10 | 25 | 1 | 50 |
| **Pro** | Rp 149.000 | Rp 119.000 | Rp 1.428.000 | 100 | 500 | 10 | Tanpa batas |
| **Business** | Rp 449.000 | Rp 359.000 | Rp 4.308.000 | Tanpa batas | Tanpa batas | Tanpa batas | Tanpa batas |

Limit yang tercapai akan memblokir penambahan data terkait dan mengarahkan pengguna untuk upgrade di halaman Billing.

---

## Demo Akun

Akun lokal siap pakai (dibuat otomatis saat aplikasi pertama kali dimuat):

| Field | Nilai |
|---|---|
| Username / Email | `ega` / `ega@nexora.local` |
| Password | `113322` |
| Workspace | Workspace Ega (paket Starter) |

> Akun ini khusus mode lokal/demo di browser Anda. Setelah login pertama, ganti password di **Pengaturan → Keamanan**, dan jangan gunakan password yang sama untuk layanan lain.

**Data contoh di setiap workspace baru:** 8 produk (Laptop, Smartphone, Headphones, Tablet, Monitor 27", Keyboard Mechanical, Mouse Wireless, Webcam HD), 5 pelanggan, dan 6 pesanan (4 selesai, 2 pending) — cukup untuk langsung mencoba dashboard, stok, dan grafik pendapatan.

---

## Memulai Cepat

**Prasyarat:** Node.js 20+ dan npm.

```bash
# 1. Clone repo
git clone https://github.com/rezkihunter/nexora-saas.git
cd nexora-saas

# 2. Install dependensi
npm install

# 3. Jalankan server pengembangan
npm run dev
```

Buka **http://localhost:5173**, lalu login dengan akun demo di atas.

Di Termux/Android dev server terikat ke `0.0.0.0:5173` (strict port) dengan file polling, sehingga bisa dibuka dari browser HP. Ingin port lain?

```bash
npm run dev -- --port 8000   # http://localhost:8000
```

### Scripts

| Script | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan Vite (port 5173) |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Pratinjau hasil build produksi |
| `npm run typecheck` | Cek tipe TypeScript + Vue SFC (`vue-tsc`) |
| `npm run lint` | Lint ESLint (Vue 3 + TypeScript) |

> Script dijalankan via `node node_modules/...` agar kompatibel di Termux yang tidak selalu bisa mengeksekusi binary `node_modules/.bin` secara langsung.

---

## Alur Pemakaian

1. **Masuk** dengan akun demo (`ega` / `113322`) atau **daftar akun baru** — workspace + data contoh langsung dibuat.
2. **Dashboard** — lihat pendapatan, pesanan pending, stok menipis, dan grafik 7 hari.
3. **Produk** — tambah/edit produk, pantau stok, dan filter berdasarkan kategori.
4. **Pelanggan** — daftarkan pelanggan baru atau perusahaan.
5. **Pesanan** — buat pesanan multi-item; stok produk otomatis berkurang. Ubah status menjadi *Selesai* atau *Dibatalkan* (stok kembali).
6. **Tim** — undang admin/member (owner & admin saja).
7. **Billing** — naik/turun paket, checkout kartu, dan lihat invoice.
8. **Pengaturan** — ganti profil & kata sandi, lalu buat API key bila perlu integrasi.

---

## Stack Teknologi

| Teknologi | Peran |
|---|---|
| Vue 3 | Framework UI (Composition API + `<script setup>`) |
| Vite 5 | Dev server & bundler |
| TypeScript 5 | Type safety end-to-end (store, views, router) |
| Pinia | State management: `auth`, `app` (workspace), `ui` (toast) |
| Vue Router 4 | Routing SPA + route guard autentikasi |
| Tailwind CSS 3 | Utility-first styling |
| ESLint 8 + vue-tsc | Linting & typecheck |

---

## Struktur Project

```
nexora-saas/
├── public/
│   └── favicon.svg              logo aplikasi
├── src/
│   ├── data/
│   │   └── plans.ts             definisi paket, harga, limit
│   ├── lib/
│   │   ├── crypto.ts            uid, hash SHA-256 (+fallback non-HTTPS), slug, API key
│   │   └── format.ts            format Rupiah, tanggal, inisial nama
│   ├── store/
│   │   ├── auth.ts              akun, sesi, registrasi/login, akun lokal demo
│   │   ├── app.ts               workspace + produk/pelanggan/pesanan/billing/tim/api-key
│   │   └── ui.ts                toast notifications
│   ├── components/
│   │   ├── AppLayout.vue        sidebar, workspace switcher, topbar
│   │   └── ToastContainer.vue   outlet notifikasi global
│   ├── views/
│   │   ├── LandingView.vue      halaman publik: hero, fitur, pricing, FAQ
│   │   ├── NotFoundView.vue     halaman 404
│   │   ├── auth/                LoginView, RegisterView
│   │   └── app/                 Dashboard, Products, Customers, Orders, Billing, Team, Settings
│   ├── router/index.ts          routing, lazy-load halaman app, guard auth, redirect route lama
│   ├── types.ts                 tipe domain: User, Workspace, Product, Order, Invoice, dst.
│   ├── App.vue                  <router-view /> + toast global
│   ├── main.ts                  bootstrap Pinia + router + akun lokal demo
│   └── style.css                Tailwind (base, components, utilities)
├── index.html
├── vite.config.ts               port 5173, host 0.0.0.0, polling untuk Termux
├── tailwind.config.js
├── postcss.config.js
├── tsconfig.json
└── package.json
```

---

## Penyimpanan & Keamanan

Seluruh state persisten tersimpan di `localStorage` browser (per origin/port):

| Key | Isi |
|---|---|
| `nexora-users-v1` | Daftar akun (salt + hash password, tanpa password polos) |
| `nexora-session-v1` | Sesi login aktif |
| `nexora-workspaces-v1` | Seluruh workspace beserta data bisnisnya |
| `nexora-current-workspace-v1` | Workspace yang sedang dipilih |

Catatan keamanan mode ini:

- Password di-hash SHA-256 dengan salt acak per akun. Di konteks non-HTTPS (mis. akses LAN IP) tersedia fallback hash deterministik agar login tetap berfungsi — untuk produksi selalu gunakan HTTPS.
- Kartu kredit: hanya brand, 4 digit terakhir, masa berlaku, dan nama pemegang yang disimpan. Nomor penuh dan CVC tidak disimpan.
- API key: yang disimpan hanya prefix + hash; key utuh hanya tampil sekali saat dibuat.
- `.env` dan `.env.*` dikecualikan dari git via `.gitignore`.

---

## Catatan Mode Aplikasi

Mode ini berjalan **sepenuhnya di sisi klien**:

- Data akun dan workspace tersimpan di `localStorage` perangkat yang sama (tidak tersinkron antar perangkat/browser).
- Pembayaran kartu disimulasikan di browser — tidak diteruskan ke payment gateway mana pun.
- Undangan tim membuat catatan anggota; aktivasi akun anggota terjadi bila email yang sama mendaftar/login.

Untuk menjadi SaaS produksi multi-perangkat, lapisan berikut tinggal dihubungkan ke backend — arsitektur store (`src/store/app.ts`, `src/store/auth.ts`) dan tipe domain (`src/types.ts`) sudah dipisahkan untuk itu:

1. API backend (auth server + database per tenant/workspace).
2. Payment gateway sungguhan + webhook untuk memperbarui status langganan.
3. Email transaksional (verifikasi, reset password, undangan tim).
4. Rate limiting, audit log, dan backup berkala.

<details>
<summary><b>Kenapa checkout dan login tetap berfungsi tanpa backend?</b></summary>

<br/>

Karena seluruh logika bisnis tinggal di Pinia store yang persisten ke `localStorage`: validasi limit paket, pengurangan/pengembalian stok, perubahan paket + pembuatan invoice, sampai role tim semuanya dieksekusi dan terverifikasi di browser. Ini membuat aplikasi mudah didemokan dan diuji di satu perangkat, sambil menyisakan batas yang jelas untuk diganti API sungguhan nanti.

</details>

---

## Kontribusi

Kontribusi disambut! Alur singkat:

```bash
git clone https://github.com/rezkihunter/nexora-saas.git
cd nexora-saas
npm install
npm run dev        # kembangkan fitur
npm run typecheck  # pastikan tipe aman
npm run lint       # pastikan lint bersih
npm run build      # pastikan build lolos
```

Buat branch dari `main`, kerjakan perubahan, lalu ajukan pull request dengan deskripsi singkat perubahan dan cara mengujinya.

---

## Lisensi

<div align="center">

Proyek ini dilisensikan di bawah [**Apache License 2.0**](LICENSE).

</div>

Copyright &copy; 2026 [rezkihunter](https://github.com/rezkihunter)
