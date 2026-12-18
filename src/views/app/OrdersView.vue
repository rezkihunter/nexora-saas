<template>
  <div v-if="ws" class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-2xl font-bold">Pesanan</h2>
        <p class="mt-1 text-sm text-slate-500">{{ ws.orders.length }} pesanan • {{ pendingCount }} pending • stok produk otomatis berkurang saat pesanan dibuat</p>
      </div>
      <button type="button" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700" @click="showForm = !showForm">
        {{ showForm ? 'Tutup Form' : '+ Pesanan Baru' }}
      </button>
    </div>

    <form v-if="showForm" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" @submit.prevent="submitOrder">
      <h3 class="font-bold">Buat pesanan baru</h3>
      <div class="mt-4 max-w-md">
        <label class="mb-1 block text-sm font-medium text-slate-700" for="order-customer">Pelanggan</label>
        <select id="order-customer" v-model="orderCustomerId" required class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none">
          <option value="" disabled>Pilih pelanggan</option>
          <option v-for="customer in ws.customers" :key="customer.id" :value="customer.id">{{ customer.name }} — {{ customer.email }}</option>
        </select>
        <p v-if="ws.customers.length === 0" class="mt-2 text-sm text-amber-700">
          Belum ada pelanggan.
          <router-link to="/app/customers" class="font-bold underline">Tambah pelanggan dulu</router-link>
        </p>
      </div>

      <div class="mt-5 space-y-3">
        <div v-for="(line, index) in orderLines" :key="index" class="flex flex-wrap items-end gap-3">
          <div class="min-w-56 flex-1">
            <label v-if="index === 0" class="mb-1 block text-sm font-medium text-slate-700" for="order-product-0">Produk</label>
            <select :id="`order-product-${index}`" v-model="line.productId" required class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none">
              <option value="" disabled>Pilih produk</option>
              <option v-for="product in ws.products" :key="product.id" :value="product.id" :disabled="product.stock <= 0">
                {{ product.name }} — {{ formatPrice(product.price) }} (stok {{ product.stock }})
              </option>
            </select>
          </div>
          <div class="w-28">
            <label v-if="index === 0" class="mb-1 block text-sm font-medium text-slate-700" :for="`order-qty-${index}`">Jumlah</label>
            <input :id="`order-qty-${index}`" v-model.number="line.quantity" type="number" required min="1" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none" />
          </div>
          <button v-if="orderLines.length > 1" type="button" class="rounded-xl border border-red-200 px-3 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50" @click="removeLine(index)">
            Hapus
          </button>
        </div>
      </div>

      <button type="button" class="mt-4 text-sm font-semibold text-blue-600 hover:underline" @click="addLine">+ Tambah produk</button>

      <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p class="text-sm text-slate-500">Estimasi total: <span class="text-base font-bold text-slate-900">{{ formatPrice(estimatedTotal) }}</span></p>
        <p v-if="formError" class="text-sm font-medium text-red-600">{{ formError }}</p>
        <button type="submit" class="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Buat Pesanan</button>
      </div>
    </form>

    <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50">
          <tr>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Pesanan</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Pelanggan</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Item</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Total</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            <th class="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="order in sortedOrders" :key="order.id" class="hover:bg-slate-50">
            <td class="px-5 py-3.5">
              <p class="font-mono text-xs font-bold">#{{ order.id.slice(-6).toUpperCase() }}</p>
              <p class="text-xs text-slate-500">{{ formatDate(order.createdAt) }}</p>
            </td>
            <td class="px-5 py-3.5 font-medium">{{ order.customerName }}</td>
            <td class="px-5 py-3.5 text-sm text-slate-600">{{ order.items.map((item) => `${item.name} ×${item.quantity}`).join(', ') }}</td>
            <td class="px-5 py-3.5 font-semibold">{{ formatPrice(order.total) }}</td>
            <td class="px-5 py-3.5">
              <span class="mr-2 rounded-full px-2.5 py-1 text-xs font-bold" :class="statusClass(order.status)">{{ statusLabel(order.status) }}</span>
              <select
                class="rounded-lg border border-slate-300 px-1.5 py-1 text-xs font-medium focus:border-blue-500 focus:outline-none"
                :value="order.status"
                aria-label="Ubah status pesanan"
                @change="changeStatus(order.id, ($event.target as HTMLSelectElement).value as OrderStatus)"
              >
                <option value="pending">Pending</option>
                <option value="completed">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </td>
            <td class="px-5 py-3.5 text-right">
              <button type="button" class="font-semibold text-red-600 hover:underline" @click="confirmDelete(order.id)">Hapus</button>
            </td>
          </tr>
          <tr v-if="sortedOrders.length === 0">
            <td colspan="6" class="px-5 py-10 text-center text-sm text-slate-500">Belum ada pesanan. Klik “Pesanan Baru” untuk membuat pesanan pertama.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { formatDate, formatPrice } from '../../lib/format'
