<template>
  <div class="min-h-screen bg-slate-50 text-slate-900">
    <aside
      class="fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white transition-transform lg:translate-x-0"
      :class="sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
    >
      <div class="flex h-16 items-center gap-2 border-b border-slate-200 px-5">
        <router-link to="/app" class="flex items-center gap-2" @click="sidebarOpen = false">
          <span class="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-lg font-black text-white">N</span>
          <span class="text-lg font-bold">Nexora</span>
        </router-link>
      </div>

      <div class="border-b border-slate-200 px-5 py-4">
        <label class="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500" for="workspace-switcher">Workspace</label>
        <select
          id="workspace-switcher"
          class="w-full rounded-lg border border-slate-300 px-2 py-2 text-sm font-medium focus:border-blue-500 focus:outline-none"
          :value="appStore.currentWorkspaceId ?? ''"
          @change="onSwitchWorkspace"
        >
          <option v-for="ws in myWorkspaces" :key="ws.id" :value="ws.id">{{ ws.name }}</option>
        </select>
        <p v-if="currentWorkspace" class="mt-2 flex items-center gap-2 text-xs text-slate-500">
          <span class="rounded-full bg-blue-50 px-2 py-0.5 font-bold text-blue-700">{{ planName }}</span>
          <span class="rounded-full bg-slate-100 px-2 py-0.5 font-semibold">{{ currentRole }}</span>
        </p>

        <button v-if="!showNewWorkspace" type="button" class="mt-3 text-sm font-semibold text-blue-600 hover:underline" @click="showNewWorkspace = true">
          + Workspace baru
        </button>
        <form v-else class="mt-3 space-y-2" @submit.prevent="createWorkspace">
          <input
            v-model="newWorkspaceName"
            type="text"
            required
            placeholder="Nama workspace"
            class="w-full rounded-lg border border-slate-300 px-2 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
          <div class="flex gap-2">
            <button type="submit" class="flex-1 rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700">Buat</button>
            <button type="button" class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-50" @click="showNewWorkspace = false">Batal</button>
          </div>
        </form>
      </div>

      <nav class="space-y-1 px-3 py-4">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          active-class="bg-blue-50 text-blue-700 hover:bg-blue-50 hover:text-blue-700"
          @click="sidebarOpen = false"
        >
          <span class="w-5 text-center">{{ item.icon }}</span>{{ item.label }}
        </router-link>
      </nav>

      <div class="absolute inset-x-0 bottom-0 border-t border-slate-200 p-4">
        <div class="flex items-center gap-3">
          <span class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">{{ userInitials }}</span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-semibold">{{ authStore.currentUser?.name }}</p>
            <p class="truncate text-xs text-slate-500">{{ authStore.currentUser?.email }}</p>
          </div>
          <button type="button" title="Keluar" class="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600" @click="logout">⏻</button>
        </div>
      </div>
    </aside>

    <div class="lg:pl-64">
      <header class="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
        <button type="button" class="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" aria-label="Buka menu" @click="sidebarOpen = !sidebarOpen">☰</button>
        <div class="min-w-0 flex-1">
          <h1 class="truncate font-bold">{{ pageTitle }}</h1>
          <p v-if="currentWorkspace" class="truncate text-xs text-slate-500">{{ currentWorkspace.name }} • {{ currentWorkspace.slug }}</p>
        </div>
        <router-link to="/app/billing" class="hidden rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 sm:block">
          Paket {{ planName }}
        </router-link>
      </header>

      <main class="mx-auto max-w-7xl p-4 sm:p-6">
        <div v-if="authStore.currentUser && myWorkspaces.length === 0" class="mx-auto max-w-lg rounded-2xl bg-white p-8 text-center shadow-sm">
          <h2 class="text-xl font-bold">Belum ada workspace</h2>
          <p class="mt-2 text-sm text-slate-500">Buat workspace pertama Anda untuk mulai menggunakan Nexora.</p>
          <form class="mt-5 flex gap-2" @submit.prevent="createWorkspace">
            <input v-model="newWorkspaceName" type="text" required placeholder="Nama workspace" class="min-w-0 flex-1 rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none" />
            <button type="submit" class="rounded-xl bg-blue-600 px-4 py-2.5 font-semibold text-white hover:bg-blue-700">Buat</button>
          </form>
        </div>
        <router-view v-else />
      </main>
    </div>

    <div v-if="sidebarOpen" class="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" @click="sidebarOpen = false" />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPlan } from '../data/plans'
import { initials } from '../lib/format'
import { useAppStore } from '../store/app'
import { useAuthStore } from '../store/auth'
import { useUiStore } from '../store/ui'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const appStore = useAppStore()
const uiStore = useUiStore()

const sidebarOpen = ref(false)
const showNewWorkspace = ref(false)
const newWorkspaceName = ref('')

const navItems = [
  { to: '/app', label: 'Dashboard', icon: '◈' },
  { to: '/app/products', label: 'Produk', icon: '▣' },
  { to: '/app/customers', label: 'Pelanggan', icon: '◎' },
  { to: '/app/orders', label: 'Pesanan', icon: '⬢' },
  { to: '/app/team', label: 'Tim', icon: '◉' },
  { to: '/app/billing', label: 'Billing', icon: '⬣' },
  { to: '/app/settings', label: 'Pengaturan', icon: '⚙' }
]

const myWorkspaces = computed(() =>
  authStore.currentUser ? appStore.workspacesForUser(authStore.currentUser.email) : []
)
const currentWorkspace = computed(() => appStore.currentWorkspace)
const planName = computed(() => getPlan(currentWorkspace.value?.plan ?? 'starter').name)
const currentRole = computed(() => {
  const email = authStore.currentUser?.email.toLowerCase()
  return currentWorkspace.value?.members.find((member) => member.email === email)?.role ?? 'member'
})
const userInitials = computed(() => initials(authStore.currentUser?.name ?? '?'))
const pageTitle = computed(() => (typeof route.meta.title === 'string' ? route.meta.title : 'Nexora'))

function onSwitchWorkspace(event: Event) {
  const target = event.target as HTMLSelectElement
  appStore.setCurrentWorkspace(target.value)
  uiStore.info('Workspace diganti.')
}

function createWorkspace() {
  const user = authStore.currentUser
  if (!user || !newWorkspaceName.value.trim()) return
  appStore.createWorkspace({
    name: newWorkspaceName.value.trim(),
    ownerEmail: user.email,
    ownerName: user.name,
    plan: 'starter',
    cycle: 'monthly'
  })
  newWorkspaceName.value = ''
  showNewWorkspace.value = false
  uiStore.success('Workspace baru berhasil dibuat.')
}

async function logout() {
  authStore.logout()
  uiStore.info('Anda telah keluar.')
  await router.replace('/')
}
</script>
