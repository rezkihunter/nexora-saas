<template>
  <div class="min-h-screen bg-white text-slate-900">
    <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <router-link to="/" class="flex items-center gap-2">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-lg font-black text-white">N</span>
          <span class="text-lg font-bold">Nexora</span>
        </router-link>
        <nav class="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <a href="#fitur" class="hover:text-slate-900">Fitur</a>
          <a href="#harga" class="hover:text-slate-900">Harga</a>
          <a href="#faq" class="hover:text-slate-900">FAQ</a>
        </nav>
        <div class="flex items-center gap-2">
          <router-link v-if="!authStore.isAuthenticated" to="/login" class="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Masuk</router-link>
          <router-link
            :to="authStore.isAuthenticated ? '/app' : '/register'"
            class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            {{ authStore.isAuthenticated ? 'Buka Dashboard' : 'Mulai Gratis' }}
          </router-link>
        </div>
      </div>
    </header>

    <main>
      <section class="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pt-24">
        <div class="mx-auto max-w-3xl text-center">
          <span class="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">PLATFORM BISNIS SaaS</span>
          <h1 class="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl">
            Kelola bisnis Anda dari satu dashboard cloud
          </h1>
          <p class="mt-6 text-lg leading-relaxed text-slate-600">
            Nexora menyatukan produk, pelanggan, pesanan, tim, dan langganan dalam satu workspace.
            Daftar dalam hitungan menit, langsung dapat data contoh untuk dieksplorasi.
          </p>
          <div class="mt-8 flex flex-wrap justify-center gap-3">
            <router-link to="/register" class="rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-blue-700">
              Buat Akun Gratis
            </router-link>
            <a href="#harga" class="rounded-xl border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50">
              Lihat Harga
            </a>
          </div>
          <p class="mt-4 text-sm text-slate-500">Tanpa kartu kredit untuk paket Starter.</p>
        </div>

        <div class="mx-auto mt-14 max-w-5xl overflow-hidden rounded-2xl border border-slate-200 shadow-2xl">
          <div class="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
            <span class="h-3 w-3 rounded-full bg-red-400" />
            <span class="h-3 w-3 rounded-full bg-amber-400" />
            <span class="h-3 w-3 rounded-full bg-emerald-400" />
            <span class="ml-3 text-xs font-medium text-slate-500">nexora.app/app — dashboard workspace</span>
          </div>
          <div class="grid gap-4 bg-slate-50 p-4 sm:grid-cols-4 sm:p-6">
            <div v-for="stat in previewStats" :key="stat.label" class="rounded-xl bg-white p-4 shadow-sm">
              <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">{{ stat.label }}</p>
              <p class="mt-1 text-xl font-bold">{{ stat.value }}</p>
              <p class="mt-1 text-xs font-medium text-emerald-600">{{ stat.note }}</p>
            </div>
            <div class="rounded-xl bg-white p-4 shadow-sm sm:col-span-2">
              <p class="text-sm font-semibold">Penjualan 7 hari terakhir</p>
              <svg viewBox="0 0 320 90" class="mt-3 h-24 w-full" aria-hidden="true">
                <polyline points="0,72 45,58 90,64 135,38 180,44 225,22 270,30 320,12" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" />
                <polyline points="0,72 45,58 90,64 135,38 180,44 225,22 270,30 320,12 320,90 0,90" fill="#2563eb" opacity="0.08" stroke="none" />
              </svg>
            </div>
            <div class="rounded-xl bg-white p-4 shadow-sm sm:col-span-2">
              <p class="text-sm font-semibold">Aktivitas workspace</p>
              <ul class="mt-3 space-y-2 text-sm text-slate-600">
                <li class="flex justify-between"><span>Pesanan baru masuk</span><span class="font-semibold text-slate-900">Pending</span></li>
                <li class="flex justify-between"><span>Stok menipis</span><span class="font-semibold text-amber-600">Perlu restock</span></li>
                <li class="flex justify-between"><span>Paket aktif</span><span class="font-semibold text-blue-600">Sesuai workspace</span></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="fitur" class="bg-slate-50 py-16">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 class="text-center text-3xl font-bold">Semua yang bisnis SaaS butuhkan</h2>
          <p class="mx-auto mt-3 max-w-2xl text-center text-slate-600">Fitur nyata yang terhubung ke data workspace Anda — bukan sekadar tampilan.</p>
          <div class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div v-for="feature in features" :key="feature.title" class="rounded-2xl bg-white p-6 shadow-sm">
              <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">{{ feature.icon }}</div>
              <h3 class="mt-4 font-bold">{{ feature.title }}</h3>
              <p class="mt-2 text-sm leading-relaxed text-slate-600">{{ feature.description }}</p>
            </div>
          </div>
        </div>
      </section>

      <section id="harga" class="py-16">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 class="text-center text-3xl font-bold">Harga transparan, tumbuh bersama Anda</h2>
          <div class="mt-6 flex items-center justify-center gap-3">
            <span class="text-sm font-semibold" :class="cycle === 'monthly' ? 'text-slate-900' : 'text-slate-500'">Bulanan</span>
            <button
              type="button"
              class="relative h-7 w-12 rounded-full bg-blue-600 transition"
              :aria-pressed="cycle === 'yearly'"
              aria-label="Alihkan siklus billing tahunan"
              @click="cycle = cycle === 'monthly' ? 'yearly' : 'monthly'"
            >
              <span class="absolute top-1 h-5 w-5 rounded-full bg-white transition-all" :class="cycle === 'yearly' ? 'left-6' : 'left-1'" />
            </button>
            <span class="text-sm font-semibold" :class="cycle === 'yearly' ? 'text-slate-900' : 'text-slate-500'">
              Tahunan <span class="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">hemat 20%</span>
            </span>
          </div>

          <div class="mt-10 grid gap-6 lg:grid-cols-3">
            <div
              v-for="plan in PLANS"
              :key="plan.id"
              class="relative rounded-2xl border bg-white p-6"
              :class="plan.popular ? 'border-blue-600 shadow-xl ring-1 ring-blue-600' : 'border-slate-200 shadow-sm'"
            >
              <span v-if="plan.popular" class="absolute -top-3 left-6 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">TERPOPULER</span>
              <h3 class="text-lg font-bold">{{ plan.name }}</h3>
              <p class="mt-1 text-sm text-slate-500">{{ plan.tagline }}</p>
              <p class="mt-5">
                <span class="text-4xl font-extrabold">{{ formatPrice(priceFor(plan, cycle)) }}</span>
                <span class="text-sm text-slate-500"> /bulan</span>
              </p>
              <p class="mt-1 h-5 text-xs text-slate-500">
                {{ cycle === 'yearly' && plan.yearlyPrice > 0 ? `${formatPrice(plan.yearlyPrice * 12)} ditagih per tahun` : '' }}
              </p>
              <ul class="mt-5 space-y-2.5 text-sm text-slate-700">
                <li v-for="feature in plan.features" :key="feature" class="flex gap-2">
                  <span class="font-bold text-emerald-600">✓</span><span>{{ feature }}</span>
                </li>
              </ul>
              <router-link
                :to="`/register?plan=${plan.id}&cycle=${cycle}`"
                class="mt-6 block rounded-xl px-4 py-3 text-center font-semibold"
                :class="plan.popular ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border border-slate-300 text-slate-700 hover:bg-slate-50'"
              >
                Pilih {{ plan.name }}
              </router-link>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" class="bg-slate-50 py-16">
        <div class="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 class="text-center text-3xl font-bold">Pertanyaan yang sering diajukan</h2>
          <div class="mt-8 space-y-3">
            <div v-for="(item, index) in faqs" :key="item.q" class="rounded-xl bg-white shadow-sm">
              <button type="button" class="flex w-full items-center justify-between px-5 py-4 text-left font-semibold" @click="openFaq = openFaq === index ? -1 : index">
                {{ item.q }}
                <span class="text-xl leading-none">{{ openFaq === index ? '−' : '+' }}</span>
              </button>
              <p v-if="openFaq === index" class="px-5 pb-4 text-sm leading-relaxed text-slate-600">{{ item.a }}</p>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="border-t border-slate-200 py-10">
      <div class="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p><span class="font-bold text-slate-900">Nexora</span> — Platform SaaS untuk bisnis modern.</p>
        <div class="flex gap-6">
          <a href="#fitur" class="hover:text-slate-900">Fitur</a>
          <a href="#harga" class="hover:text-slate-900">Harga</a>
          <router-link to="/login" class="hover:text-slate-900">Masuk</router-link>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { PLANS, priceFor } from '../data/plans'
