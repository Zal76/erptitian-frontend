<script setup>
import { useAuthStore } from '@/core/auth'
import Card from '@/components/ui/Card.vue'

const auth = useAuthStore()
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-semibold">Beranda</h1>
      <p class="text-muted-foreground">Selamat datang, {{ auth.user?.name }}.</p>
    </div>
    <Card class="p-6 text-sm text-muted-foreground">
      Dashboard ERP Titian. Modul bisnis akan tampil di sini.
    </Card>
  </div>
</template>
