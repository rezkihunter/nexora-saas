import { defineStore } from 'pinia'
import { getPlan, isWithinLimit, priceFor } from '../data/plans'
import { generateApiKey, hashText, slugify, uid } from '../lib/crypto'
import type {
  BillingCycle,
  Customer,
  CustomerInput,
  Invoice,
  Member,
  MemberInput,
  Order,
  OrderStatus,
  PaymentMethod,
  PlanId,
  Product,
  ProductInput,
  Role,
  Workspace
} from '../types'

const WORKSPACES_KEY = 'nexora-workspaces-v1'
const CURRENT_WORKSPACE_KEY = 'nexora-current-workspace-v1'

interface AppState {
  workspaces: Workspace[]
  currentWorkspaceId: string | null
}

interface CreateWorkspaceInput {
  name: string
  ownerEmail: string
  ownerName: string
  plan: PlanId
  cycle: BillingCycle
}

interface CreateOrderItemInput {
  productId: string
  quantity: number
}

interface CreateOrderInput {
  customerId: string
  items: CreateOrderItemInput[]
}

function daysAgo(days: number): string {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return date.toISOString()
}

function seedProducts(): Product[] {
  return [
    { id: uid('prod'), name: 'Laptop', price: 15000000, stock: 10, category: 'Electronics' },
    { id: uid('prod'), name: 'Smartphone', price: 8000000, stock: 25, category: 'Electronics' },
    { id: uid('prod'), name: 'Headphones', price: 500000, stock: 8, category: 'Accessories' },
    { id: uid('prod'), name: 'Tablet', price: 6000000, stock: 15, category: 'Electronics' },
    { id: uid('prod'), name: 'Monitor 27"', price: 3500000, stock: 12, category: 'Electronics' },
    { id: uid('prod'), name: 'Keyboard Mechanical', price: 850000, stock: 40, category: 'Accessories' },
    { id: uid('prod'), name: 'Mouse Wireless', price: 350000, stock: 5, category: 'Accessories' },
    { id: uid('prod'), name: 'Webcam HD', price: 650000, stock: 20, category: 'Electronics' }
  ]
}

function seedCustomers(products: Product[]): { customers: Customer[]; orders: Order[] } {
  const customers: Customer[] = [
    { id: uid('cust'), name: 'PT Maju Bersama', email: 'procurement@majubersama.id', phone: '0812-3456-7890', company: 'PT Maju Bersama', createdAt: daysAgo(28) },
    { id: uid('cust'), name: 'Sari Dewi', email: 'sari.dewi@email.com', phone: '0813-9876-5432', company: 'Perorangan', createdAt: daysAgo(21) },
    { id: uid('cust'), name: 'CV Teknik Nusantara', email: 'order@teknusantara.co.id', phone: '021-555-0142', company: 'CV Teknik Nusantara', createdAt: daysAgo(14) },
    { id: uid('cust'), name: 'Budi Santoso', email: 'budi.santoso@email.com', phone: '0821-1122-3344', company: 'Perorangan', createdAt: daysAgo(7) },
    { id: uid('cust'), name: 'PT Digital Kreasi', email: 'hello@digitalkreasi.id', phone: '0815-6677-8899', company: 'PT Digital Kreasi', createdAt: daysAgo(3) }
  ]

  const byName = (name: string): Product => products.find((product) => product.name === name) ?? products[0]
  const makeOrder = (
    customer: Customer,
    lines: Array<{ product: Product; quantity: number }>,
    status: OrderStatus,
    createdDaysAgo: number
  ): Order => {
    const items = lines.map((line) => ({
      productId: line.product.id,
      name: line.product.name,
      price: line.product.price,
      quantity: line.quantity
    }))
    return {
      id: uid('ord'),
      customerId: customer.id,
      customerName: customer.name,
      items,
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      status,
      createdAt: daysAgo(createdDaysAgo)
    }
  }

  const orders: Order[] = [
    makeOrder(customers[0], [{ product: byName('Laptop'), quantity: 2 }], 'completed', 6),
    makeOrder(customers[1], [{ product: byName('Headphones'), quantity: 1 }, { product: byName('Mouse Wireless'), quantity: 1 }], 'completed', 5),
    makeOrder(customers[2], [{ product: byName('Monitor 27"'), quantity: 3 }, { product: byName('Keyboard Mechanical'), quantity: 3 }], 'completed', 4),
    makeOrder(customers[3], [{ product: byName('Smartphone'), quantity: 1 }], 'completed', 2),
    makeOrder(customers[4], [{ product: byName('Tablet'), quantity: 2 }, { product: byName('Webcam HD'), quantity: 2 }], 'pending', 1),
    makeOrder(customers[1], [{ product: byName('Mouse Wireless'), quantity: 2 }], 'pending', 0)
  ]

  return { customers, orders }
}

