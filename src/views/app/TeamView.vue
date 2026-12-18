<template>
  <div v-if="ws" class="space-y-6">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-2xl font-bold">Tim Workspace</h2>
        <p class="mt-1 text-sm text-slate-500">{{ ws.members.length }} / {{ limitLabel(plan.limits.members) }} anggota • Paket {{ plan.name }}</p>
      </div>
      <button v-if="showForm" type="button" class="text-sm font-semibold text-slate-500 hover:underline" @click="showForm = false">Tutup form</button>
    </div>

    <p v-if="!canManage" class="rounded-xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-800">
      Anda masuk sebagai <span class="font-bold">{{ currentRole }}</span>. Hanya owner dan admin yang dapat mengundang atau mengelola anggota.
    </p>
    <p v-else-if="!canAddMore" class="rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
      Limit anggota paket {{ plan.name }} sudah tercapai.
      <router-link to="/app/billing" class="font-bold underline">Upgrade paket</router-link>
    </p>
    <button
      v-else-if="canManage && !showForm"
      type="button"
      class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      @click="showForm = true"
    >
      + Undang Anggota
    </button>

    <form v-if="canManage && showForm" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6" @submit.prevent="inviteMember">
      <h3 class="font-bold">Undang anggota baru</h3>
      <div class="mt-4 grid gap-4 sm:grid-cols-3">
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700" for="member-name">Nama</label>
          <input id="member-name" v-model="formData.name" type="text" required class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700" for="member-email">Email</label>
          <input id="member-email" v-model="formData.email" type="email" required placeholder="nama@email.com" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" />
        </div>
        <div>
          <label class="mb-1 block text-sm font-medium text-slate-700" for="member-role">Role</label>
          <select id="member-role" v-model="formData.role" class="w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:border-blue-500 focus:outline-none">
            <option value="admin">Admin</option>
            <option value="member" selected>Member</option>
          </select>
        </div>
      </div>
      <p v-if="formError" class="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{{ formError }}</p>
      <div class="mt-5 flex justify-end gap-2">
        <button type="button" class="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold hover:bg-slate-50" @click="showForm = false">Batal</button>
        <button type="submit" class="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Kirim Undangan</button>
      </div>
    </form>

    <div class="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table class="min-w-full divide-y divide-slate-200">
        <thead class="bg-slate-50">
          <tr>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Anggota</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Role</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
            <th class="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Bergabung</th>
            <th class="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100">
          <tr v-for="member in ws.members" :key="member.id" class="hover:bg-slate-50">
            <td class="px-5 py-3.5">
              <div class="flex items-center gap-3">
                <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">{{ initials(member.name) }}</span>
                <div class="min-w-0">
                  <p class="truncate font-semibold">{{ member.name }} <span v-if="member.email === myEmail" class="text-xs font-medium text-slate-400">(Anda)</span></p>
                  <p class="truncate text-xs text-slate-500">{{ member.email }}</p>
                </div>
              </div>
            </td>
            <td class="px-5 py-3.5">
              <span v-if="member.role === 'owner'" class="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-800">Owner</span>
              <select
                v-else-if="canManage"
                class="rounded-lg border border-slate-300 px-2 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
                :value="member.role"
                :aria-label="`Role ${member.name}`"
                @change="changeRole(member.id, ($event.target as HTMLSelectElement).value as Role)"
              >
                <option value="admin">Admin</option>
                <option value="member">Member</option>
              </select>
              <span v-else class="text-sm capitalize text-slate-600">{{ member.role }}</span>
            </td>
            <td class="px-5 py-3.5">
              <span class="rounded-full px-2.5 py-1 text-xs font-bold" :class="member.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'">
                {{ member.status === 'active' ? 'Aktif' : 'Terundang' }}
              </span>
            </td>
            <td class="px-5 py-3.5 text-slate-600">{{ formatDate(member.createdAt) }}</td>
            <td class="px-5 py-3.5 text-right">
              <button
                v-if="canManage && member.role !== 'owner'"
                type="button"
                class="font-semibold text-red-600 hover:underline"
                @click="confirmRemove(member.id, member.name)"
              >
                Hapus
              </button>
              <span v-else class="text-xs text-slate-400">—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { getPlan, isWithinLimit, limitLabel } from '../../data/plans'
import { formatDate, initials } from '../../lib/format'
import { useAppStore } from '../../store/app'
import { useAuthStore } from '../../store/auth'
import { useUiStore } from '../../store/ui'
import type { MemberInput, Role } from '../../types'

const appStore = useAppStore()
const authStore = useAuthStore()
const uiStore = useUiStore()

const ws = computed(() => appStore.currentWorkspace)
const plan = computed(() => getPlan(ws.value?.plan ?? 'starter'))
const myEmail = computed(() => authStore.currentUser?.email.toLowerCase() ?? '')
const currentRole = computed(
  () => ws.value?.members.find((member) => member.email === myEmail.value)?.role ?? 'member'
)
const canManage = computed(() => currentRole.value === 'owner' || currentRole.value === 'admin')
const canAddMore = computed(() => isWithinLimit(plan.value.limits.members, ws.value?.members.length ?? 0))

const showForm = ref(false)
const formError = ref('')
const formData = reactive<MemberInput>({ name: '', email: '', role: 'member' })

function inviteMember() {
  formError.value = ''
  try {
    appStore.addMember({ ...formData })
    uiStore.success(`Undangan untuk ${formData.email} berhasil dibuat.`)
    formData.name = ''
    formData.email = ''
    formData.role = 'member'
    showForm.value = false
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Gagal mengundang anggota.'
  }
}

function changeRole(memberId: string, role: Role) {
  try {
    appStore.updateMemberRole(memberId, role)
    uiStore.success('Role anggota diperbarui.')
  } catch (error) {
    uiStore.error(error instanceof Error ? error.message : 'Gagal mengubah role.')
  }
}

function confirmRemove(memberId: string, name: string) {
  if (window.confirm(`Hapus anggota "${name}" dari workspace?`)) {
    appStore.removeMember(memberId)
    uiStore.success('Anggota berhasil dihapus.')
  }
}
</script>
