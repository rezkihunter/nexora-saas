import { defineStore } from 'pinia'
import { hashText, randomSalt, uid } from '../lib/crypto'
import type { BillingCycle, PlanId, Session, UserAccount } from '../types'
import { useAppStore } from './app'

const USERS_KEY = 'nexora-users-v1'
const SESSION_KEY = 'nexora-session-v1'

/**
 * Akun lokal atas permintaan pemilik untuk mode client-side ini.
 * Password hanya disimpan sebagai hash+salt di localStorage browser;
 * nilai di bawah dipakai sekali untuk membuat akun tersebut bila belum ada.
 */
const LOCAL_ACCOUNT = {
  name: 'Ega',
  email: 'ega@nexora.local',
  password: '113322'
} as const

function loadUsers(): UserAccount[] {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    const parsed: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? (parsed as UserAccount[]) : []
  } catch {
    return []
  }
}

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

interface AuthState {
  users: UserAccount[]
  session: Session | null
}

export interface RegisterInput {
  name: string
  email: string
  password: string
  workspaceName: string
  plan: PlanId
  cycle: BillingCycle
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    users: loadUsers(),
    session: loadSession()
  }),

  getters: {
    currentUser: (state) => state.users.find((user) => user.id === state.session?.userId) ?? null,
    isAuthenticated: (state) => state.users.some((user) => user.id === state.session?.userId)
  },

  actions: {
    persistUsers() {
      localStorage.setItem(USERS_KEY, JSON.stringify(this.users))
    },
    persistSession() {
      if (this.session) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(this.session))
      } else {
        localStorage.removeItem(SESSION_KEY)
      }
    },
    startSession(userId: string) {
      this.session = { userId, issuedAt: new Date().toISOString() }
      this.persistSession()
    },

    async register(input: RegisterInput): Promise<UserAccount> {
      const email = input.email.trim().toLowerCase()
      if (this.users.some((user) => user.email === email)) {
        throw new Error('Email sudah terdaftar. Silakan masuk.')
      }
      const salt = randomSalt()
      const user: UserAccount = {
        id: uid('user'),
        name: input.name.trim(),
        email,
        salt,
        passwordHash: await hashText(`${salt}:${input.password}`),
        createdAt: new Date().toISOString()
      }
      this.users.push(user)
      this.persistUsers()
      this.startSession(user.id)

      const appStore = useAppStore()
      appStore.createWorkspace({
        name: input.workspaceName.trim() || `${user.name} Workspace`,
        ownerEmail: email,
        ownerName: user.name,
        plan: input.plan,
        cycle: input.cycle
      })
      return user
    },

    async ensureLocalAccount(): Promise<void> {
      const email = LOCAL_ACCOUNT.email
      let user = this.users.find((candidate) => candidate.email === email)
      if (!user) {
        const salt = randomSalt()
        user = {
          id: uid('user'),
          name: LOCAL_ACCOUNT.name,
          email,
          salt,
          passwordHash: await hashText(`${salt}:${LOCAL_ACCOUNT.password}`),
          createdAt: new Date().toISOString()
        }
        this.users.push(user)
        this.persistUsers()
      }

      const appStore = useAppStore()
      if (appStore.workspacesForUser(email).length === 0) {
        const previousWorkspaceId = appStore.currentWorkspaceId
        appStore.createWorkspace({
          name: 'Workspace Ega',
          ownerEmail: email,
          ownerName: user.name,
          plan: 'starter',
          cycle: 'monthly'
        })
        if (previousWorkspaceId) {
          appStore.setCurrentWorkspace(previousWorkspaceId)
        }
      }
    },

    async login(identifierRaw: string, password: string): Promise<UserAccount> {
      const identifier = identifierRaw.trim().toLowerCase()
      const user = this.users.find(
        (candidate) => candidate.email === identifier || candidate.name.trim().toLowerCase() === identifier
      )
      if (!user) {
        throw new Error('Email atau kata sandi salah.')
      }
      const hash = await hashText(`${user.salt}:${password}`)
      if (hash !== user.passwordHash) {
        throw new Error('Email atau kata sandi salah.')
      }
      this.startSession(user.id)
      return user
    },

    logout() {
      this.session = null
      this.persistSession()
    },

    updateProfile(name: string) {
      if (!this.currentUser) return
      const user = this.users.find((candidate) => candidate.id === this.currentUser?.id)
      if (user) {
        user.name = name.trim()
        this.persistUsers()
      }
    },

    async changePassword(currentPassword: string, newPassword: string): Promise<void> {
      const user = this.currentUser
      if (!user) throw new Error('Sesi tidak ditemukan. Silakan masuk kembali.')
      const currentHash = await hashText(`${user.salt}:${currentPassword}`)
      if (currentHash !== user.passwordHash) {
        throw new Error('Kata sandi saat ini salah.')
      }
      const target = this.users.find((candidate) => candidate.id === user.id)
      if (!target) throw new Error('Pengguna tidak ditemukan.')
      target.salt = randomSalt()
      target.passwordHash = await hashText(`${target.salt}:${newPassword}`)
      this.persistUsers()
    }
  }
})
