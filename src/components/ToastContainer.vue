<template>
  <div class="fixed bottom-4 right-4 z-[100] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
    <div
      v-for="toast in uiStore.toasts"
      :key="toast.id"
      class="flex items-start gap-3 rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg"
      :class="{
        'bg-emerald-600': toast.type === 'success',
        'bg-red-600': toast.type === 'error',
        'bg-slate-800': toast.type === 'info'
      }"
      role="status"
    >
      <span class="flex-1">{{ toast.message }}</span>
      <button type="button" class="leading-none opacity-80 hover:opacity-100" @click="uiStore.dismiss(toast.id)">×</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useUiStore } from '../store/ui'

const uiStore = useUiStore()
</script>
