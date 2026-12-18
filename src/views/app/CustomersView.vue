<template>
  <div v-if="ws" class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-2xl font-bold">Pelanggan</h2>
        <p class="mt-1 text-sm text-slate-500">{{ ws.customers.length }} / {{ limitLabel(plan.limits.customers) }} pelanggan • Paket {{ plan.name }}</p>
      </div>
      <button type="button" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700" @click="openAdd">+ Tambah Pelanggan</button>
    </div>

    <p v-if="!canAddMore" class="rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
      Limit pelanggan paket {{ plan.name }} sudah tercapai.
      <router-link to="/app/billing" class="font-bold underline">Upgrade paket</router-link>
    </p>

    <input v-model="search" type="search" placeholder="Cari nama, email, atau perusahaan…" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 focus:border-blue-500 focus:outline-none" />

    <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50">
          <tr>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Pelanggan</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Kontak</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Total Pesanan</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Bergabung</th>
            <th class="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="customer in filteredCustomers" :key="customer.id" class="hover:bg-slate-50">
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">{{ initials(customer.name) }}</span>
                <div class="min-w-0">
                  <p class="truncate font-semibold">{{ customer.name }}</p>
                  <p class="truncate text-xs text-slate-500">{{ customer.company }}</p>
                </div>
              </div>
            </td>
            <td class="px-5 py-3.5">
              <p>{{ customer.email }}</p>
              <p class="text-xs text-slate-500">{{ customer.phone || '-' }}</p>
            </td>
            <td class="px-5 py-3.5">{{ orderCount(customer.id) }} pesanan</td>
            <td class="px-5 py-3.5 text-slate-600">{{ formatDate(customer.createdAt) }}</td>
            <td class="whitespace-nowrap px-5 py-3.5 text-right">
              <button type="button" class="mr-3 font-semibold text-blue-600 hover:underline" @click="openEdit(customer)">Edit</button>
              <button type="button" class="font-semibold text-red-600 hover:underline" @click="confirmDelete(customer)">Hapus</button>
            </td>
          </tr>
          <tr v-if="filteredCustomers.length === 0">
            <td colspan="5" class="px-5 py-10 text-center text-sm text-slate-500">{{ ws.customers.length === 0 ? 'Belum ada pelanggan. Tambah pelanggan pertama Anda.' : 'Tidak ada pelanggan yang cocok.' }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 class="text-lg font-bold">{{ editingId ? 'Edit Pelanggan' : 'Tambah Pelanggan Baru' }}</h3>
        <form class="mt-5 space-y-4" @submit.prevent="saveCustomer">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="customer-name">Nama</label>
            <input id="customer-name" v-model="formData.name" type="text" required class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="customer-email">Email</label>
              <input id="customer-email" v-model="formData.email" type="email" required class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="customer-phone">Telepon</label>
              <input id="customer-phone" v-model="formData.phone" type="tel" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="customer-company">Perusahaan</label>
            <input id="customer-company" v-model="formData.company" type="text" placeholder="Opsional" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <p v-if="formError" class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ formError }}</p>
          <div class="flex justify-end gap-2 pt-1">
            <button type="button" class="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50" @click="closeModal">Batal</button>
            <button type="submit" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">{{ editingId ? 'Simpan Perubahan' : 'Tambah Pelanggan' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { getPlan, isWithinLimit, limitLabel } from '../../data/plans'
import { formatDate, initials } from '../../lib/format'
import { useAppStore } from '../../store/app'
import { useUiStore } from '../../store/ui'
import type { Customer, CustomerInput } from '../../types'

const appStore = useAppStore()
const uiStore = useUiStore()

const ws = computed(() => appStore.currentWorkspace)
const plan = computed(() => getPlan(ws.value?.plan ?? 'starter'))
const canAddMore = computed(() => isWithinLimit(plan.value.limits.customers, ws.value?.customers.length ?? 0))

const search = ref('')
const filteredCustomers = computed(() => {
  const keyword = search.value.trim().toLowerCase()
  return (ws.value?.customers ?? []).filter((customer) => {
    if (!keyword) return true
    return [customer.name, customer.email, customer.company].some((value) => value.toLowerCase().includes(keyword))
  })
})

function orderCount(customerId: string): number {
  return (ws.value?.orders ?? []).filter((order) => order.customerId === customerId).length
}

const showModal = ref(false)
const editingId = ref<string | null>(null)
const formError = ref('')
const formData = reactive<CustomerInput>({ name: '', email: '', phone: '', company: '' })

function resetForm() {
  formData.name = ''
  formData.email = ''
  formData.phone = ''
  formData.company = ''
  formError.value = ''
}

function openAdd() {
  editingId.value = null
  resetForm()
  showModal.value = true
}

function openEdit(customer: Customer) {
  editingId.value = customer.id
  formData.name = customer.name
  formData.email = customer.email
  formData.phone = customer.phone
  formData.company = customer.company
  formError.value = ''
  showModal.value = true
}

function closeModal() {
  showModal.value = false
  editingId.value = null
  resetForm()
}

function saveCustomer() {
  formError.value = ''
  try {
    if (editingId.value) {
      appStore.updateCustomer(editingId.value, { ...formData })
      uiStore.success('Pelanggan berhasil diperbarui.')
    } else {
      appStore.addCustomer({ ...formData })
      uiStore.success('Pelanggan berhasil ditambahkan.')
    }
    closeModal()
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Gagal menyimpan pelanggan.'
  }
}

function confirmDelete(customer: Customer) {
  if (window.confirm(`Hapus pelanggan "${customer.name}"? Pesanan lama tetap tercatat dengan nama pelanggan.`)) {
    appStore.deleteCustomer(customer.id)
    uiStore.success('Pelanggan berhasil dihapus.')
  }
}
</script>
