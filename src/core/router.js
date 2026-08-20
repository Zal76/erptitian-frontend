import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/core/auth'
import DashboardLayout from '@/core/DashboardLayout.vue'

// Modul baru: tambah route di sini + entri menu di DashboardLayout.vue + seed privilege di backend.
const routes = [
  { path: '/login', name: 'login', component: () => import('@/modules/auth/LoginView.vue'), meta: { public: true } },
  {
    path: '/',
    component: DashboardLayout,
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'dashboard', component: () => import('@/modules/dashboard/DashboardView.vue') },
      { path: 'users', name: 'users', component: () => import('@/modules/users/UsersView.vue'), meta: { privilege: 'users-view' } },
      { path: 'roles', name: 'roles', component: () => import('@/modules/roles/RolesView.vue'), meta: { privilege: 'roles-view' } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/' },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to) => {
  return true
})

export default router
