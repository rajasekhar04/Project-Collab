import { create } from 'zustand'
import { User } from '../types'
import api from '../lib/axios'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  loadUser: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  
  login: async (username: string, password: string) => {
    const response = await api.post('/auth/login', { username, password })
    const { access_token, user } = response.data
    
    localStorage.setItem('token', access_token)
    set({ user, token: access_token, isAuthenticated: true })
  },
  
  logout: () => {
    localStorage.removeItem('token')
    set({ user: null, token: null, isAuthenticated: false })
  },
  
  loadUser: async () => {
    try {
      const response = await api.get('/users/me')
      console.log('👤 User Data Loaded:', {
        id: response.data.id,
        id_type: typeof response.data.id,
        role: response.data.role,
        email: response.data.email
      })
      set({ user: response.data, isAuthenticated: true })
    } catch (error) {
      localStorage.removeItem('token')
      set({ user: null, token: null, isAuthenticated: false })
    }
  },
}))

