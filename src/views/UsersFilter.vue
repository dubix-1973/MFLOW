<script setup>
import { computed, onMounted ,ref ,watch } from 'vue'
import { storeToRefs } from 'pinia'

import { useUsersStore } from '../stores/users'
import { useOptionsStore } from '@/stores/options'

import UxDropdown   from '../components/UxDropdown.vue'
import UxAutocomplete   from '../components/UxAutocomplete.vue'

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

const store = useUsersStore()

//LOAD STORE OPTIONS
const optionsStore = useOptionsStore()
const { storeCountries, storeDistributers, storeMcenters, storeStates } = storeToRefs(optionsStore)
onMounted(() => optionsStore.loadOptions()) // fires the request only if not already cached

//const mcentersList = computed(  () => store.filtersOptions?.mcenters ?? [])
//const countriesList = computed( () => store.filtersOptions?.countries ?? [])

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



const docList = computed(() => Array.isArray(store.doctorsList) ? store.doctorsList : [])

function getPayload() {
  if (!store.usersRequestPayload) {
    store.usersRequestPayload = { ...DEFAULT_USERS_REQUEST_PAYLOAD }
  }
  return store.usersRequestPayload
}
const userType = computed({
  get: () => String(getPayload().user_type_id),
  set: (val) => { getPayload().user_type_id = val },
})
const showClinics = computed({
  get: () => String(getPayload().is_clinic),
  set: (val) => { getPayload().is_clinic = val },
})


function updatePayload(key, value ,reload) {
  const payload = getPayload()
  store.usersRequestPayload = {
    ...payload,
    [key]: value,
  }
  if(reload==true){

  }
  const selectedValue = -1;
}

function onFiltersChange()
{
    //store.resetPager();
    store.loadUsers();
}
</script>

<template>
  <!-- <div v-if="mcenters?.length>0">
    name= {{ mcenters[0].McenterContactPerson}}
  </div> -->
  <!-- {{ mcentersList[0].McenterContactPerson}} -->


<!-- <div class="orders-filter filters-ui" v-if="hasFilterOptions"></div> -->
<div class="orders-filter filters-ui" v-if="optionsStore.isLoaded">
    <!-- {{ storeCountries[0] }} -->

    <div class="filter-comps">

        <UxDropdown
            label="User type:"
            v-model="userType"
            mode="text"
            placeholder = "Select type"
            :options="[
                { label: 'Doctors', value: '2' }, 
                { label: 'Distributers', value: '3' },
                { label: 'MCENTER Admins', value: '5' }
                ]"
            @change="onFiltersChange()"
            size="md">      
        </UxDropdown>       
        
        <UxDropdown
            label="Show clinics"
            v-model="showClinics"
            mode="text"
            placeholder = "Select"
            :options="[
                { label: 'All', value: '-1' }, 
                { label: 'Only Clinics', value: '1' },
                { label: 'None Clinics', value: '0' }
                ]"
            @change="onFiltersChange()"
            size="md">      
        </UxDropdown>        

        <!-- :options="mcentersList" -->
        <UxAutocomplete
            label="MCenter"
            v-model="getPayload().mcenter_id"
            :options="storeMcenters"
            @change="onFiltersChange()"
            label-key="McenterName"
            value-key="id"
            variant="filled"
            size="md"
            rounded="full"
            placeholder="Select MCenter">
        </UxAutocomplete>

        
        <!-- :options="countriesList" -->
        <UxAutocomplete
            label="Country"
            v-model="getPayload().country_id"
            :options="storeCountries"
            @change="onFiltersChange()"
            label-key="Nicename"
            value-key="CountryID"
            variant="filled"
            size="md"
            rounded="full"
            placeholder="Select Country">
        </UxAutocomplete>  
        
        
        <UxAutocomplete
            label="Search key"
            v-model="getPayload().key"
            mode="text"
            @enter="onFiltersChange()"
            @clearText = "onFiltersChange()"
            placeholder="Search name/email..."
            variant="filled"
            size="md">   
        </UxAutocomplete>               
    </div>
    <!-- {{ store.ordersRequestPayload }} -->
</div>
</template>

<style scoped>
    .filter-comps > div:nth-child(1)
    {
        width: 140px;
    }
    .filter-comps > div:nth-child(2)
    {
        width: 140px;
    }
    .filter-comps > div:nth-child(3)
    {
        width: 230px;
    }
    .filter-comps > div:nth-child(3)
    {
        width: 230px;
    }    

@media (max-width: 1000px) {
  .filter-comps{
    grid-template-columns:1fr;    
  }
    .filter-comps > *
    {
        width: auto !important;
    }  
}    

   
</style>