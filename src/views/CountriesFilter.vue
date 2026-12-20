<script setup>
import { computed,ref } from 'vue'
import { useUsersStore } from '../stores/users'
import { useCountriesStore } from '../stores/countries'


import UxDropdown   from '../components/UxDropdown.vue'
import UxAutocomplete   from '../components/UxAutocomplete.vue'

const store = useCountriesStore()

// const userType = computed({
//   get: () => String(getPayload().user_type_id),
//   set: (val) => { getPayload().user_type_id = val },
// })
// const showClinics = computed({
//   get: () => String(getPayload().is_clinic),
//   set: (val) => { getPayload().is_clinic = val },
// })

// const filterProps = ref({
//   showActive:-1,
//   McenterAttached:-1
// })
// const showActive = computed({
//   get: () => String(store.filterProps.showActive),
//   set: (val) => { store.filterProps.showActive = val },
// })
// const showMcenterAttached = computed({
//   get: () => String(store.filterProps.McenterAttached),
//   set: (val) => { store.filterProps.McenterAttached = val },
// })

//store usage:
// get the whole object
//const filters = store.getFilterProps
// get a single value
//console.log(store.filterProps.showActive)
// set a single value
//store.setFilterProp('showActive', 1)
// reset everything back to defaults
//store.resetFilterProps()


function onFiltersChange()
{
    //filter the list items directly in the store 
    


    //store.resetPager();
    //store.loadUsers();
}
</script>

<template>
<div class="orders-filter filters-ui">
    <!-- {{ store.filterProps }} -->    
    <div class="filter-comps">

        <UxDropdown
            label="Active"
            v-model="store.filterProps.showActive"
            mode="text"
            placeholder = "Select"
            :options="[
                { label: 'All', value: '-1' }, 
                { label: 'Only Active', value: '1' },
                { label: 'None Active', value: '0' }
                ]"
            @change="onFiltersChange()"
            size="md">      
        </UxDropdown>  
        <UxDropdown
            label="MCENTER Attached"
            v-model="store.filterProps.McenterAttached"
            mode="text"
            placeholder = "Select"
            :options="[
                { label: 'All', value: '-1' }, 
                { label: 'Only Attached', value: '1' },
                { label: 'Not Attached', value: '0' }
                ]"
            @change="onFiltersChange()"
            size="md">      
        </UxDropdown>          
    </div>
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
</style>