import { formatPrice } from '../lib/format'
import { useAuthStore } from '../store/auth'
import type { BillingCycle } from '../types'

const authStore = useAuthStore()
const cycle = ref<BillingCycle>('yearly')
const openFaq = ref(0)

const previewStats = [
  { label: 'Pesanan selesai', value: 'Terkini', note: 'Dari data workspace Anda' },
  { label: 'Pendapatan', value: 'Real-time', note: 'Terhitung dari pesanan' },
  { label: 'Stok kritis', value: 'Terpantau', note: 'Notifikasi stok menipis' },
  { label: 'Pelanggan', value: 'Terpusat', note: 'Riwayat per pelanggan' }
]

const features = [
  { icon: '◈', title: 'Dashboard Real-time', description: 'Pendapatan, pesanan, stok, dan pelanggan terhitung langsung dari data workspace Anda.' },
  { icon: '▣', title: 'Manajemen Produk', description: 'CRUD produk lengkap dengan kategori, harga, stok, pencarian, dan batas paket otomatis.' },
  { icon: '◎', title: 'Pelanggan & Pesanan', description: 'CRM ringan plus pembuatan pesanan yang mengurangi stok dan mencatat riwayat pembelian.' },
  { icon: '⬢', title: 'Multi-workspace & Tim', description: 'Buat banyak workspace, undang anggota dengan role owner, admin, atau member.' },
  { icon: '⬣', title: 'Langganan & Billing', description: 'Paket Starter, Pro, dan Business dengan invoice, metode pembayaran, dan pembatasan fitur per paket.' },
  { icon: '⚿', title: 'API Keys', description: 'Generate dan cabut API key workspace untuk integrasi sistem eksternal Anda.' }
]

const faqs = [
  {
    q: 'Apakah bisa mulai gratis?',
    a: 'Ya. Paket Starter gratis dengan 10 produk, 25 pelanggan, dan 1 anggota tim — tanpa kartu kredit.'
  },
  {
    q: 'Bisakah saya berganti paket kapan saja?',
    a: 'Ya. Di menu Billing Anda dapat upgrade atau downgrade paket. Perubahan paket berbayar meminta metode pembayaran dan membuat invoice baru.'
  },
  {
    q: 'Apa itu workspace?',
    a: 'Workspace adalah ruang kerja bisnis Anda. Setiap workspace punya produk, pelanggan, pesanan, tim, langganan, dan API key sendiri.'
  },
  {
    q: 'Apakah data saya tersimpan?',
    a: 'Seluruh data workspace tersimpan persisten di browser (localStorage) pada mode aplikasi ini, sehingga tetap ada setelah halaman dimuat ulang di perangkat yang sama.'
  }
]
</script>
