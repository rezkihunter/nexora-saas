<template>
  <div v-if="ws" class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-2xl font-bold">Produk</h2>
        <p class="mt-1 text-sm text-slate-500">{{ ws.products.length }} / {{ limitLabel(plan.limits.products) }} produk • Paket {{ plan.name }}</p>
      </div>
      <button type="button" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700" @click="openAdd">
        + Tambah Produk
      </button>
    </div>

    <p v-if="!canAddMore" class="rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
      Limit produk paket {{ plan.name }} sudah tercapai.
      <router-link to="/app/billing" class="font-bold underline">Upgrade paket</router-link>
    </p>

    <div class="flex flex-wrap gap-3">
      <input v-model="search" type="search" placeholder="Cari nama produk…" class="min-w-56 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-blue-500 focus:outline-none" />
      <select v-model="categoryFilter" class="rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-blue-500 focus:outline-none">
        <option value="all">Semua kategori</option>
        <option v-for="category in categories" :key="category" :value="category">{{ category }}</option>
      </select>
    </div>

    <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50">
          <tr>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Produk</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Kategori</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Harga</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Stok</th>
            <th class="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="product in filteredProducts" :key="product.id" class="hover:bg-slate-50">
            <td class="px-5 py-3.5 font-semibold">{{ product.name }}</td>
            <td class="px-5 py-3.5 text-slate-600">{{ product.category }}</td>
            <td class="px-5 py-3.5">{{ formatPrice(product.price) }}</td>
            <td class="px-5 py-3.5">
              <span class="rounded-full px-2.5 py-1 text-xs font-bold" :class="stockClass(product.stock)">{{ product.stock }}</span>
            </td>
            <td class="whitespace-nowrap px-5 py-3.5 text-right">
              <button type="button" class="mr-3 font-semibold text-blue-600 hover:underline" @click="openEdit(product)">Edit</button>
              <button type="button" class="font-semibold text-red-600 hover:underline" @click="confirmDelete(product)">Hapus</button>
            </td>
          </tr>
          <tr v-if="filteredProducts.length === 0">
            <td colspan="5" class="px-5 py-10 text-center text-sm text-slate-500">{{ ws.products.length === 0 ? 'Belum ada produk. Tambah produk pertama Anda.' : 'Tidak ada produk yang cocok dengan pencarian.' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 class="text-lg font-bold">{{ editingId ? 'Edit Produk' : 'Tambah Produk Baru' }}</h3>
        <form class="mt-5 space-y-4" @submit.prevent="saveProduct">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="product-name">Nama Produk</label>
            <input id="product-name" v-model="formData.name" type="text" required placeholder="Contoh: Laptop" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="product-category">Kategori</label>
            <input id="product-category" v-model="formData.category" type="text" required list="categories" placeholder="Electronics" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            <datalist id="categories">
              <option v-for="category in categories" :key="category" :value="category" />
            </datalist>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="product-price">Harga (Rp)</label>
              <input id="product-price" v-model.number="formData.price" type="number" required min="0" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="product-stock">Stok</label>
              <input id="product-stock" v-model.number="formData.stock" type="number" required min="0" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
          </div>
          <p v-if="formError" class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ formError }}</p>
          <div class="flex justify-end gap-2 pt-1">
            <button type="button" class="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50" @click="closeModal">Batal</button>
            <button type="submit" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">{{ editingId ? 'Simpan Perubahan' : 'Tambah Produk' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { getPlan, isWithinLimit, limitLabel } from '../../data/plans'
import { formatPrice } from '../../lib/format'
import { useAppStore } from '../../store/app'
import { useUiStore } from '../../store/ui'
import type { Product, ProductInput } from '../../types'

const appStore = useAppStore()
const uiStore = useUiStore()

const ws = computed(() => appStore.currentWorkspace)
const plan = computed(() => getPlan(ws.value?.plan ?? 'starter'))
const canAddMore = computed(() => isWithinLimit(plan.value.limits.products, ws.value?.products.length ?? 0))

const search = ref('')
const categoryFilter = ref('all')
const categories = computed(() => [...new Set((ws.value?.products ?? []).map((product) => product.category))].sort())
const filteredProducts = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return (ws.value?.products ?? []).filter((product) => {
    const matchesKeyword = !keyword || product.name.toLowerCase().includes(keyword)
    const matchesCategory = categoryFilter.value === 'all' || product.category === categoryFilter.value
    return matchesKeyword && matchesCategory
  })
})

const showModal = ref(false)
const editingId = ref<string | null>(null)
const formError = ref('')
const formData = reactive<ProductInput>({ name: '', category: '', price: 0, stock: 0 })

function resetForm() {
  formData.name = ''
  formData.category = ''
  formData.price = 0
  formData.stock = 0
  formError.value = ''
}

function openAdd() {
  editingId.value = null
  resetForm()
  showModal.value = true
}

function openEdit(product: Product) {
  editingId.value = product.id
  formData.name = product.name
  formData.category = product.category
  formData.price = product.price
  formData.stock = product.stock
  formError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingId.value = null
  resetForm()
}

function saveProduct() {
  formError.value = ''
  try {
    if (editingId.value) {
      appStore.updateProduct(editingId.value, { ...formData })
      uiStore.success('Produk berhasil diperbarui.')
    } else {
      appStore.addProduct({ ...formData })
      uiStore.success('Produk berhasil ditambahkan.')
    }
    closeModal()
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Gagal menyimpan produk.'
  }
}

function confirmDelete(product: Product) {
  if (window.confirm(`Hapus produk "${product.name}"? Tindakan ini tidak dapat dibatalkan.`)) {
    appStore.deleteProduct(product.id)
    uiStore.success('Produk berhasil dihapus.')
  }
}

function stockClass(stock: number): string {
  if (stock <= 0) return 'bg-red-100 text-red-700'
  if (stock <= 10) return 'bg-amber-100 text-amber-800'
  return 'bg-emerald-100 text-emerald-800'
}
</script>
