import type { BillingCycle, PlanId } from '../types'

export interface PlanLimits {
  products: number
  customers: number
  members: number
  orders: number
}

export interface PlanDefinition {
  id: PlanId
  name: string
  tagline: string
  monthlyPrice: number
  yearlyPrice: number
  popular?: boolean
  limits: PlanLimits
  features: string[]
}

/** Limit -1 = tanpa batas. Harga dalam Rupiah per bulan. */
export const PLANS: PlanDefinition[] = [
  {
    id: 'starter',
    name: 'Starter',
    tagline: 'Untuk memulai bisnis kecil',
    monthlyPrice: 0,
    yearlyPrice: 0,
    limits: { products: 10, customers: 25, members: 1, orders: 50 },
    features: ['Dashboard bisnis', 'Kelola 10 produk', '25 pelanggan', '1 anggota tim', 'Invoice & billing dasar']
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Untuk bisnis yang sedang tumbuh',
    monthlyPrice: 149000,
    yearlyPrice: 119000,
    popular: true,
    limits: { products: 100, customers: 500, members: 10, orders: -1 },
    features: [
      'Semua fitur Starter',
      '100 produk & 500 pelanggan',
      '10 anggota tim',
      'Order tanpa batas',
      'API keys untuk integrasi',
      'Prioritas dukungan'
    ]
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'Untuk skala perusahaan',
    monthlyPrice: 449000,
    yearlyPrice: 359000,
    limits: { products: -1, customers: -1, members: -1, orders: -1 },
    features: [
      'Semua fitur Pro',
      'Produk, pelanggan & tim tanpa batas',
      'Multi-workspace pendamping',
      'Dukungan prioritas 24/7',
      'Kontrol role anggota lengkap'
    ]
  }
]

export function getPlan(id: PlanId): PlanDefinition {
  return PLANS.find((plan) => plan.id === id) ?? PLANS[0]
}

export function priceFor(plan: PlanDefinition, cycle: BillingCycle): number {
  return cycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice
}

export function isWithinLimit(limit: number, current: number): boolean {
  return limit === -1 || current < limit
}

export function limitLabel(limit: number): string {
  return limit === -1 ? 'Tanpa batas' : String(limit)
}
