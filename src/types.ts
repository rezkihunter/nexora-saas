export type PlanId = 'starter' | 'pro' | 'business'
export type BillingCycle = 'monthly' | 'yearly'
export type Role = 'owner' | 'admin' | 'member'
export type OrderStatus = 'pending' | 'completed' | 'cancelled'

export interface UserAccount {
  id: string
  name: string
  email: string
  salt: string
  passwordHash: string
  createdAt: string
}

export interface Session {
  userId: string
  issuedAt: string
}

export interface Product {
  id: string
  name: string
  price: number
  stock: number
  category: string
}

export type ProductInput = Omit<Product, 'id'>

export interface Customer {
  id: string
  name: string
  email: string
  phone: string
  company: string
  createdAt: string
}

export type CustomerInput = Omit<Customer, 'id' | 'createdAt'>

export interface OrderItem {
  productId: string
  name: string
  price: number
  quantity: number
}

export interface Order {
  id: string
  customerId: string
  customerName: string
  items: OrderItem[]
  total: number
  status: OrderStatus
  createdAt: string
}

export interface Invoice {
  id: string
  plan: PlanId
  cycle: BillingCycle
  amount: number
  status: 'paid'
  createdAt: string
  method: string
}

export interface PaymentMethod {
  brand: string
  last4: string
  exp: string
  holder: string
}

export interface Member {
  id: string
  name: string
  email: string
  role: Role
  status: 'active' | 'invited'
  createdAt: string
}

export type MemberInput = Omit<Member, 'id' | 'createdAt' | 'status'>

export interface ApiKey {
  id: string
  name: string
  keyPrefix: string
  keyHash: string
  createdAt: string
  lastUsedAt: string | null
}

export interface Workspace {
  id: string
  name: string
  slug: string
  ownerEmail: string
  plan: PlanId
  billingCycle: BillingCycle
  createdAt: string
  products: Product[]
  customers: Customer[]
  orders: Order[]
  invoices: Invoice[]
  members: Member[]
  apiKeys: ApiKey[]
  paymentMethod: PaymentMethod | null
}
