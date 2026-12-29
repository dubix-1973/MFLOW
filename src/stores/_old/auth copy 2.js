import { defineStore } from 'pinia'
const STORAGE_KEY = 'mflow_auth'

//API BASE URL OPTIONS
const DEFAULT_API_BASE_URL =  'https://mflow-ds.mis-implants.com'
const TEST_API_BASE_URL =     'https://mflow-do-dev.mis-implants.com'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    isAuthenticated: false,
    error: '',
    user: {
      data: null,
      token: '',
      name: '',
      email: '',
      role: '',
      initials: '',
    },
    apiBaseUrl: DEFAULT_API_BASE_URL,
    useTestEnvironment: false,
    isReady: false, // NEW: so the router can wait for rehydration
  }),
  getters: {
    // ...unchanged
  },
  actions: {
    // NEW: call this once, before mounting the app / router
    initAuth() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const saved = JSON.parse(raw)
          if (saved?.user?.token) {
            this.user = saved.user
            this.isAuthenticated = true
          }
        }
      } catch {
        // corrupted storage, ignore
      } finally {
        this.isReady = true
      }
    },

    async login(email, password) {
      // ...unchanged up to the success branch...

      this.user = { /* ...unchanged... */ }
      this.isAuthenticated = true

      // NEW: persist
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: this.user }))

      return true
    },

    logout() {
      this.isAuthenticated = false
      this.error = ''
      this.user = { data: null, token: '', name: '', email: '', role: '', initials: '' }
      localStorage.removeItem(STORAGE_KEY) // NEW
    },

    setUseTestEnvironment(value) {
      this.useTestEnvironment = Boolean(value)
      this.apiBaseUrl = this.useTestEnvironment ? TEST_API_BASE_URL : DEFAULT_API_BASE_URL
    },
  },
})