import { defineStore } from 'pinia'
import { seededRandom, pick } from './mockUtils'
import { useAuthStore } from './auth'
import { requestApi } from './api'
import { uploadFileApi } from './api' 

import { ALargeSmall, ChartNoAxesColumnIcon } from 'lucide-vue-next'

const STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const CUSTOMERS = ['Ava Bennett', 'Liam Carter', 'Noah Diaz', 'Emma Eriksson', 'Oliver Fischer', 'Sophia Gomez', 'Elijah Haddad', 'Mia Ibrahim', 'Lucas Jansen', 'Amara Kumar']
const COUNTRIES = ['US', 'CA', 'GB', 'DE', 'FR', 'JP', 'AU', 'BR', 'IN', 'AE']
const auth = useAuthStore()

const DEFAULT_ORDERS_REQUEST_PAYLOAD = {
  status: -1,
  country_id: -1,
  mcenter_id: -1,
  is_accending: 0,
  is_archive: -1,
  is_draft: -1,
  order_type_id: -1,
  order_user_id: -1,
  search_key: '',
  page_index: 0,
  page_size: 50,
  is_pws_posting_failed: -1,
  status_options: [],
  sort_by: '',
  created_days_ago: '30',
  is_posting_failed: null,
  response_type:''
}

function generate() {
  const rng = seededRandom(99)
  return Array.from({ length: 34 }, (_, i) => ({
    id: 1000 + i,
    customer: pick(rng, CUSTOMERS),
    country: pick(rng, COUNTRIES),
    total: Math.round((rng() * 480 + 20) * 100) / 100,
    status: pick(rng, STATUSES),
    items: Math.floor(rng() * 6) + 1,
    date: new Date(Date.now() - Math.floor(rng() * 45) * 86400000),
  })).sort((a, b) => b.date - a.date)
}