function loadWorkspaces(): Workspace[] {
  try {
    const raw = localStorage.getItem(WORKSPACES_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as Workspace[]) : []
  } catch {
    return []
  }
}

export const useAppStore = defineStore('app', {
  state: (): AppState => ({
    workspaces: loadWorkspaces(),
    currentWorkspaceId: localStorage.getItem(CURRENT_WORKSPACE_KEY)
  }),

  getters: {
    currentWorkspace: (state) => state.workspaces.find((ws) => ws.id === state.currentWorkspaceId) ?? null,
    workspacesForUser: (state) => (email: string) => {
      const normalized = email.trim().toLowerCase()
      return state.workspaces.filter((ws) =>
        ws.members.some((member) => member.email.toLowerCase() === normalized)
      )
    },
    currentPlan: (state) => {
      const ws = state.workspaces.find((candidate) => candidate.id === state.currentWorkspaceId)
      return getPlan(ws?.plan ?? 'starter')
    }
  },

  actions: {
    persist() {
      localStorage.setItem(WORKSPACES_KEY, JSON.stringify(this.workspaces))
      if (this.currentWorkspaceId) {
        localStorage.setItem(CURRENT_WORKSPACE_KEY, this.currentWorkspaceId)
      } else {
        localStorage.removeItem(CURRENT_WORKSPACE_KEY)
      }
    },

    requireWorkspace(): Workspace {
      if (!this.currentWorkspace) {
        throw new Error('Workspace belum dipilih.')
      }
      return this.currentWorkspace
    },

    assertWithinLimit(kind: 'products' | 'customers' | 'members', currentCount: number) {
      const ws = this.requireWorkspace()
      const plan = getPlan(ws.plan)
      if (!isWithinLimit(plan.limits[kind], currentCount)) {
        throw new Error(
          `Limit ${kind} paket ${plan.name} sudah tercapai (${plan.limits[kind]}). Upgrade paket untuk menambah ${kind}.`
        )
      }
    },

    createWorkspace(input: CreateWorkspaceInput): Workspace {
      const products = seedProducts()
      const { customers, orders } = seedCustomers(products)
      const plan = getPlan(input.plan)
      const amount = priceFor(plan, input.cycle) * (input.cycle === 'yearly' ? 12 : 1)
      const workspace: Workspace = {
        id: uid('ws'),
        name: input.name,
        slug: slugify(input.name),
        ownerEmail: input.ownerEmail.trim().toLowerCase(),
        plan: input.plan,
        billingCycle: input.cycle,
        createdAt: new Date().toISOString(),
        products,
        customers,
        orders,
        invoices: [
          {
            id: `INV-${Date.now().toString().slice(-6)}`,
            plan: input.plan,
            cycle: input.cycle,
            amount,
            status: 'paid',
            createdAt: new Date().toISOString(),
            method: amount === 0 ? 'Paket gratis' : 'Kartu tersimpan'
          }
        ],
        members: [
          {
            id: uid('member'),
            name: input.ownerName,
            email: input.ownerEmail.trim().toLowerCase(),
            role: 'owner',
            status: 'active',
            createdAt: new Date().toISOString()
          }
        ],
        apiKeys: [],
        paymentMethod: null
      }
      this.workspaces.push(workspace)
      this.currentWorkspaceId = workspace.id
      this.persist()
      return workspace
    },

    setCurrentWorkspace(id: string) {
      this.currentWorkspaceId = id
      this.persist()
    },

    renameWorkspace(name: string) {
      const ws = this.requireWorkspace()
      ws.name = name.trim()
      ws.slug = slugify(ws.name)
      this.persist()
    },

    // Produk
    addProduct(input: ProductInput): Product {
      const ws = this.requireWorkspace()
      this.assertWithinLimit('products', ws.products.length)
      const product: Product = { ...input, id: uid('prod'), name: input.name.trim() }
      ws.products.unshift(product)
      this.persist()
      return product
    },
    updateProduct(id: string, input: ProductInput) {
      const ws = this.requireWorkspace()
      const index = ws.products.findIndex((product) => product.id === id)
      if (index === -1) throw new Error('Produk tidak ditemukan.')
      ws.products[index] = { ...ws.products[index], ...input, name: input.name.trim() }
      this.persist()
    },
    deleteProduct(id: string) {
      const ws = this.requireWorkspace()
      ws.products = ws.products.filter((product) => product.id !== id)
      this.persist()
    },

    // Pelanggan
    addCustomer(input: CustomerInput): Customer {
      const ws = this.requireWorkspace()
      this.assertWithinLimit('customers', ws.customers.length)
      const customer: Customer = {
        ...input,
        id: uid('cust'),
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        createdAt: new Date().toISOString()
      }
      ws.customers.unshift(customer)
      this.persist()
      return customer
    },
    updateCustomer(id: string, input: CustomerInput) {
      const ws = this.requireWorkspace()
      const index = ws.customers.findIndex((customer) => customer.id === id)
      if (index === -1) throw new Error('Pelanggan tidak ditemukan.')
      ws.customers[index] = {
        ...ws.customers[index],
        ...input,
        name: input.name.trim(),
        email: input.email.trim().toLowerCase()
      }
      this.persist()
    },
    deleteCustomer(id: string) {
      const ws = this.requireWorkspace()
      ws.customers = ws.customers.filter((customer) => customer.id !== id)
      this.persist()
    },

    // Pesanan
    createOrder(input: CreateOrderInput): Order {
      const ws = this.requireWorkspace()
      const customer = ws.customers.find((candidate) => candidate.id === input.customerId)
      if (!customer) throw new Error('Pelanggan tidak ditemukan.')
      if (input.items.length === 0) throw new Error('Tambahkan minimal satu produk.')

      const items = input.items.map((line) => {
        const product = ws.products.find((candidate) => candidate.id === line.productId)
        if (!product) throw new Error('Produk pada pesanan tidak ditemukan.')
        if (line.quantity < 1) throw new Error(`Jumlah untuk ${product.name} minimal 1.`)
        if (product.stock < line.quantity) {
          throw new Error(`Stok ${product.name} tidak cukup (tersisa ${product.stock}).`)
        }
        return {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: line.quantity
        }
      })

      for (const item of items) {
        const product = ws.products.find((candidate) => candidate.id === item.productId)
        if (product) product.stock -= item.quantity
      }

      const order: Order = {
        id: uid('ord'),
        customerId: customer.id,
        customerName: customer.name,
        items,
        total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
        status: 'pending',
        createdAt: new Date().toISOString()
      }
      ws.orders.unshift(order)
      this.persist()
      return order
    },

    setOrderStatus(id: string, status: OrderStatus) {
      const ws = this.requireWorkspace()
      const order = ws.orders.find((candidate) => candidate.id === id)
      if (!order || order.status === status) return
      const previous = order.status
      if (status === 'cancelled' && previous !== 'cancelled') {
        for (const item of order.items) {
          const product = ws.products.find((candidate) => candidate.id === item.productId)
          if (product) product.stock += item.quantity
        }
      }
      order.status = status
      this.persist()
    },

    deleteOrder(id: string) {
      const ws = this.requireWorkspace()
      const order = ws.orders.find((candidate) => candidate.id === id)
      if (order && order.status !== 'cancelled') {
        for (const item of order.items) {
          const product = ws.products.find((candidate) => candidate.id === item.productId)
          if (product) product.stock += item.quantity
        }
      }
      ws.orders = ws.orders.filter((candidate) => candidate.id !== id)
      this.persist()
    },

    // Billing
    changePlan(planId: PlanId, cycle: BillingCycle, paymentMethod: PaymentMethod | null): Invoice {
      const ws = this.requireWorkspace()
      const plan = getPlan(planId)
      const amount = priceFor(plan, cycle) * (cycle === 'yearly' ? 12 : 1)
      if (amount > 0 && !paymentMethod) {
        throw new Error('Metode pembayaran wajib dipilih untuk paket berbayar.')
      }
      ws.plan = planId
      ws.billingCycle = cycle
      if (paymentMethod) ws.paymentMethod = paymentMethod
      const invoice: Invoice = {
        id: `INV-${Date.now().toString().slice(-6)}`,
        plan: planId,
        cycle,
        amount,
        status: 'paid',
        createdAt: new Date().toISOString(),
        method: paymentMethod ? `${paymentMethod.brand} •••• ${paymentMethod.last4}` : 'Paket gratis'
      }
      ws.invoices.unshift(invoice)
      this.persist()
      return invoice
    },

    savePaymentMethod(paymentMethod: PaymentMethod) {
      const ws = this.requireWorkspace()
      ws.paymentMethod = paymentMethod
      this.persist()
    },

    // Tim
    addMember(input: MemberInput): Member {
      const ws = this.requireWorkspace()
      this.assertWithinLimit('members', ws.members.length)
      const email = input.email.trim().toLowerCase()
      if (ws.members.some((member) => member.email === email)) {
        throw new Error('Anggota dengan email tersebut sudah ada di workspace.')
      }
      const member: Member = {
        ...input,
        id: uid('member'),
        name: input.name.trim(),
        email,
        status: 'invited',
        createdAt: new Date().toISOString()
      }
      ws.members.push(member)
      this.persist()
      return member
    },

    updateMemberRole(id: string, role: Role) {
      const ws = this.requireWorkspace()
      const member = ws.members.find((candidate) => candidate.id === id)
      if (!member) throw new Error('Anggota tidak ditemukan.')
      if (member.role === 'owner') throw new Error('Role owner tidak dapat diubah.')
      member.role = role
      this.persist()
    },

    removeMember(id: string) {
      const ws = this.requireWorkspace()
      const member = ws.members.find((candidate) => candidate.id === id)
      if (!member) return
      if (member.role === 'owner') throw new Error('Owner workspace tidak dapat dihapus.')
      ws.members = ws.members.filter((candidate) => candidate.id !== id)
      this.persist()
    },

    // API keys
    async createApiKey(name: string): Promise<string> {
      const ws = this.requireWorkspace()
      const raw = generateApiKey()
      ws.apiKeys.unshift({
        id: uid('key'),
        name: name.trim() || 'API Key',
        keyPrefix: `${raw.slice(0, 12)}…`,
        keyHash: await hashText(raw),
        createdAt: new Date().toISOString(),
        lastUsedAt: null
      })
      this.persist()
      return raw
    },

    revokeApiKey(id: string) {
      const ws = this.requireWorkspace()
      ws.apiKeys = ws.apiKeys.filter((key) => key.id !== id)
      this.persist()
    }
  }
})
