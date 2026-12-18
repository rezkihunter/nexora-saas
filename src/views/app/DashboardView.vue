<template>
  <div v-if="ws" class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-2xl font-bold">Ringkasan {{ ws.name }}</h2>
        <p class="mt-1 text-sm text-slate-500">Data terkini dari workspace Anda — paket {{ plan.name }}.</p>
      </div>
      <router-link to="/app/orders" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">
        + Pesanan Baru
      </router-link>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="card in statCards" :key="card.label" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">{{ card.label }}</p>
        <p class="mt-1.5 text-2xl font-extrabold">{{ card.value }}</p>
        <p class="mt-1 text-xs font-medium" :class="card.warn ? 'text-amber-600' : 'text-slate-500'">{{ card.note }}</p>
      </div>
    </div>

    <div class="grid gap-6 xl:grid-cols-3">
      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
        <div class="flex items-center justify-between">
          <h3 class="font-bold">Pendapatan pesanan selesai — 7 hari</h3>
          <span class="text-xs font-semibold text-slate-500">{{ formatPrice(revenueLast7Days) }}</span>
        </div>
        <svg viewBox="0 0 600 180" class="mt-4 h-44 w-full" role="img" aria-label="Grafik pendapatan 7 hari terakhir">
          <line x1="0" y1="150" x2="600" y2="150" stroke="#e2e8f0" stroke-width="1" />
          <polyline :points="chartAreaPoints" fill="#2563eb" opacity="0.08" stroke="none" />
          <polyline :points="chartLinePoints" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          <g v-for="point in chartPoints" :key="point.label">
            <circle :cx="point.x" :cy="point.y" r="4" fill="#2563eb" />
            <text :x="point.x" :y="170" text-anchor="middle" font-size="11" fill="#64748b">{{ point.label }}</text>
          </g>
        </svg>
      </section>

      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 class="font-bold">Pemakaian paket</h3>
        <div class="mt-4 space-y-4">
          <div v-for="usage in usages" :key="usage.label">
            <div class="flex justify-between text-sm">
              <span class="font-medium text-slate-600">{{ usage.label }}</span>
              <span class="font-semibold">{{ usage.text }}</span>
            </div>
            <div class="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
              <div class="h-full rounded-full bg-blue-600 transition-all" :style="{ width: `${usage.percent}%` }" />
            </div>
          </div>
        </div>
        <router-link to="/app/billing" class="mt-5 block rounded-xl border border-slate-300 py-2.5 text-center text-sm font-semibold hover:bg-slate-50">
          Kelola Paket
        </router-link>
      </section>
    </div>

    <div class="grid gap-6 xl:grid-cols-3">
      <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
        <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 class="font-bold">Pesanan terbaru</h3>
          <router-link to="/app/orders" class="text-sm font-semibold text-blue-600 hover:underline">Lihat semua</router-link>
        </div>
        <ul v-if="recentOrders.length > 0" class="divide-y divide-slate-100">
          <li v-for="order in recentOrders" :key="order.id" class="flex flex-wrap items-center gap-3 px-5 py-3.5">
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold">{{ order.customerName }}</p>
              <p class="text-xs text-slate-500">{{ formatDate(order.createdAt) }} • {{ order.items.map((i) => `${i.name} ×${i.quantity}`).join(', ') }}</p>
            </div>
            <span class="text-sm font-bold">{{ formatPrice(order.total) }}</span>
            <span class="rounded-full px-2.5 py-1 text-xs font-bold" :class="statusClass(order.status)">{{ statusLabel(order.status) }}</span>
          </li>
        </ul>
        <p v-else class="px-5 py-8 text-center text-sm text-slate-500">Belum ada pesanan. Buat pesanan pertama Anda.</p>
      </section>

      <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div class="flex items-center justify-between">
          <h3 class="font-bold">Stok menipis</h3>
          <router-link to="/app/products" class="text-sm font-semibold text-blue-600 hover:underline">Kelola</router-link>
        </div>
        <ul v-if="lowStockProducts.length > 0" class="mt-4 space-y-3">
          <li v-for="product in lowStockProducts" :key="product.id" class="flex items-center justify-between gap-3 rounded-xl bg-amber-50 px-3 py-2.5">
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold">{{ product.name }}</p>
              <p class="text-xs text-slate-500">{{ product.category }}</p>
            </div>
            <span class="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">{{ product.stock }} tersisa</span>
          </li>
        </ul>
        <p v-else class="mt-4 rounded-xl bg-emerald-50 px-3 py-3 text-sm font-medium text-emerald-700">Semua stok aman (di atas 10 unit).</p>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { getPlan, limitLabel } from '../../data/plans'
