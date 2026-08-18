import { defineStore } from 'pinia'
import api from '@/core/axios'

// ponytail: plain JSON in localStorage. Encrypting a client-held token is theater.
function loadState() {
  try {
    return JSON.parse(localStorage.getItem('authState') || '{}')
  } catch {
    return {}
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => {
    const s = loadState()
    return {
      token: localStorage.getItem('authToken') || null,
      user: s.user || null,
      role: s.role || null,
      privileges: s.privileges || [],
    }
  },
  getters: {
    isAuthenticated: (s) => !!s.token,
    hasPrivilege: (s) => (name) => s.privileges.includes(name),
  },
  actions: {
    async login(email, password) {
      const { data } = await api.post('/login', { email, password })
      this.applyAuth(data.data)
    },
    applyAuth(d) {
      this.token = d.token
      this.user = d.user
      this.role = d.role
      this.privileges = d.privileges || []
      localStorage.setItem('authToken', this.token)
      localStorage.setItem(
        'authState',
        JSON.stringify({ user: this.user, role: this.role, privileges: this.privileges }),
      )
    },
    async logout() {
      try {
        await api.post('/logout')
      } catch {
        // ignore network/401
      }
      this.token = null
      this.user = null
      this.role = null
      this.privileges = []
      localStorage.removeItem('authToken')
      localStorage.removeItem('authState')
      window.location.href = '/login'
    },
  },
})
