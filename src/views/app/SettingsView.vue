<template>
  <div v-if="ws && authStore.currentUser" class="space-y-6">
    <div>
      <h2 class="text-2xl font-bold">Pengaturan</h2>
      <p class="mt-1 text-sm text-slate-500">Profil, workspace, keamanan, dan API keys.</p>
    </div>

    <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 class="font-bold">Profil Saya</h3>
      <form class="mt-4 flex max-w-xl flex-wrap items-end gap-3" @submit.prevent="saveProfile">
        <div class="min-w-56 flex-1">
          <label class="mb-1 block text-sm font-medium text-slate-700" for="profile-name">Nama Lengkap</label>
          <input id="profile-name" v-model="profileName" type="text" required class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
        </div>
        <button type="submit" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Simpan Profil</button>
      </form>
      <p class="mt-3 text-sm text-slate-500">Email akun: <span class="font-semibold text-slate-800">{{ authStore.currentUser.email }}</span></p>
    </section>

    <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 class="font-bold">Workspace</h3>
      <form class="mt-4 flex max-w-xl flex-wrap items-end gap-3" @submit.prevent="saveWorkspace">
        <div class="min-w-56 flex-1">
          <label class="mb-1 block text-sm font-medium text-slate-700" for="workspace-name">Nama Workspace</label>
          <input id="workspace-name" v-model="workspaceName" type="text" required class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
        </div>
        <button type="submit" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Simpan Workspace</button>
      </form>
      <p class="mt-3 text-sm text-slate-500">Slug: <span class="font-mono font-semibold text-slate-800">{{ ws.slug }}</span> • Paket {{ plan.name }}</p>
    </section>

    <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h3 class="font-bold">Keamanan</h3>
      <form class="mt-4 grid max-w-xl gap-4" @submit.prevent="changePassword">
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700" for="current-password">Kata Sandi Saat Ini</label>
          <input id="current-password" v-model="passwordForm.current" type="password" required autocomplete="current-password" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="new-password">Kata Sandi Baru</label>
            <input id="new-password" v-model="passwordForm.next" type="password" required minlength="8" autocomplete="new-password" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="confirm-new-password">Konfirmasi Baru</label>
            <input id="confirm-new-password" v-model="passwordForm.confirm" type="password" required minlength="8" autocomplete="new-password" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
        </div>
        <p v-if="passwordError" class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ passwordError }}</p>
        <div><button type="submit" :disabled="changingPassword" class="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60">Ubah Kata Sandi</button></div>
      </form>
    </section>

    <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-bold">API Keys</h3>
        <span class="text-xs font-semibold text-slate-500">Hanya owner/admin workspace</span>
      </div>

      <p v-if="!canManage" class="mt-4 rounded-lg bg-blue-50 px-3 py-2 text-sm font-medium text-blue-800">Role Anda ({{ currentRole }}) tidak dapat membuat atau mencabut API key.</p>

      <form v-else class="mt-4 flex max-w-xl flex-wrap items-end gap-3" @submit.prevent="createKey">
        <div class="min-w-56 flex-1">
          <label class="mb-1 block text-sm font-medium text-slate-700" for="api-key-name">Nama API Key</label>
          <input id="api-key-name" v-model="apiKeyName" type="text" required placeholder="Contoh: Integrasi website" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
        </div>
        <button type="submit" :disabled="creatingKey" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
          {{ creatingKey ? 'Membuat…' : 'Generate API Key' }}
        </button>
      </form>

      <div v-if="revealedKey" class="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <p class="text-sm font-semibold text-emerald-900">API key baru — salin sekarang, hanya ditampilkan sekali:</p>
        <div class="mt-2 flex flex-wrap items-center gap-2">
          <code class="min-w-0 flex-1 break-all rounded-lg bg-white px-3 py-2 font-mono text-sm">{{ revealedKey }}</code>
          <button type="button" class="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700" @click="copyRevealedKey">Salin</button>
          <button type="button" class="rounded-lg border border-emerald-300 px-3 py-2 text-sm font-semibold text-emerald-800" @click="revealedKey = ''">Tutup</button>
        </div>
      </div>

      <ul v-if="ws.apiKeys.length > 0" class="mt-5 divide-y divide-slate-100">
        <li v-for="key in ws.apiKeys" :key="key.id" class="flex flex-wrap items-center gap-3 py-3.5">
          <div class="min-w-0 flex-1">
            <p class="font-semibold">{{ key.name }}</p>
            <p class="font-mono text-xs text-slate-500">{{ key.keyPrefix }} • dibuat {{ formatDate(key.createdAt) }}</p>
          </div>
          <span class="text-xs text-slate-400">{{ key.lastUsedAt ? `Terakhir dipakai ${formatDate(key.lastUsedAt)}` : 'Belum pernah dipakai' }}</span>
          <button v-if="canManage" type="button" class="font-semibold text-red-600 hover:underline" @click="revokeKey(key.id, key.name)">Cabut</button>
        </li>
      </ul>
      <p v-else class="mt-4 text-sm text-slate-500">Belum ada API key.</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { getPlan } from '../../data/plans'
