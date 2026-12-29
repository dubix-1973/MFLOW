import { defineStore } from 'pinia'
const STORAGE_KEY = 'mflow_auth'

//5000620

// PRODUCTION USERS:
//  admin login:
//  Mflow-admin@mis-implants.com 
//  madmin123

// Test users:
//Main admin
//devadmin@mis-implants.com
//madmin123

// mflow_test_doctor4@mis-implants.com
// testingmflow4
// Pro user

// mflow_test_doctor1@mis-implants.com
// testingmflow1
// None pro user

// ASTRID TEST
// mflow_test_ax155_de@mailinator.com
// TestingMFlow!852

//orit.kario@gmail.com //orit2027
//globaltest

//doctor production tester
//dubi.production@gmail.com
//dubi1010


// The API URL is read at runtime from public/config.json
const CONFIG_URL = `${import.meta.env.BASE_URL}config.json`

const EMPTY_USER = {
  data: null,
  token: '',
  name: '',
  email: '',
  role: '',
  initials: '',
}

function buildInitials(value) {
  if (!value) return 'U'
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    viewMode:'',//admin/client
    isAuthenticated: false,
    isReady: false,
    error: '',
    user: { ...EMPTY_USER },
    apiBaseUrl: '', // set from config.json
  }),

  getters: {
    userCanDownloadFiles(state) {
      return state.user?.data?.userType === 1 || state.user?.data?.userType === 5
    },
    userCanCreatePDF(state) {
      return state.user?.data?.userType === 1 || state.user?.data?.userType === 5
    },
    userCanDeleteFiles(state) {
      return state.user?.data?.userType === 1
    },
    isUserMasterAdmin(state) {
      return state.user?.data?.userType === 1
    },
  },

  actions: 
  {
    setViewMode(mode)
    {
      this.viewMode = mode;//this will affect the visibity of some components if the user is an admin or client
    },

    async loadConfig() {
      try {
        const response = await fetch(CONFIG_URL, { cache: 'no-store' })
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        const config = await response.json()
        if (!config.apiUrl) throw new Error('apiUrl is missing')
        this.apiBaseUrl = config.apiUrl.replace(/\/+$/, '')
      } catch (error) {
        console.error('Could not load config.json', error)
        this.error = 'Unable to load the app configuration.'
      }
    },

    // Call this once, and await it, before mounting the app / router
    async initAuth() {
      await this.loadConfig()

      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const saved = JSON.parse(raw)

          if (saved?.user?.token) {
            this.user = saved.user
            this.viewMode = this.user.viewMode;
            this.isAuthenticated = true
          }
        }
      } catch {
        // corrupted storage, ignore
      } finally {
        this.isReady = true
      }
    },

    persist() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: this.user }))
    },

    async login(email, password) {
      this.error = ''

      try {
        if (!this.apiBaseUrl) {
          throw new Error('Unable to load the app configuration.')
        }

        const response = await fetch(
          `${this.apiBaseUrl}/mflow/SignIn?u=${encodeURIComponent(email)}&p=${encodeURIComponent(password)}`,
          {
            method: 'POST',
            headers: { Accept: 'application/json' },
          },
        )

        const responseText = await response.text()
        let parsedData = null

        if (responseText) {
          try {
            parsedData = JSON.parse(responseText)
          } catch {
            parsedData = responseText
          }
        }

        const serverUser = typeof parsedData === 'object' && parsedData !== null ? parsedData : null
        const hasToken = Boolean(serverUser?.Token)
        if (!response.ok || !hasToken) {
          throw new Error(typeof parsedData === 'string' ? parsedData : 'Login failed')
        }
        const fullName = [serverUser?.FirstName, serverUser?.LastName].filter(Boolean).join(' ')

        if(serverUser?.userRole==1){
          this.setViewMode('admin')
        }
        else if(serverUser?.userRole==2){
          this.setViewMode('client')
        }
        
        ///alert("serverUser?.userRole="+serverUser?.userRole);
        this.user = {
          data: serverUser,
          token: serverUser?.Token || '',
          name: fullName || serverUser?.name || serverUser?.fullName || serverUser?.displayName || serverUser?.userName || email,
          email: serverUser?.Email || serverUser?.email || serverUser?.mail || serverUser?.userName || email,
          role: serverUser?.userRole || serverUser?.role || serverUser?.roles?.[0] || 'User',
          initials: buildInitials(fullName || serverUser?.name || serverUser?.fullName || serverUser?.displayName || email),
          viewMode: this.viewMode
        }

        //Define the view mode by the logged user
        // {id:1,name:'Admin'},
        // {id:2,name:'Doctor'},
        // {id:3,name:'Distributer'},
        // {id:5,name:'Mcenter Admin'}        
        //alert("role="+this.user.role); //1 admin/
        this.viewMode = this.user.viewMode;

        this.isAuthenticated = true
        this.persist()

        return true
      } catch (error) {
        this.isAuthenticated = false
        this.user = { ...EMPTY_USER }
        this.error = error.message || 'Unable to sign in right now.'
        return false
      }
    },

    async renewPassword(email) {
      this.error = ''
      try {
        if (!this.apiBaseUrl) {
          throw new Error('Unable to load the app configuration.')
        }
        const response = await fetch(
          `${this.apiBaseUrl}/mflow/UserResetPass?e=${encodeURIComponent(email)}`,
          {
            method: 'POST',
            headers: { Accept: 'application/json' },
          },
        )
        const responseText = await response.text() //"ok"
        console.log("forgot res:"+responseText);
        return true
      } catch (error) {
      }finally
      {
        return true
      }
    },    

    logout() {
      this.isAuthenticated = false
      this.error = ''
      this.user = { ...EMPTY_USER }
      this.persist()
    },
  },
})