import { defineStore } from 'pinia'
import { seededRandom, pick } from './mockUtils'
import { useAuthStore } from './auth'
import { requestApi } from './api'
import { uploadFileApi } from './api' 

const auth = useAuthStore()

export const useOrderStore = defineStore('order', {
  state: () => ({
    clientFullName:'',
    selectedProOptions:[],
    orderData: null,
    orderLoading: false,
    orderError: null,
    orderDataValid:false,
    
    //wizard steps
    currentStep:0,
    steps:[
      { title: 'Information',          subtitle: 'Clinician & Practice',      complete: false,error:'',showErrors:false },
      { title: 'Clinical Indications', subtitle: 'Arch & Teeth',              complete: false,error:'',showErrors:false },
      { title: 'Upload Data',          subtitle: 'DICOM & STL',               complete: false,error:'',showErrors:false },
      { title: 'Additional Info',      subtitle: 'Guide Preferences & Kits',  complete: false,error:'',showErrors:false },
      { title: 'Case Review',          subtitle: 'Final Verification',        complete: false,error:'',showErrors:false }
    ]
  }),
  getters: {
  },
  actions: {
    async createNewOrder()
    {
      this.loadOrder(-1);
    },
    async loadOrder(id) 
    {
      this.selectedProOptions = [];
      this.orderLoading = true
      this.orderError = null
      try {
        //https://mflow-do-dev.mis-implants.com/mflow/OrderMguide/5000589
        // + id >-1 ? '/'+id:''
        var apiURL = 'mflow/OrderMguide';
        if(id>-1){
          apiURL+= '/'+id;
        }
        const { data, ok } = await requestApi(apiURL, null, 'GET')
        if (!ok) {
          throw new Error('Failed to load orders filter options')
        }
        this.orderData = data // the new order object
        
        this.resetOrderSteps();
        this.clearUnusedData();
        this.initOrderOptions();
        this.initClientFullName();

        if(id<0){
          this.orderDataValid=false
        }

        return data
      } catch (error) {
        this.orderError = error
        this.orderData = null
        throw error
      } finally {
        this.orderLoading = false
      }
    },

    resetOrderSteps()
    {
      this.currentStep = 0;
      this.steps.forEach((step) => {
        step.complete = false //use true for enable wathcing all wizard screens
        step.showErrors = false
        step.error = ''
      })
    },

    clearUnusedData()
    {
      const order = this.orderData?.Order?.Order
      if (!order) return
      if(order.WO_ID<0)
      {
        this.orderData.Order.ImplantLocations = [];
        this.orderData.Order.MediaFiles = [];
      }
    },   

    initClientFullName()
    {
      const order = this.orderData?.Order?.Order
      if (!order) return

      const userInfo = this.orderData?.Order?.User
      const fullname = userInfo.IsClinic ? 
                userInfo.ClinicName + ' '+ userInfo.ClinicBranch :
                userInfo.FirstName + ' ' + userInfo.LastName 

      this.clientFullName = fullname;//"TestFromStoreFullName"
    },

    initOrderOptions() {
        const order = this.orderData?.Order?.Order
        if (!order) return
        const options = this.orderData.Order.OrderProstheticSolutionIDs;
        this.selectedProOptions = (options ?? []).map(
            (row) => row.solution_id
        )
    },

    updateProsOptions() 
    {
        //CALL THIS BEFORE SAVING THE CURRENT OR NEW ORDER
        const order = this.orderData.value?.Order
        if (!order) return // order hasn't loaded yet
        const orderID = -1 
        order.OrderProstheticSolutionIDs = selectedProOptions.value.map((option) => ({
            id: -1,
            solution_id: option,
            order_id: orderID,
        }))
    }    


  }
})
