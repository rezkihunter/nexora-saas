<template>
  <div v-if="ws" class="space-y-6">
    <div>
      <h2 class="text-2xl font-bold">Billing & Langganan</h2>
      <p class="mt-1 text-sm text-slate-500">Paket aktif workspace {{ ws.name }}: <span class="font-bold text-slate-800">{{ currentPlan.name }}</span> ({{ ws.billingCycle === 'yearly' ? 'Tahunan' : 'Bulanan' }})</p>
    </div>

    <section class="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-3 sm:p-6">
      <div>
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Paket saat ini</p>
        <p class="mt-1 text-xl font-bold">{{ currentPlan.name }}</p>
        <p class="text-sm text-slate-500">{{ formatPrice(priceFor(currentPlan, ws.billingCycle)) }}/bulan{{ ws.billingCycle === 'yearly' && currentPlan.yearlyPrice > 0 ? ` • ditagih ${formatPrice(currentPlan.yearlyPrice * 12)} per tahun` : '' }}</p>
      </div>
      <div>
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Metode pembayaran</p>
        <p v-if="ws.paymentMethod" class="mt-1 font-semibold">{{ ws.paymentMethod.brand }} •••• {{ ws.paymentMethod.last4 }}</p>
        <p v-else class="mt-1 text-sm text-slate-500">Belum ada kartu tersimpan</p>
        <p v-if="ws.paymentMethod" class="text-xs text-slate-500">{{ ws.paymentMethod.holder }} • berakhir {{ ws.paymentMethod.exp }}</p>
      </div>
      <div>
        <p class="text-xs font-semibold uppercase tracking-wide text-slate-500">Pemakaian</p>
        <ul class="mt-1 space-y-1 text-sm text-slate-600">
          <li>Produk: {{ ws.products.length }} / {{ limitLabel(currentPlan.limits.products) }}</li>
          <li>Pelanggan: {{ ws.customers.length }} / {{ limitLabel(currentPlan.limits.customers) }}</li>
          <li>Tim: {{ ws.members.length }} / {{ limitLabel(currentPlan.limits.members) }}</li>
        </ul>
      </div>
    </section>

    <div class="flex flex-wrap items-center gap-3">
      <span class="text-sm font-semibold" :class="cycle === 'monthly' ? 'text-slate-900' : 'text-slate-500'">Bulanan</span>
      <button type="button" class="relative h-7 w-12 rounded-full bg-blue-600" :aria-pressed="cycle === 'yearly'" aria-label="Alihkan siklus tahunan" @click="cycle = cycle === 'monthly' ? 'yearly' : 'monthly'">
        <span class="absolute top-1 h-5 w-5 rounded-full bg-white transition-all" :class="cycle === 'yearly' ? 'left-6' : 'left-1'" />
      </button>
      <span class="text-sm font-semibold" :class="cycle === 'yearly' ? 'text-slate-900' : 'text-slate-500'">Tahunan <span class="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">hemat 20%</span></span>
    </div>

    <div class="grid gap-5 lg:grid-cols-3">
      <div
        v-for="plan in PLANS"
        :key="plan.id"
        class="relative rounded-2xl border bg-white p-6"
        :class="plan.id === ws.plan && cycle === ws.billingCycle ? 'border-emerald-500 ring-1 ring-emerald-500' : plan.popular ? 'border-blue-600 ring-1 ring-blue-600' : 'border-slate-200'"
      >
        <span v-if="plan.id === ws.plan && cycle === ws.billingCycle" class="absolute -top-3 left-5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white">PAKET AKTIF</span>
        <span v-else-if="plan.popular" class="absolute -top-3 left-5 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">TERPOPULER</span>
        <h3 class="font-bold">{{ plan.name }}</h3>
        <p class="mt-1 text-sm text-slate-500">{{ plan.tagline }}</p>
        <p class="mt-4"><span class="text-3xl font-extrabold">{{ formatPrice(priceFor(plan, cycle)) }}</span><span class="text-sm text-slate-500"> /bulan</span></p>
        <p class="mt-1 h-4 text-xs text-slate-500">{{ cycle === 'yearly' && plan.yearlyPrice > 0 ? `${formatPrice(plan.yearlyPrice * 12)} ditagih per tahun` : '' }}</p>
        <ul class="mt-4 space-y-2 text-sm text-slate-700">
          <li v-for="feature in plan.features" :key="feature" class="flex gap-2"><span class="font-bold text-emerald-600">✓</span>{{ feature }}</li>
        </ul>
        <button
          type="button"
          class="mt-6 w-full rounded-xl py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          :class="plan.id === ws.plan && cycle === ws.billingCycle ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-600 text-white hover:bg-blue-700'"
          :disabled="plan.id === ws.plan && cycle === ws.billingCycle"
          @click="openCheckout(plan.id)"
        >
          {{ plan.id === ws.plan && cycle === ws.billingCycle ? 'Paket Aktif' : `Pilih ${plan.name}` }}
        </button>
      </div>
    </div>

    <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <h3 class="border-b border-slate-100 px-5 py-4 font-bold">Riwayat Invoice</h3>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-slate-200">
          <thead class="bg-slate-50">
            <tr>
              <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Invoice</th>
              <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Paket</th>
              <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Jumlah</th>
              <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Metode</th>
              <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Tanggal</th>
              <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <tr v-for="invoice in ws.invoices" :key="invoice.id">
              <td class="px-5 py-3.5 font-mono text-sm font-semibold">{{ invoice.id }}</td>
              <td class="px-5 py-3.5">{{ getPlan(invoice.plan).name }} <span class="text-xs text-slate-500">({{ invoice.cycle === 'yearly' ? 'tahunan' : 'bulanan' }})</span></td>
              <td class="px-5 py-3.5 font-semibold">{{ formatPrice(invoice.amount) }}</td>
              <td class="px-5 py-3.5 text-slate-600">{{ invoice.method }}</td>
              <td class="px-5 py-3.5 text-slate-600">{{ formatDate(invoice.createdAt) }}</td>
              <td class="px-5 py-3.5"><span class="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">Lunas</span></td>
            </tr>
            <tr v-if="ws.invoices.length === 0">
              <td colspan="6" class="px-5 py-8 text-center text-sm text-slate-500">Belum ada invoice.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div v-if="checkoutPlan" class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4">
      <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 class="text-lg font-bold">Checkout — {{ checkoutPlan.name }}</h3>
        <p class="mt-1 text-sm text-slate-500">
          {{ cycle === 'yearly' ? 'Ditagih per tahun' : 'Ditagih per bulan' }}:
          <span class="font-bold text-slate-900">{{ formatPrice(checkoutAmount) }}</span>
        </p>

        <form v-if="checkoutAmount > 0" class="mt-5 space-y-4" @submit.prevent="confirmCheckout">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="card-holder">Nama pada kartu</label>
            <input id="card-holder" v-model="card.holder" type="text" required autocomplete="cc-name" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="card-number">Nomor kartu</label>
            <input id="card-number" v-model="card.number" type="text" required inputmode="numeric" autocomplete="cc-number" placeholder="4242 4242 4242 4242" maxlength="19" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" @input="formatCardNumber" />
            <p v-if="cardBrand" class="mt-1 text-xs font-semibold text-slate-500">Terdeteksi: {{ cardBrand }}</p>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="card-exp">Kedaluwarsa (MM/YY)</label>
              <input id="card-exp" v-model="card.exp" type="text" required placeholder="12/28" maxlength="5" autocomplete="cc-exp" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
            <div>
              <label class="mb-1 block text-sm font-medium text-slate-700" for="card-cvc">CVC</label>
              <input id="card-cvc" v-model="card.cvc" type="password" required inputmode="numeric" maxlength="4" autocomplete="cc-csc" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
            </div>
          </div>
          <p v-if="checkoutError" class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ checkoutError }}</p>
          <div class="flex justify-end gap-2 pt-1">
            <button type="button" class="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50" @click="closeCheckout">Batal</button>
            <button type="submit" :disabled="processing" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
              {{ processing ? 'Memproses pembayaran…' : `Bayar ${formatPrice(checkoutAmount)}` }}
            </button>
          </div>
        </form>

        <form v-else class="mt-5" @submit.prevent="confirmCheckout">
          <p class="rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-600">Paket gratis langsung aktif tanpa pembayaran.</p>
          <div class="mt-5 flex justify-end gap-2">
            <button type="button" class="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50" @click="closeCheckout">Batal</button>
            <button type="submit" :disabled="processing" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
              {{ processing ? 'Memproses…' : 'Aktifkan Paket Gratis' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { PLANS, getPlan, limitLabel, priceFor } from '../../data/plans'
import { formatDate, formatPrice } from '../../lib/format'
import { useAppStore } from '../../store/app'
import { useUiStore } from '../../store/ui'
import type { BillingCycle, PaymentMethod, PlanId } from '../../types'

const appStore = useAppStore()
const uiStore = useUiStore()

const ws = computed(() => appStore.currentWorkspace)
const currentPlan = computed(() => getPlan(ws.value?.plan ?? 'starter'))
const cycle = ref<BillingCycle>(ws.value?.billingCycle ?? 'yearly')

const checkoutPlanId = ref<PlanId | null>(null)
const checkoutPlan = computed(() => (checkoutPlanId.value ? getPlan(checkoutPlanId.value) : null))
const checkoutAmount = computed(() => {
  if (!checkoutPlan.value) return 0
  return priceFor(checkoutPlan.value, cycle.value) * (cycle.value === 'yearly' ? 12 : 1)
})

const card = reactive({ holder: '', number: '', exp: '', cvc: '' })
const checkoutError = ref('')
const processing = ref(false)

const cardBrand = computed(() => {
  const digits = card.number.replace(/\D/g, '')
  if (digits.startsWith('4')) return 'Visa'
  if (digits.startsWith('5')) return 'Mastercard'
  if (digits.startsWith('3')) return 'American Express'
  return digits ? 'Kartu' : ''
})

function formatCardNumber() {
  const digits = card.number.replace(/\D/g, '').slice(0, 16)
  card.number = digits.replace(/(.{4})/g, '$1 ').trim()
}

function openCheckout(planId: PlanId) {
  checkoutPlanId.value = planId
  checkoutError.value = ''
  processing.value = false
  card.holder = ws.value?.paymentMethod?.holder ?? ''
  card.number = ''
  card.exp = ws.value?.paymentMethod?.exp ?? ''
  card.cvc = ''
}

function closeCheckout() {
  checkoutPlanId.value = null
  checkoutError.value = ''
}

async function confirmCheckout() {
  if (!checkoutPlanId.value) return
  checkoutError.value = ''
  const amount = checkoutAmount.value
  let paymentMethod: PaymentMethod | null = null

  if (amount > 0) {
    const digits = card.number.replace(/\D/g, '')
    if (digits.length < 16) {
      checkoutError.value = 'Nomor kartu harus 16 digit.'
      return
    }
    if (!/^\d{2}\/\d{2}$/.test(card.exp)) {
      checkoutError.value = 'Format kedaluwarsa harus MM/YY.'
      return
    }
    if (card.cvc.replace(/\D/g, '').length < 3) {
      checkoutError.value = 'CVC minimal 3 digit.'
      return
    }
    paymentMethod = {
      brand: cardBrand.value || 'Kartu',
      last4: digits.slice(-4),
      exp: card.exp,
      holder: card.holder.trim()
    }
  }

  processing.value = true
  await new Promise((resolve) => setTimeout(resolve, 700))
  try {
    const invoice = appStore.changePlan(checkoutPlanId.value, cycle.value, paymentMethod)
    uiStore.success(`Paket ${getPlan(checkoutPlanId.value).name} aktif. Invoice ${invoice.id} dibuat.`)
    closeCheckout()
  } catch (error) {
    checkoutError.value = error instanceof Error ? error.message : 'Gagal memproses pembayaran.'
  } finally {
    processing.value = false
  }
}
</script>
