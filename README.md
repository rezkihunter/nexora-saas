# Nexora — Platform SaaS

Aplikasi SaaS berbasis Vue 3 + Vite + TypeScript + Pinia + Vue Router + Tailwind CSS.

## Fitur

- **Landing publik:** hero, fitur, pricing SaaS (Starter/Pro/Business) dengan toggle bulanan/tahunan, dan FAQ interaktif.
- **Auth:** registrasi (nama, email, workspace, pilihan paket) dan login. Kata sandi di-hash SHA-256 + salt; sesi persisten per perangkat.
- **Multi-workspace:** satu akun dapat memiliki banyak workspace, berpindah workspace dari sidebar, dan membuat workspace baru. Setiap workspace punya produk, pelanggan, pesanan, tim, langganan, invoice, dan API key sendiri.
- **Dashboard:** pendapatan, pesanan pending, stok menipis, grafik pendapatan 7 hari (SVG), pesanan terbaru, dan pemakaian kuota paket — semua terhitung dari data nyata workspace.
- **Produk:** CRUD + pencarian + filter kategori, indikator stok, dan penegakan limit paket.
- **Pelanggan:** CRUD + pencarian, perusahaan, kontak, dan jumlah pesanan per pelanggan.
- **Pesanan:** buat pesanan multi-item (stok otomatis berkurang), ubah status pending/selesai/dibatalkan (pembatalan mengembalikan stok), dan hapus pesanan.
- **Tim:** undang anggota dengan role owner/admin/member, ubah role, hapus anggota, dan pembatasan berdasarkan role + limit paket.
- **Billing:** ganti paket/siklus, checkout kartu (validasi nomor/kedaluwarsa/CVC, deteksi brand, hanya 4 digit terakhir disimpan), dan riwayat invoice.
- **Settings:** ubah profil, nama workspace, kata sandi, serta generate/revoke API key (key asli hanya ditampilkan sekali; yang disimpan hanya prefix + hash).
- **Route guard:** halaman `/app/*` terproteksi; pengguna yang sudah masuk diarahkan keluar dari login/register. Route lama (`/dashboard`, `/products`, `/about`) di-redirect.

Paket (`src/data/plans.ts`):

| Paket | Harga/bulan (tahunan) | Produk | Pelanggan | Tim | Pesanan |
|---|---|---|---|---|---|
| Starter | Rp 0 | 10 | 25 | 1 | 50 |
| Pro | Rp 119.000 | 100 | 500 | 10 | Tanpa batas |
| Business | Rp 359.000 | Tanpa batas | Tanpa batas | Tanpa batas | Tanpa batas |

Harga bulanan: Pro Rp 149.000, Business Rp 449.000. Limit yang tercapai memblokir penambahan data dan mengarahkan ke Billing.

Setiap registrasi membuat workspace berisi data contoh (8 produk, 5 pelanggan, 6 pesanan) agar seluruh alur langsung dapat dieksplorasi.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build produksi ke dist/
npm run preview  # pratinjau build produksi
npm run typecheck
npm run lint
```

Di Termux, dev server terikat ke `0.0.0.0:5173` dengan polling agar dapat diakses dari browser HP.

## Struktur

```
src/
  data/plans.ts        definisi paket, harga, limit
  lib/                 crypto helper (uid, SHA-256, slug), format
  store/
    auth.ts            akun, sesi, registrasi/login
    app.ts             workspace + seluruh data bisnis & aksi billing
    ui.ts              toast notification
  components/          AppLayout, ToastContainer
  views/
    LandingView.vue    halaman publik + pricing
    auth/              LoginView, RegisterView
    app/               Dashboard, Products, Customers, Orders, Billing, Team, Settings
  router/index.ts      routing + guard auth
  types.ts
```

## Batasan mode aplikasi ini

Mode ini berjalan sepenuhnya di sisi klien: data akun dan workspace disimpan di `localStorage` perangkat yang sama, dan pembayaran kartu disimulasikan di browser (tidak diteruskan ke payment gateway). Untuk produksi multi-perangkat sungguhan, lapisan yang sama (store actions) perlu dihubungkan ke API backend (auth server, database per tenant, dan webhook pembayaran) — arsitektur store dan types sudah dipisahkan untuk itu.

## Lisensi

Proyek ini dilisensikan di bawah [Apache License 2.0](LICENSE).
