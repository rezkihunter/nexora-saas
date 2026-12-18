<template>
  <div class="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
    <div class="w-full max-w-md">
      <router-link to="/" class="mb-6 flex items-center justify-center gap-2">
        <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-black text-white">N</span>
        <span class="text-xl font-bold text-slate-900">Nexora</span>
      </router-link>

      <div class="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
        <h1 class="text-2xl font-bold text-slate-900">Masuk ke akun Anda</h1>
        <p class="mt-2 text-sm text-slate-500">Lanjutkan ke dashboard workspace Anda.</p>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="email">Email / Username</label>
            <input id="email" v-model="email" type="text" required autocomplete="username" placeholder="nama@email.com atau username"
              class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>
          <div>
            <label class="mb-1 block text-sm font-medium text-slate-700" for="password">Kata Sandi</label>
            <input id="password" v-model="password" type="password" required autocomplete="current-password" placeholder="••••••••"
              class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          </div>

          <p v-if="errorMessage" class="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ errorMessage }}</p>

          <button type="submit" :disabled="loading"
            class="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60">
            {{ loading ? 'Memproses…' : 'Masuk' }}
          </button>
        </form>

        <p class="mt-6 text-center text-sm text-slate-500">
          Belum punya akun?
          <router-link to="/register" class="font-semibold text-blue-600 hover:underline">Daftar gratis</router-link>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '../../store/app'
import { useAuthStore } from '../../store/auth'
import { useUiStore } from '../../store/ui'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const appStore = useAppStore()
const uiStore = useUiStore()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const loading = ref(false)

async function submit() {
  errorMessage.value = ''
  loading.value = true
  try {
    const user = await authStore.login(email.value, password.value)
    const workspaces = appStore.workspacesForUser(user.email)
    if (workspaces.length > 0 && !workspaces.some((ws) => ws.id === appStore.currentWorkspaceId)) {
      appStore.setCurrentWorkspace(workspaces[0].id)
    }
    uiStore.success(`Selamat datang kembali, ${user.name}.`)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/app'
    await router.replace(redirect)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Gagal masuk. Silakan coba lagi.'
  } finally {
    loading.value = false
  }
}
</script>
