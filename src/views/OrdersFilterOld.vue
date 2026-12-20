<script setup>
import { computed } from 'vue'
import { useOrdersStore } from '../stores/orders.js'
import UxDropdown   from '../components/UxDropdown.vue'
import UxAutocomplete   from '../components/UxAutocomplete.vue'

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
  created_days_ago: 0,
  is_posting_failed: null,
}

const store = useOrdersStore()
const mcentersList = computed(  () => store.filtersOptions?.mcenters ?? [])
const countriesList = computed( () => store.filtersOptions?.countries ?? [])
const docList = computed(() => Array.isArray(store.doctorsList) ? store.doctorsList : [])

const hasFilterOptions = computed(() => {
  const options = store.filtersOptions
  if (!options) return false
  if (Array.isArray(options)) return options.length > 0
  if (typeof options === 'object') {
    return Object.values(options).some((value) => {
      if (Array.isArray(value)) return value.length > 0
      return Boolean(value)
    })
  }
  return false
})

function getPayload() {
  if (!store.ordersRequestPayload) {
    store.ordersRequestPayload = { ...DEFAULT_ORDERS_REQUEST_PAYLOAD }
  }
  return store.ordersRequestPayload
}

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
</script>

<template>
<div class="orders-filter filters-ui" v-if="hasFilterOptions">
    <div class="filter-comps">
    <UxAutocomplete
        v-model="getPayload().mcenter_id"
        :options="mcentersList"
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
        v-model="getPayload().country_id"
        :options="countriesList"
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
        v-model="getPayload().order_user_id"
        :options="docList"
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
        v-model="getPayload().search_key"
        mode="text"
        placeholder="Order/Mfost No./Title..."
        variant="filled"
        size="md"
        bg-color="#e8ecf2"
        text-color="#202020"
        border-color="#334155">   
        </UxAutocomplete>   
    
    <UxDropdown
        v-model="getPayload().created_days_ago"
        mode="text"
        :options="[
            { label: 'All  time', value: '0' }, 
            { label: 'Last 30 days', value: '30' },
            { label: 'Last 60 days', value: '60' },
            { label: 'Last 90 days', value: '90' }
            ]"
        variant="underline"
        size="md"
        bg-color="#e8ecf2"
        text-color="#202020"
        border-color="#334155"        
        >      
    </UxDropdown>
</div>


<table>
    <tbody>
        <tr>
            <td>MCENTER</td>
            <td>Country</td>
            <td>Search</td>
            <td>Doctor/Clinic</td>
            <td>Created In</td>
            <!-- <td>Sort By</td> -->
        </tr>
        <tr>
            <td>
                <select
                    :value="getPayload().mcenter_id"
                    @change="updatePayload('mcenter_id', Number($event.target.value),true)">
                    <option value="-1">All</option>
                    <option v-for="item in mcentersList" :key="'mc_'+item.id" 
                        :value="item.id">{{item.McenterName}}</option>
                </select>
            </td>
            <td>
                <select
                    :value="getPayload().country_id"
                    @change="updatePayload('country_id', Number($event.target.value),true)"
                >
                    <option value="-1">All</option>
                    <option v-for="item in countriesList" :key="'cn_'+item.CountryID" 
                        :value="item.CountryID">{{item.Nicename}}</option>
                </select>
            </td>
            <td>
                <input
                    placeholder="Order / MSOFT / Title"
                    type="text"
                    :value="getPayload().search_key"
                    @input="updatePayload('search_key', $event.target.value, false)"
                />
            </td>
            <td>
                <input
                    placeholder="Type something..."
                    type="text"
                    :value="getPayload().order_user_id"
                    @input="updatePayload('order_user_id', $event.target.value,false)"
                />
            </td>            
            <td>
                <select
                    style="width: 130px;"
                    :value="getPayload().created_days_ago"
                    @change="updatePayload('created_days_ago', Number($event.target.value,true))"
                >
                    <option value="0">All time</option>
                    <option value="30">Last 30 Days</option>
                    <option value="60">Last 60 Days</option>
                    <option value="90">Last 90 Days</option>
                </select>                
            </td>
            <!-- <td></td> -->
        </tr>
    </tbody>
    
    <!-- <div style="padding:20px;color:#fff;background-color: #202020;">
    </div> -->    
</table>

    <!-- {{ store.ordersRequestPayload }} -->


</div>
</template>

<style scoped>



</style>