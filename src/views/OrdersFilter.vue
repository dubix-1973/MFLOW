<script setup>

import { computed, onMounted ,ref ,watch } from 'vue'
import { storeToRefs } from 'pinia'

import { useOrdersStore } from '../stores/orders'
import { useOptionsStore } from '@/stores/options'

import UxDropdown   from '../components/UxDropdown.vue'
import UxAutocomplete   from '../components/UxAutocomplete.vue'

//LOAD STORE OPTIONS
const optionsStore = useOptionsStore()
const { storeCountries, storeDistributers, storeMcenters, storeStates } = storeToRefs(optionsStore)
onMounted(() => optionsStore.loadOptions()) // fires the request only if not already cached

const props = defineProps({
  viewMode: { type: String, default: 'admin' } //admin/client
})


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
}

const store = useOrdersStore()
const docList = computed(() => Array.isArray(store.doctorsList) ? store.doctorsList : [])

// const mcentersList = computed(  () => store.filtersOptions?.mcenters ?? [])
// const countriesList = computed( () => store.filtersOptions?.countries ?? [])
// const hasFilterOptions = computed(() => {
//   const options = store.filtersOptions
//   if (!options) return false
//   if (Array.isArray(options)) return options.length > 0
//   if (typeof options === 'object') {
//     return Object.values(options).some((value) => {
//       if (Array.isArray(value)) return value.length > 0
//       return Boolean(value)
//     })
//   }
//   return false
// })

function getPayload() {
  if (!store.ordersRequestPayload) {
    store.ordersRequestPayload = { ...DEFAULT_ORDERS_REQUEST_PAYLOAD }
  }
  return store.ordersRequestPayload
}
const createdDaysAgo = computed({
  get: () => getPayload().created_days_ago,
  set: (val) => { getPayload().created_days_ago = val },
})



function updatePayload(key, value ,reload) {
  const payload = getPayload()
  store.ordersRequestPayload = {
    ...payload,
    [key]: value,
  }
  if(reload==true){

  }
  const selectedValue = -1;
}

function onFiltersChange()
{
    store.resetPager();
    store.loadOrders();
}
</script>

<template>
  <!-- {{ storeMcenters }} -->
<div class="orders-filter filters-ui" v-if="optionsStore.isLoaded">
    <div class="filter-comps">
        <!-- viewMode===={{ viewMode }}<br/> -->
        <UxAutocomplete       
            v-if="viewMode=='admin'"     
            label="MCenter"
            v-model="getPayload().mcenter_id"
            :options="storeMcenters"
            @change="onFiltersChange()"
            label-key="McenterName"
            value-key="id"
            variant="filled"
            size="md"
            rounded="full"
            bg-color="#e8ecf2"
            text-color="#202020"
            border-color="#202020"
            placeholder="Select MCenter">
        </UxAutocomplete>
        <UxAutocomplete
          v-if="viewMode=='admin'"     
            label="Country"
            v-model="getPayload().country_id"
            :options="storeCountries"
            @change="onFiltersChange()"
            label-key="Nicename"
            value-key="CountryID"
            variant="filled"
            size="md"
            rounded="full"
            bg-color="#e8ecf2"
            text-color="#202020"
            border-color="#334155"
            placeholder="Select Country">
        </UxAutocomplete>    
        <UxAutocomplete
            v-if="viewMode=='admin'"     
            label="Doctor/Clinic"
            v-model="getPayload().order_user_id"
            :options="docList"
            @change="onFiltersChange()"
            label-key="Name"
            value-key="ID"
            variant="filled"
            size="md"
            rounded="full"
            bg-color="#e8ecf2"
            text-color="#202020"
            border-color="#334155"
            placeholder="Select Doctor/Clinic">
        </UxAutocomplete>  
        <UxAutocomplete
            label="Search key"
            v-model="getPayload().search_key"
            mode="text"
            @enter="onFiltersChange()"
            @clearText = "onFiltersChange()"
            placeholder="Order/Mfost No./Title..."
            variant="filled"
            size="md"
            bg-color="#e8ecf2"
            text-color="#202020"
            border-color="#334155">   
        </UxAutocomplete>  
        <UxDropdown
            label="Created"
            v-model="createdDaysAgo"
            mode="text"
            :options="[
                { label: 'All  time', value: '0' }, 
                { label: 'Last 30 days', value: '30' },
                { label: 'Last 60 days', value: '60' },
                { label: 'Last 90 days', value: '90' }
                ]"
            @change="onFiltersChange()"
            variant="underline"
            size="md"
            bg-color="#e8ecf2"
            text-color="#202020"
            border-color="#334155"        
            >      
        </UxDropdown>
    </div>
    <!-- {{ store.ordersRequestPayload }} -->
</div>
</template>

<style scoped>



</style>