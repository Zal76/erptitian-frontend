<script setup>
import { RouterView, RouterLink, useRoute } from 'vue-router'
import { computed } from 'vue'
import { useAuthStore } from '@/core/auth'
import { LayoutDashboard, Users, ShieldCheck, LogOut } from 'lucide-vue-next'

const auth = useAuthStore()
const route = useRoute()

// Modul baru: tambah entri di sini. `privilege` gates visibility (null = selalu tampil).
const items = [
  { to: '/', label: 'Beranda', icon: LayoutDashboard, privilege: null, exact: true },
  { to: '/users', label: 'Users', icon: Users, privilege: 'users-view' },
  { to: '/roles', label: 'Roles', icon: ShieldCheck, privilege: 'roles-view' },
]

const visible = computed(() => items.filter((i) => !i.privilege || auth.hasPrivilege(i.privilege)))
const isActive = (i) => (i.exact ? route.path === i.to : route.path.startsWith(i.to))
</script>

<template>
  <div class="flex min-h-screen">
    <aside class="flex w-60 flex-col bg-sidebar text-sidebar-foreground">
      <div class="px-5 py-5 text-lg font-semibold text-white">Titian ERP</div>
      <nav class="flex-1 space-y-1 px-3">
        <RouterLink
          v-for="i in visible"
          :key="i.to"
          :to="i.to"
          class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/5"
          :class="isActive(i) ? 'bg-sidebar-active text-white' : ''"
        >
          <component :is="i.icon" class="h-4 w-4" />
          {{ i.label }}
        </RouterLink>
      </nav>
      <div class="border-t border-white/10 px-3 py-4">
        <div class="mb-2 px-3 text-xs text-sidebar-foreground/70">
          {{ auth.user?.name }} · {{ auth.role }}
        </div>
        <button
          class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-white/5"
          @click="auth.logout()"
        >
          <LogOut class="h-4 w-4" /> Keluar
        </button>
      </div>
    </aside>
    <main class="flex-1 overflow-auto p-8">
      <RouterView />
    </main>
  </div>
</template>
