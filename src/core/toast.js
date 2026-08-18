import { reactive } from 'vue'

// ponytail: tiny reactive toast queue, no lib. Toaster.vue renders `state.items`.
export const toastState = reactive({ items: [] })

let id = 0

export function toast(message, type = 'info', timeout = 3500) {
  const item = { id: ++id, message, type }
  toastState.items.push(item)
  setTimeout(() => {
    const i = toastState.items.findIndex((t) => t.id === item.id)
    if (i !== -1) toastState.items.splice(i, 1)
  }, timeout)
}
