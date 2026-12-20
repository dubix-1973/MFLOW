<script setup>
    const emit = defineEmits(['itemUpdated'])
    import { storeToRefs } from 'pinia'

    import { computed, onMounted ,ref ,watch } from 'vue'
    import { useCountriesStore } from '@/stores/countries'
    import { useAuthStore } from '@/stores/auth'
    import { useOptionsStore } from '@/stores/options'

    import UxButton from '@/components/UxButton.vue'
    import UxSwitch from '@/components/UxSwitch.vue'
    import UxDropdown from '@/components/UxDropdown.vue'
    import UxAutocomplete from '@/components/UxAutocomplete.vue'

    import { TriangleAlert ,PackageSearch, DollarSign, Clock, Truck, FileSpreadsheet, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'
    import Mcenters from '../Mcenters.vue'

    const optionsStore = useOptionsStore()
    const { storeCountries,storeMcenters,storeDistributers} = storeToRefs(optionsStore)

    const store = useCountriesStore()
    const auth = useAuthStore()
    const saving = ref(false)
    const itemLoadedData = ref(null)

    onMounted(() => optionsStore.loadOptions()) // fires the request only if not already cached

    const props = defineProps({
        itemId: { type: [String, Number, null], default: null }
    })

    watch(
        () => props.itemId,
        (newVal, oldVal) => {if (newVal) loadItemData(newVal)},
        { immediate: true } // also runs once on mount, in case the prop already has a value
    )
    async function saveData()
    {
        if(saving.value)
            return
        saving.value=true;
        try {
            await store.updateCountry(itemLoadedData.value);
        } finally 
        {
            emit('itemUpdated')
            saving.value = false
            reloadData();
        }        
    }
    function reloadData()
    {
        loadItemData(props.itemId);
    }
    async function loadItemData(id) 
    {
        itemLoadedData.value = [];
        itemLoadedData.value = await store.loadItemById(id);
    }
    const itemData = computed(() => 
    {
        return itemLoadedData.value;
    })      
</script>

<template>
    <div class="order-tab-content">
        <div class="grid-container">

            <!-- <div>
                itemLoadedData = {{ itemLoadedData }}
            </div> -->

            <UxAutocomplete
                readonly
                label="Country"
                v-model="itemLoadedData.Country1"
                mode="text"
                placeholder="Country name..."
                variant="filled" size="md">   
            </UxAutocomplete>                 

            <UxAutocomplete
                label="MCENTER"
                v-model="itemLoadedData.mcenter_id"
                :options="storeMcenters"
                label-key="McenterName"
                value-key="id"
                variant="filled"
                size="md"
                rounded="full"
                placeholder="Select MCeenter">
            </UxAutocomplete>                  
            
            <UxAutocomplete
                label="Distributer"
                v-model="itemLoadedData.distributer_id"
                :options="storeDistributers"
                label-key="FirstName"
                value-key="userID"
                variant="filled"
                size="md"
                rounded="full"
                placeholder="Select State">
            </UxAutocomplete>                 

            <div style="padding-top: 10px;">
                <UxSwitch v-model="itemLoadedData.isActive" dataType="number"  theme="navy">
                    Active
                </UxSwitch>                               
            </div>
            <!-- {{ itemLoadedData }} -->
        </div>
    </div>
    <div class="datatable-footer-controls">
        <UxButton @click="saveData()" theme="navy">
            {{ saving ? 'Updating...' : 'Save' }}
        </UxButton>
    </div>  
</template>

<style scoped>
    .grid-container {
        display: grid;
        grid-template-columns:  1fr;
        height: auto;
        gap: 10px;
    }
    .fixed-column, 
    .flex-column {
        padding: 2px;
        align-items: center;
        display: inline-flex
    }

</style>