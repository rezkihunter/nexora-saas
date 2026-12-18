import { defineStore } from 'pinia'
import { uid } from '../lib/crypto'

export interface Toast {
  id: string
  message: string
  type: 'success' | 'error' | 'info'
}

interface UiState {
  toasts: Toast[]
}

export const useUiStore = defineStore('ui', {
  state: (): UiState => ({
    toasts: []
  }),

  actions: {
    push(message: string, type: Toast['type'] = 'success') {
      const toast: Toast = { id: uid('toast'), message, type }
      this.toasts.push(toast)
      setTimeout(() => this.dismiss(toast.id), 4000)
      return toast.id
    },
    success(message: string) {
      return this.push(message, 'success')
    },
    error(message: string) {
      return this.push(message, 'error')
    },
    info(message: string) {
      return this.push(message, 'info')
    },
    dismiss(id: string) {
      this.toasts = this.toasts.filter((toast) => toast.id !== id)
    }
  }
})
