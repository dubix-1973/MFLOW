import { defineStore } from 'pinia'

//API BASE URL OPTIONS
const DEFAULT_API_BASE_URL =  'https://mflow-ds.mis-implants.com'
const TEST_API_BASE_URL =     'https://mflow-do-dev.mis-implants.com'

function buildInitials(value) 
{
  if (!value) return 'U'
  return value
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}


export const useAuthStore = defineStore('auth', {
  state: () => (
  {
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
  }),
  getters: {
    userCanDownloadFiles(state) {
      //console.log("user===== "+ JSON.stringify(state.user.data));
      return state.user?.data?.userType === 1 || state.user?.data?.userType === 5
    },
    userCanCreatePDF(state)
    {
      return state.user?.data?.userType === 1 || state.user?.data?.userType === 5
    },
    userCanDeleteFiles(state)
    {
      return state.user?.data?.userType === 1
    },
    isUserMasterAdmin(state)
    {
      return state.user?.data?.userType === 1
    }

  },  
  actions: {
    async login(email, password) {
      this.error = ''

      try {
        const response = await fetch(
          `${this.apiBaseUrl}/mflow/SignIn?u=${email}&p=${password}`,
          {
            method: 'POST',
            headers: {
              Accept: 'application/json',
            },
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

        this.user = {
          data: serverUser,
          token: serverUser?.Token || '',
          name: fullName || serverUser?.name || serverUser?.fullName || serverUser?.displayName || serverUser?.userName || email,
          email: serverUser?.Email || serverUser?.email || serverUser?.mail || serverUser?.userName || email,
          role: serverUser?.userRole || serverUser?.role || serverUser?.roles?.[0] || 'User',
          initials: buildInitials(fullName || serverUser?.name || serverUser?.fullName || serverUser?.displayName || email),
        }
        this.isAuthenticated = true
        return true
      } catch (error) {
        this.isAuthenticated = false
        this.user = {
          data: null,
          token: '',
          name: '',
          email: '',
          role: '',
          initials: '',
        }
        this.error = error.message || 'Unable to sign in right now.'
        return false
      }
    },
    logout() {
      this.isAuthenticated = false
      this.error = ''
      this.user = {
        data: null,
        token: '',
        name: '',
        email: '',
        role: '',
        initials: '',
      }
    },
    setUseTestEnvironment(value) {
      this.useTestEnvironment = Boolean(value)
      this.apiBaseUrl = this.useTestEnvironment ? TEST_API_BASE_URL : DEFAULT_API_BASE_URL
    },
  },
})