import { formatDate } from '../../lib/format'
import { useAppStore } from '../../store/app'
import { useAuthStore } from '../../store/auth'
import { useUiStore } from '../../store/ui'

const appStore = useAppStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

const ws = computed(() => appStore.currentWorkspace)
const plan = computed(() => getPlan(ws.value?.plan ?? 'starter'))
const currentRole = computed(
  () => ws.value?.members.find((member) => member.email === authStore.currentUser?.email.toLowerCase())?.role ?? 'member'
)
const canManage = computed(() => currentRole.value === 'owner' || currentRole.value === 'admin')

const profileName = ref(authStore.currentUser?.name ?? '')
const workspaceName = ref(ws.value?.name ?? '')

watch(ws, (value) => {
  if (value) workspaceName.value = value.name
})

function saveProfile() {
  authStore.updateProfile(profileName.value)
  uiStore.success('Profil berhasil diperbarui.')
}

function saveWorkspace() {
  try {
    appStore.renameWorkspace(workspaceName.value)
    uiStore.success('Workspace berhasil diperbarui.')
  } catch (error) {
    uiStore.error(error instanceof Error ? error.message : 'Gagal memperbarui workspace.')
  }
}

const passwordForm = reactive({ current: '', next: '', confirm: '' })
const passwordError = ref('')
const changingPassword = ref(false)

async function changePassword() {
  passwordError.value = ''
  if (passwordForm.next.length < 8) {
    passwordError.value = 'Kata sandi baru minimal 8 karakter.'
    return
  }
  if (passwordForm.next !== passwordForm.confirm) {
    passwordError.value = 'Konfirmasi kata sandi baru tidak cocok.'
    return
  }
  changingPassword.value = true
  try {
    await authStore.changePassword(passwordForm.current, passwordForm.next)
    passwordForm.current = ''
    passwordForm.next = ''
    passwordForm.confirm = ''
    uiStore.success('Kata sandi berhasil diubah.')
  } catch (error) {
    passwordError.value = error instanceof Error ? error.message : 'Gagal mengubah kata sandi.'
  } finally {
    changingPassword.value = false
  }
}

const apiKeyName = ref('')
const revealedKey = ref('')
const creatingKey = ref(false)

async function createKey() {
  creatingKey.value = true
  try {
    revealedKey.value = await appStore.createApiKey(apiKeyName.value)
    apiKeyName.value = ''
    uiStore.success('API key berhasil dibuat.')
  } catch (error) {
    uiStore.error(error instanceof Error ? error.message : 'Gagal membuat API key.')
  } finally {
    creatingKey.value = false
  }
}

async function copyRevealedKey() {
  try {
    await navigator.clipboard.writeText(revealedKey.value)
    uiStore.success('API key disalin.')
  } catch {
    uiStore.info('Salin API key secara manual dari kotak di atas.')
  }
}

function revokeKey(id: string, name: string) {
  if (window.confirm(`Cabut API key "${name}"? Integrasi yang memakainya akan berhenti berfungsi.`)) {
    appStore.revokeApiKey(id)
    uiStore.success('API key berhasil dicabut.')
  }
}
</script>
