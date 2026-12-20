<script setup>
    const emit = defineEmits(['itemUpdated'])
    
    import { computed, onMounted ,ref ,watch } from 'vue'   
    import { storeToRefs } from 'pinia'
    
    import { useOptionsStore } from '@/stores/options'
    import { useMcentersStore } from '@/stores/mcenters'
    import { useAuthStore } from '@/stores/auth'

    import UxButton from '@/components/UxButton.vue'
    import UxSwitch from '@/components/UxSwitch.vue'
    import UxDropdown from '@/components/UxDropdown.vue'
    import UxAutocomplete from '@/components/UxAutocomplete.vue'

    import { TriangleAlert ,PackageSearch, DollarSign, Clock, Truck, FileSpreadsheet, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

    const optionsStore = useOptionsStore()
    const { storeCountries} = storeToRefs(optionsStore)

    const store = useMcentersStore()
    const auth = useAuthStore()
    const saving = ref(false)

    onMounted(() => optionsStore.loadOptions()) // fires the request only if not already cached


    //const countriesList = computed( () => store.filtersOptions?.countries ?? [])



    const itemLoadedData = ref(null)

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
            await store.updateMcenter(itemLoadedData.value);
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
        <!-- countries = {{ countries }} -->
        <!-- {{ itemLoadedData }} -->

        <div class="grid-container">

            <div class="fixed-column">
                Name:
            </div>
            <div class="flex-column">
                <UxAutocomplete
                    v-model="itemLoadedData.McenterName"
                    mode="text"
                    placeholder="Name..."
                    variant="filled" size="md">   
                </UxAutocomplete>                  
            </div>

            <div class="fixed-column">
                Country:
            </div>
            <div class="flex-column">

                <!-- <UxAutocomplete
                    v-model="itemLoadedData.McenterCountry"
                    mode="text"
                    placeholder="Country..."
                    variant="filled" size="md">   
                </UxAutocomplete>           -->
                
                <UxAutocomplete
                    v-model="itemLoadedData.McenterCountry"
                    :options="storeCountries"
                    label-key="Nicename"
                    value-key="Nicename"
                    variant="filled"
                    size="md"
                    rounded="full"
                    placeholder="Country...">
                </UxAutocomplete>                

            </div>            

            <div class="fixed-column">
                Address:
            </div>
            <div class="flex-column">
                <UxAutocomplete
                    v-model="itemLoadedData.McenterAddress"
                    mode="text"
                    placeholder="Address..."
                    variant="filled" size="md">   
                </UxAutocomplete>                  
            </div>  
            
            <div class="fixed-column">
                Email:
            </div>
            <div class="flex-column">
                <UxAutocomplete
                    v-model="itemLoadedData.McenterMail"
                    mode="text"
                    placeholder="Email..."
                    variant="filled" size="md">   
                </UxAutocomplete>                  
            </div>  

            <div class="fixed-column">
                Phone:
            </div>            
            <div class="flex-column">
                <UxAutocomplete
                    v-model="itemLoadedData.McenterPhone"
                    mode="text"
                    placeholder="Phone..."
                    variant="filled" size="md">   
                </UxAutocomplete>                  
            </div>  
            
            <div class="fixed-column">
                Contact Person:
            </div>            
            <div class="flex-column">
                <UxAutocomplete
                    v-model="itemLoadedData.McenterContactPerson"
                    mode="text"
                    placeholder="Contact person..."
                    variant="filled" size="md">   
                </UxAutocomplete>                  
            </div>               

            <div></div>
            <div></div>


            <div></div>
            <div>
                <UxSwitch v-model="itemLoadedData.HasPWSIntegration" theme="navy">
                    PWS Integration
                </UxSwitch>               
            </div>
            <div></div>
            <div>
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
        grid-template-columns: 200px 1fr;
        height: auto;
        gap: 10px;
    }
    .fixed-column, 
    .flex-column {
        padding: 2px;
        align-items: center;
        display: inline-flex
    }

    @media (max-width:1000px) {
    .grid-container
    {
        grid-template-columns: 1fr;
    }        
        
    }    

</style>