import { useAppStore } from '../../store/app'
import { useUiStore } from '../../store/ui'
import type { OrderStatus } from '../../types'

const appStore = useAppStore()
const uiStore = useUiStore()

const ws = computed(() => appStore.currentWorkspace)
const sortedOrders = computed(() => [...(ws.value?.orders ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)))
const pendingCount = computed(() => (ws.value?.orders ?? []).filter((order) => order.status === 'pending').length)

const showForm = ref(false)
const orderCustomerId = ref('')
const formError = ref('')
const orderLines = ref<Array<{ productId: string; quantity: number }>>([{ productId: '', quantity: 1 }])

const estimatedTotal = computed(() => {
  if (!ws.value) return 0
  return orderLines.value.reduce((sum, line) => {
    const product = ws.value?.products.find((candidate) => candidate.id === line.productId)
    return sum + (product ? product.price * Math.max(line.quantity || 0, 0) : 0)
  }, 0)
})

function addLine() {
  orderLines.value.push({ productId: '', quantity: 1 })
}

function removeLine(index: number) {
  orderLines.value.splice(index, 1)
  if (orderLines.value.length === 0) orderLines.value.push({ productId: '', quantity: 1 })
}

function submitOrder() {
  formError.value = ''
  const merged = new Map<string, number>()
  for (const line of orderLines.value) {
    if (!line.productId) {
      formError.value = 'Pilih produk untuk setiap baris pesanan.'
      return
    }
    merged.set(line.productId, (merged.get(line.productId) ?? 0) + (line.quantity || 0))
  }
  try {
    appStore.createOrder({
      customerId: orderCustomerId.value,
      items: [...merged.entries()].map(([productId, quantity]) => ({ productId, quantity }))
    })
    uiStore.success('Pesanan berhasil dibuat dan stok telah diperbarui.')
    orderCustomerId.value = ''
    orderLines.value = [{ productId: '', quantity: 1 }]
    showForm.value = false
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Gagal membuat pesanan.'
  }
}

function changeStatus(orderId: string, status: OrderStatus) {
  appStore.setOrderStatus(orderId, status)
  uiStore.success(status === 'cancelled' ? 'Pesanan dibatalkan dan stok dikembalikan.' : 'Status pesanan diperbarui.')
}

function confirmDelete(orderId: string) {
  if (window.confirm('Hapus pesanan ini? Stok item akan dikembalikan bila pesanan belum dibatalkan.')) {
    appStore.deleteOrder(orderId)
    uiStore.success('Pesanan berhasil dihapus.')
  }
}

function statusLabel(status: OrderStatus): string {
  return status === 'completed' ? 'Selesai' : status === 'pending' ? 'Pending' : 'Dibatalkan'
}

function statusClass(status: OrderStatus): string {
  if (status === 'completed') return 'bg-emerald-100 text-emerald-800'
  if (status === 'pending') return 'bg-amber-100 text-amber-800'
  return 'bg-red-100 text-red-700'
}
</script>