export const useOrdersStore = defineStore('orders', {
  state: () => ({
    items: generate(),
    loading: false,
    showStats: false,
    filtersOptions: null,
    doctorsList:null,
    ordersRequestPayload: { ...DEFAULT_ORDERS_REQUEST_PAYLOAD },
    ordersResult: null,
    selectedOrderResult:null,
    OrderStatusOptions:  [
        {id:1,name:"Created"},
        {id:2,name:"Planned"}, 
        {id:3,name:"Approved"},
        {id:4,name:"Produced"},
        {id:5,name:"Shipped"},
        {id:6,name:"Cancelled"},
        {id:7,name:"On Hold"},
        {id:8,name:"Done"},
        {id:12,name:"Pending"},  
        {id:21,name:"(PWS)Approval Pending"},
        {id:22,name:"(PWS)In Production"}
      ]
  }),
  getters: {
    revenue: (state) => state.items.reduce((sum, o) => sum + o.total, 0),
    pendingCount: (state) => state.items.filter((o) => o.status === 'Pending').length,
  },
  actions: {
    async uploadOrderFile(orderId,apiController, file, onProgress) 
    {
      const endpoint = `mflow/${apiController}/${orderId}`
      return await uploadFileApi(endpoint, file, onProgress)
    },
    async loadDoctorsList()
    {
      this.loading = true
      try {
        const payload = {
          "country_id":-1,
          "is_accesending":0,
          "is_clinic":-1,
          "mcenter_id":-1,
          "page_index":0,
          "page_size":0,
          "pages_count":0,
          "key":"[DOCTORS_LIST]",
          "user_type_id":2,
          "sort_by":""
        }        
        const { data, ok } = await requestApi('mflow/xMflowUsersOptions', payload, 'POST')
        if (!ok) {
          throw new Error('Failed to load orders filter options')
        }
        const doctorData = data?.data ?? data
        const resolvedDoctors = Array.isArray(doctorData)
          ? doctorData
          : Array.isArray(doctorData?.doctorsList)
            ? doctorData.doctorsList
            : Array.isArray(doctorData?.items)
              ? doctorData.items
              : Array.isArray(doctorData?.result)
                ? doctorData.result
                : []

        this.doctorsList = resolvedDoctors
        return this.doctorsList
      } catch (error) {
        console.error('Failed to load doctorsList', error)
        this.doctorsList = null
        return null
      } finally {
        this.loading = false
      }
    },
    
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

    resetPager()
    {
      this.ordersRequestPayload.page_index = 0;
    },

    async loadOrderData(id,controllerName) 
    {
        //controllerName : xMflowOrder
        try
        {
          const { data, ok } = await requestApi('mflow/'+controllerName+'/'+id, null, 'GET')
          if (!ok) {throw new Error('Failed to load order')}        
          return data;
        } 
        catch (error) 
        {
          console.error('Failed to load orders', error)
          return null
        } 
    },

    async loadOrderPlanners(id) 
    {
        try
        {
          const { data, ok } = await requestApi('mflow/xPlanners?mcenter_id=-1&order_id='+id, null, 'GET')
          if (!ok) {throw new Error('Failed to load planners')}        
          return data;
        } 
        catch (error){
          console.error('Failed to load planners', error)
          return null
        } 
    },    


    ///////////////////////////////////////////    
    /// DOWNLOAD ORDER FILE
    ///////////////////////////////////////////    
    async downloadOrderFile(id)
    {

      const { data, ok } = await requestApi('mflow/OrderFileUrl/'+id, null, 'GET')
      if (!ok) {throw new Error('Failed to get download link')}
      var downloadApiURL = "";
      if(data.url.length==0)              
      {
          //download stream from API
          downloadApiURL = auth.apiBaseUrl +'/mflow/OrderFileDownload/'+id;  
      }else{
          //download the file directly from server (big files)
          downloadApiURL = auth.apiBaseUrl + data.url;
      }      
      window.location =  downloadApiURL;          
    },


    ///////////////////////////////////////////    
    /// DUPLICATE ORDER 
    ///////////////////////////////////////////    
    async duplicateOrder(id)
    {
      const { data, ok } = await requestApi('api/xOrderDup/'+id, null, 'GET')
      if (!ok) {throw new Error('Failed to duplicate order')}
      return data;
      //if(data.url.length==0)              
    },


    ///////////////////////////////////////////    
    /// DELETE FILE FROM ORDER
    ///////////////////////////////////////////      
    async deleteFileFromOrder(id)
    {
      ///alert("deleting file:"+id);
      const { data, ok } = await requestApi('mflow/xRemoveOrderFie/'+id, null, 'GET')
      if (!ok) {throw new Error('Failed to remove file from order')}
    },    

    ///////////////////////////////////////////    
    /// UPDATE ORDER CHANGES
    ///////////////////////////////////////////      
    async updateOrder(orderData)
    {
      const payload = JSON.parse(JSON.stringify(orderData));
      const { data, ok } = await requestApi('mflow/xMflowOrder/', payload, 'POST')
      if (!ok) {throw new Error('Failed to update order data')}
    },  
    
    ///////////////////////////////////////////    
    /// UPDATE ORDER PLANNER ID
    ///////////////////////////////////////////      
    async updateOrderPlannerId(orderID,plannerID)
    {
      const { data, ok } = await requestApi('mflow/xMflowOrderPlanner?orderId='+orderID+'&plannerId='+plannerID, null, 'POST')
      if (!ok) {throw new Error('Failed to update planner in order')}
    },     
    async addNewPlanner(orderID,plannerData)
    {
      const payload = { ...plannerData };
      const { data, ok } = await requestApi('mflow/xPlanners?order_id=' + orderID, plannerData, 'POST')
      if (!ok) {throw new Error('Failed to add planner')}
    },       

    ///////////////////////////////////////////    
    /// LOAD ORDERS LIST
    ///////////////////////////////////////////       
    async loadOrders(isExportMode = false) 
    {
      ///alert("loading now");
      this.loading = true
      try {
        const payload = JSON.parse(JSON.stringify(this.ordersRequestPayload));
        //const payload = structuredClone(this.ordersRequestPayload)
        if(isExportMode){
          payload.page_index = 0;
          //payload.page_size = 0;
          payload.response_type = 'excel';
        }

        const { data, ok } = await requestApi('mflow/xMflowOrders', payload, 'POST')
        if (!ok) {
          throw new Error('Failed to load orders')
        }

        if(isExportMode){
          this.loading = false;
          //DOWNLOAD THE EXCEL FILE
          const fileToken = data;
          const downloadApiURL = auth.apiBaseUrl +"/mflow/xDownloadReport/"+fileToken;
          window.location =  downloadApiURL;          
          return false;
        }

        this.ordersResult = data
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.items)
              ? data.items
              : Array.isArray(data?.result)
                ? data.result
                : Array.isArray(data?.orders)
                  ? data.orders
                  : []

        this.items = list.length > 0 ? list : []
        return data

      } catch (error) {
        console.error('Failed to load orders', error)
        this.ordersResult = null
        this.items = [];//generate()
        return null
      } finally {
        this.loading = false
      }
    },
    remove(id) {
      this.items = this.items.filter((o) => o.id !== id)
    },
  },
})
