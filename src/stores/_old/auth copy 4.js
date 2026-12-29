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


// API BASE URL OPTIONS
const DEFAULT_API_BASE_URL = 'https://mflow-ds.mis-implants.com'
const TEST_API_BASE_URL = 'https://mflow-do-dev.mis-implants.com'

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
    apiBaseUrl: DEFAULT_API_BASE_URL,
    useTestEnvironment: false,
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

    // Call this once, before mounting the app / router
    initAuth() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const saved = JSON.parse(raw)

          // Restore environment selection (even if not logged in)
          if (typeof saved?.useTestEnvironment === 'boolean') {
            this.useTestEnvironment = saved.useTestEnvironment
            this.apiBaseUrl = saved.useTestEnvironment
              ? TEST_API_BASE_URL
              : DEFAULT_API_BASE_URL
          }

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
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          user: this.user,
          useTestEnvironment: this.useTestEnvironment,
        }),
      )
    },

    async login(email, password) {
      this.error = ''

      try {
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

    logout() {
      this.isAuthenticated = false
      this.error = ''
      this.user = { ...EMPTY_USER }
      // Keep the environment choice, only clear the user
      this.persist()
    },

    setUseTestEnvironment(value) {
      this.useTestEnvironment = Boolean(value)
      this.apiBaseUrl = this.useTestEnvironment ? TEST_API_BASE_URL : DEFAULT_API_BASE_URL
      this.persist() // save immediately so a refresh keeps it
    },
  },
})