<script setup>
import { toastState } from '@/core/toast'
import { cn } from '@/lib/utils'

const styles = {
  info: 'bg-card text-card-foreground border-border',
  success: 'bg-success text-white border-transparent',
  error: 'bg-destructive text-destructive-foreground border-transparent',
}
</script>

<template>
  <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
    <div
      v-for="t in toastState.items"
      :key="t.id"
      :class="cn('rounded-lg border px-4 py-3 text-sm shadow-lg', styles[t.type] || styles.info)"
    >
      {{ t.message }}
    </div>
  </div>
</template>
