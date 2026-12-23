import { defineStore } from 'pinia'
import { useAuthStore } from './auth'
import { requestApi } from './api'

const auth = useAuthStore()

const DEFAULT_USERS_REQUEST_PAYLOAD = {
  country_id:-1,
  is_accesending:0,
  is_clinic:-1,
  mcenter_id:-1,
  page_index:0,
  page_size:50,
  pages_count:24,
  key:"",
  user_type_id:2,
  response_type:""
}

export const useUsersStore = defineStore('users', {
  state: () => ({
    items: [],
    filtersOptions: null,
    loading: false,
    usersResult: null,
    queryCount:0,
    usersRequestPayload: { ...DEFAULT_USERS_REQUEST_PAYLOAD },
  }),
  getters: {
    activeCount: (state) => state.items.filter((u) => u.status === 'Active').length,
  },
  actions: {
    ///////////////////////////////////////////    
    /// LOAD FILTER OPTIONS
    ///////////////////////////////////////////      
    async loadFiltersOptions() {
      this.loading = true
      try {
        const { data, ok } = await requestApi('mflow/xMflowUsersOptions', null, 'GET')
        if (!ok) {
          throw new Error('Failed to load orders filter options')
        }
        this.filtersOptions = data?.data ?? data
        return this.filtersOptions
      } catch (error) {
        console.error('Failed to load orders filter options', error)
        this.filtersOptions = null
        return null
      } finally {
        this.loading = false
      }
    },    

    ///var temp = await store.loadSignUpData();    
    async loadSignUpData() {
        try
        {
          const { data, ok } = await requestApi('mflow/SignupInitData', null, 'GET')
          if (!ok) {throw new Error('Failed to load user')}        
          return data;
        } 
        catch (error) 
        {
          console.error('Failed to load user', error)
          return null
        }       
    },    

    ///////////////////////////////////////////    
    /// LOAD USER
    ///////////////////////////////////////////    
    async loadUserData(userId,controllerName) 
    {
        try
        {
          const { data, ok } = await requestApi('mflow/'+controllerName+'/'+userId, null, 'GET')
          if (!ok) {throw new Error('Failed to load user')}        
          return data;
        } 
        catch (error) 
        {
          console.error('Failed to load user', error)
          return null
        } 
    },   

    
    ///////////////////////////////////////////    
    /// UPDATE USER CHANGES
    ///////////////////////////////////////////      
    async updateUser(userData)
    {
      alert("fix users store updateUser function");
      //const payload = JSON.parse(JSON.stringify(ordeuserDatarData));
      //const { data, ok } = await requestApi('mflow/xMflowOrder/', payload, 'POST')
      //if (!ok) {throw new Error('Failed to update order data')}
    }, 
    async updatePassword(postData)
    {
      const payload = JSON.parse(JSON.stringify(postData));
      const { data, ok } = await requestApi('mflow/XResetPass/', payload, 'POST')
      if (!ok) {throw new Error('Failed to update order data')}
      else{
        alert("The password has been changed successfully")
        return true
      }
    }, 
    async updateUserSurg(surgeonsData)
    {
      const payload = JSON.parse(JSON.stringify(surgeonsData));
      const { data, ok } = await requestApi('mflow/xSurgeons/', payload, 'POST')   
      if (!ok) {throw new Error('Failed to update surgeons')}
      else{
        return true
      }
    },
    

    ///////////////////////////////////////////    
    /// LOAD USERS LIST
    ///////////////////////////////////////////       
    async loadUsers(isExportMode = false) 
    {
      this.loading = true
      try 
      {
        const payload = JSON.parse(JSON.stringify(this.usersRequestPayload));
        if(isExportMode){
          payload.page_index = 0;
          payload.response_type = 'excel';
        }

        const { data, ok } = await requestApi('mflow/xMflowUsersOptions', payload, 'POST')
        if (!ok) {
          throw new Error('Failed to load users')
        }

        if(isExportMode){
          this.loading = false;
          //DOWNLOAD THE EXCEL FILE
          const fileToken = data;
          const downloadApiURL = auth.apiBaseUrl +"/mflow/xDownloadReport/"+fileToken;
          window.location =  downloadApiURL;          
          return false;
        }
        this.usersResult = data
        this.queryCount =  data.total_reults;
        


        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.users)
            ? data.users
              : []

        this.items = list.length > 0 ? list : []
        return data

      } catch (error) {
        console.error('Failed to load orders', error)
        this.usersResult = null
        this.items = [];//generate()
        return null
      } finally {
        this.loading = false
      }
    },    
  },
})
