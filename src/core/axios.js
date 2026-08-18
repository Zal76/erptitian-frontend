import axios from 'axios'
import { toast } from '@/core/toast'

const api = axios.create({
  baseURL: '/api',
  headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status
    if (status === 401) {
      localStorage.removeItem('authToken')
      localStorage.removeItem('authState')
      if (window.location.pathname !== '/login') window.location.href = '/login'
    } else if (status === 403) {
      toast(error.response?.data?.message || 'Akses ditolak', 'error')
    }
    return Promise.reject(error)
  },
)

export default api
