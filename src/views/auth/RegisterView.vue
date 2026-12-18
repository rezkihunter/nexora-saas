<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
    <div class="w-full max-w-md">
      <router-link to="/" class="mb-6 flex items-center justify-center gap-2">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-black text-white">N</span>
        <span class="text-xl font-bold text-slate-900">Nexora</span>
      </router-link>

      <div class="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <h1 class="text-2xl font-bold text-slate-900">Buat akun gratis</h1>
        <p class="mt-2 text-sm text-slate-500">Workspace Anda langsung dibuat dengan data contoh untuk dieksplorasi.</p>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="name">Nama Lengkap</label>
            <input id="name" v-model="form.name" type="text" required autocomplete="name" placeholder="Nama Anda"
              class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="email">Email</label>
            <input id="email" v-model="form.email" type="email" required autocomplete="email" placeholder="nama@email.com"
              class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="workspace">Nama Workspace</label>
            <input id="workspace" v-model="form.workspaceName" type="text" autocomplete="organization" placeholder="Contoh: Toko Berkah"
              class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="password">Kata Sandi</label>
              <input id="password" v-model="form.password" type="password" required minlength="8" autocomplete="new-password" placeholder="Minimal 8 karakter"
                class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="confirmPassword">Konfirmasi</label>
              <input id="confirmPassword" v-model="form.confirmPassword" type="password" required minlength="8" autocomplete="new-password" placeholder="Ulangi sandi"
                class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
          </div>

          <div>
            <p class="mb-2 text-sm font-medium text-slate-700">Paket awal</p>
            <div class="grid grid-cols-3 gap-2">
              <button
                v-for="plan in PLANS"
                :key="plan.id"
                type="button"
                class="rounded-xl border px-2 py-3 text-center"
                :class="selectedPlan === plan.id ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-slate-300 hover:bg-slate-50'"
                @click="selectedPlan = plan.id"
              >
                <span class="block text-sm font-bold">{{ plan.name }}</span>
                <span class="mt-0.5 block text-xs text-slate-500">{{ formatPrice(priceFor(plan, selectedCycle)) }}/bln</span>
              </button>
            </div>
            <p class="mt-2 text-xs text-slate-500">Siklus: {{ selectedCycle === 'yearly' ? 'Tahunan' : 'Bulanan' }} — dapat diubah kapan saja di Billing.</p>
          </div>

          <p v-if="errorMessage" class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ errorMessage }}</p>

          <button type="submit" :disabled="loading"
            class="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            {{ loading ? 'Membuat akun…' : 'Buat Akun & Workspace' }}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-slate-500">
          Sudah punya akun?
          <router-link to="/login" class="font-semibold text-blue-600 hover:underline">Masuk</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { PLANS, priceFor } from '../../data/plans'
import { formatPrice } from '../../lib/format'
import { useAuthStore } from '../../store/auth'
import { useUiStore } from '../../store/ui'
import type { BillingCycle, PlanId } from '../../types'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const uiStore = useUiStore()

const queryPlan = typeof route.query.plan === 'string' ? route.query.plan : 'starter'
const selectedPlan = ref<PlanId>(PLANS.some((plan) => plan.id === queryPlan) ? (queryPlan as PlanId) : 'starter')
const selectedCycle = ref<BillingCycle>(route.query.cycle === 'monthly' ? 'monthly' : 'yearly')

const form = reactive({
  name: '',
  email: '',
  workspaceName: '',
  password: '',
  confirmPassword: ''
})
const errorMessage = ref('')
const loading = ref(false)

async function submit() {
  errorMessage.value = ''
  if (form.password.length < 8) {
    errorMessage.value = 'Kata sandi minimal 8 karakter.'
    return
  }
  if (form.password !== form.confirmPassword) {
    errorMessage.value = 'Konfirmasi kata sandi tidak cocok.'
    return
  }
  loading.value = true
  try {
    await authStore.register({
      name: form.name,
      email: form.email,
      password: form.password,
      workspaceName: form.workspaceName.trim() || `Workspace ${form.name.trim()}`,
      plan: selectedPlan.value,
      cycle: selectedCycle.value
    })
    uiStore.success('Akun dan workspace berhasil dibuat. Selamat datang di Nexora!')
    await router.replace('/app')
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Gagal membuat akun. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}
</script>