import { formatDate, formatPrice } from '../../lib/format'
import { useAppStore } from '../../store/app'
import type { OrderStatus } from '../../types'

const appStore = useAppStore()
const ws = computed(() => appStore.currentWorkspace)
const plan = computed(() => getPlan(ws.value?.plan ?? 'starter'))

const completedOrders = computed(() => (ws.value?.orders ?? []).filter((order) => order.status === 'completed'))
const revenue = computed(() => completedOrders.value.reduce((sum, order) => sum + order.total, 0))
const pendingCount = computed(() => (ws.value?.orders ?? []).filter((order) => order.status === 'pending').length)
const lowStockProducts = computed(() => (ws.value?.products ?? []).filter((product) => product.stock <= 10))
const recentOrders = computed(() =>
  [...(ws.value?.orders ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)
)

const statCards = computed(() => [
  { label: 'Pendapatan (selesai)', value: formatPrice(revenue.value), note: 'Dari pesanan berstatus completed', warn: false },
  { label: 'Pesanan pending', value: String(pendingCount.value), note: pendingCount.value > 0 ? 'Menunggu diproses' : 'Tidak ada antrean', warn: pendingCount.value > 0 },
  { label: 'Produk aktif', value: String(ws.value?.products.length ?? 0), note: `${lowStockProducts.value.length} stok menipis`, warn: lowStockProducts.value.length > 0 },
  { label: 'Pelanggan', value: String(ws.value?.customers.length ?? 0), note: `Paket ${plan.value.name}`, warn: false }
])

interface ChartPoint { x: number; y: number; label: string; value: number }

const chartData = computed<Array<{ label: string; value: number }>>(() => {
  const days: Array<{ label: string; value: number }> = []
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    const key = date.toDateString()
    const value = completedOrders.value
      .filter((order) => new Date(order.createdAt).toDateString() === key)
      .reduce((sum, order) => sum + order.total, 0)
    days.push({ label: date.toLocaleDateString('id-ID', { weekday: 'short' }), value })
  }
  return days
})

const revenueLast7Days = computed(() => chartData.value.reduce((sum, day) => sum + day.value, 0))

const chartPoints = computed<ChartPoint[]>(() => {
  const max = Math.max(...chartData.value.map((day) => day.value), 1)
  return chartData.value.map((day, index) => ({
    x: 30 + index * 90,
    y: 150 - (day.value / max) * 120,
    label: day.label,
    value: day.value
  }))
})
const chartLinePoints = computed(() => chartPoints.value.map((point) => `${point.x},${point.y}`).join(' '))
const chartAreaPoints = computed(() => `0,150 ${chartLinePoints.value} 570,150`)

const usages = computed(() => {
  const make = (label: string, current: number, limit: number) => ({
    label,
    text: `${current} / ${limitLabel(limit)}`,
    percent: limit === -1 ? 100 : Math.min(100, (current / Math.max(limit, 1)) * 100)
  })
  return [
    make('Produk', ws.value?.products.length ?? 0, plan.value.limits.products),
    make('Pelanggan', ws.value?.customers.length ?? 0, plan.value.limits.customers),
    make('Anggota tim', ws.value?.members.length ?? 0, plan.value.limits.members)
  ]
})

function statusLabel(status: OrderStatus): string {
  return status === 'completed' ? 'Selesai' : status === 'pending' ? 'Pending' : 'Dibatalkan'
}

function statusClass(status: OrderStatus): string {
  if (status === 'completed') return 'bg-emerald-100 text-emerald-800'
  if (status === 'pending') return 'bg-amber-100 text-amber-800'
  return 'bg-red-100 text-red-700'
}
</script>
