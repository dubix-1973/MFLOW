<script setup>
    const emit = defineEmits(['status_changed'])

    import { computed, onMounted ,ref ,watch } from 'vue'
    import { useOrdersStore } from '@/stores/orders'
    import { useAuthStore } from '@/stores/auth'
    import UxButton from '@/components/UxButton.vue'
    import UxDropdown from '@/components/UxDropdown.vue'
    import UxAutocomplete from '@/components/UxAutocomplete.vue'
    import { TriangleAlert ,PackageSearch, DollarSign, Clock, Truck, FileSpreadsheet, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

    const store = useOrdersStore()
    const auth = useAuthStore()
    const saving = ref(false)
    var oldStatusID = -1;


    const orderLoadedData = ref(null)
    const props = defineProps({
        itemId: { type: [String, Number, null], default: null }
    })


    watch(
        () => props.itemId,
        (newVal, oldVal) => {if (newVal) loadItemData(newVal)},
        { immediate: true } // also runs once on mount, in case the prop already has a value
    )
    async function saveOrder()
    {
        if(saving.value)
            return
        saving.value=true;
        var isStatusChanged = orderData.value.StatusID != oldStatusID ? true : false;

        try {
            await store.updateOrder(orderLoadedData.value.Order.Order);
        } finally 
        {
            saving.value = false
            reloadList();
            if(isStatusChanged)
            {
                emit('status_changed')////reload the main list if status has changed
            }
        }        
    }
    function reloadList()
    {
        loadItemData(props.itemId);
    }
    async function loadItemData(id) 
    {
        orderLoadedData.value = [];
        orderLoadedData.value = await store.loadOrderData(id,"xMflowOrder");
        oldStatusID = orderData.value.StatusID;
    }
    const orderMainData = computed(() => 
    {
        return orderLoadedData.value;
    })  
    const orderData = computed(() => 
    {
        return orderLoadedData.value?.Order?.Order ?? {}
    })      
    
</script>

<template>
    <div class="order-tab-content">
        <div class="grid-container">
            <div class="fixed-column"><b>Current status:</b></div>
            <div class="flex-column"><b>
                   {{store.OrderStatusOptions?.find(x=> x.id == oldStatusID)?.name ?? ''}} 
                   ({{ oldStatusID ?? -1}})
                </b>
            </div>
            <div class="fixed-column">
                Select new status: 
            </div>
            <div class="flex-column">
                <!-- {{ store.OrderStatusOptions }} -->   
                <UxDropdown
                    v-model="orderData.StatusID"
                    :options="store.OrderStatusOptions"
                    label-key="name"
                    value-key="id"
                    variant="underline"
                    size="md"
                    placeholder="Select Status"
                    bg-color="#e8ecf2"
                    text-color="#202020"
                    border-color="#334155">
                </UxDropdown>   
            </div>
            <div class="fixed-column">
                Update MSOFT NO.:
            </div>
            <div class="flex-column">
                <UxAutocomplete
                    v-model="orderData.MSOFT_CASE_NO"
                    mode="text"
                    placeholder="MSOFT case no..."
                    variant="filled"
                    size="md"
                    bg-color="#e8ecf2"
                    text-color="#202020"
                    border-color="#334155">   
                </UxAutocomplete>  
            </div>
            <div class="fixed-column">
                MCENTER internal notes:
            </div>
            <div class="flex-column">
                <textarea v-model="orderData.McenterComments" 
                    maxlength="4000" type="text" 
                    style="width: 100%; height: 150px;"></textarea>
            </div>
            <div class="fixed-column">
                MCENTER instructions:
            </div>
            <div class="flex-column">
                <textarea v-model="orderData.McenterInstructions" 
                    maxlength="4000" type="text" style="width: 100%; height: 150px;"></textarea>
            </div>
        </div>
    </div>
    <div class="datatable-footer-controls">
        <UxButton @click="saveOrder()" theme="navy">
            <!-- <template #icon><RefreshCcw :size="16"  /></template> -->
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
    }

@media (max-width:1000px) {
    
.grid-container{
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
}    
}


</style>