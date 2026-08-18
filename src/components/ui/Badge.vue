<script setup>
import { computed } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps({ variant: { type: String, default: 'default' } })

const variants = {
  default: 'bg-secondary text-secondary-foreground',
  online: 'bg-success/15 text-success',
  offline: 'bg-muted text-muted-foreground',
  pending: 'bg-warning/15 text-warning',
}

const classes = computed(() =>
  cn(
    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
    variants[props.variant] || variants.default,
  ),
)
</script>

<template>
  <span :class="classes"><slot /></span>
</template>
