<script setup>
import { computed, onMounted ,ref ,watch } from 'vue'
import { useOrdersStore } from '@/stores/orders'
import { useAuthStore } from '@/stores/auth'
import {Check} from 'lucide-vue-next'

import UxList from '../../components/UxList.vue'
import UxButton from '../../components/UxButton.vue'
import Orders from '../Orders.vue'

const saving = ref(false)
const store = useOrdersStore()
const auth = useAuthStore()
const props = defineProps({
  itemId: { type: [String, Number, null], default: null }
})
const plannersList = ref(null)
const orderLoadedData = ref(null)

watch(
  () => props.itemId,
  (newVal, oldVal) => {
    if (newVal) loadItemData(newVal)
  },
  { immediate: true } // also runs once on mount, in case the prop already has a value
)

var selectedItemIndex =  ref(-1);
var selectedPlannerID =  ref(-1);

async function loadItemData(id)
{
    plannersList.value = [];
    plannersList.value = await store.loadOrderPlanners(id);
    orderLoadedData.value = [];
    orderLoadedData.value = await store.loadOrderData(id,"xMflowOrder");
}

const newPlanner = ref({
    id:-1,
    mcenter_id:-1,
    planner_name:'',
    planner_email:''
})
const orderData = computed(() => 
{
    return orderLoadedData.value?.Order?.Order ?? {}
    //orderData.McenterPlannerId
})     

const isSaveDisabled = computed(() => 
{
    return false;
})

function resetNewPlanner()
{
    newPlanner.value.id = -1;
    newPlanner.value.mcenter_id = -1;
    newPlanner.value.planner_name = '';
    newPlanner.value.planner_email = '';

}
async function addPlanner() 
{
    if (!newPlanner.value.planner_name?.trim() || 
        !newPlanner.value.planner_email?.trim()) 
    {
        alert("Fill new planner name and email");
        return false;
    }
    try
    {
        saving.value = true
        await store.addNewPlanner(props.itemId,{ ...newPlanner.value })
        await loadItemData(props.itemId)
        resetNewPlanner();
    }finally{
        saving.value = false;
    }
}

async function saveSelection() {
    if(saving.value)
        return
    if(orderData?.value?.McenterPlannerId >-1)
    {
        try
        {
            saving.value = true;    
            store.updateOrderPlannerId(orderData.value.WO_ID,orderData.value.McenterPlannerId)
        }finally{
            saving.value = false;
        }
    }else{
        alert("Select planner");
    }
}
</script>

<template>
    <div class="order-tab-content">        

        <!-- orderData.McenterPlannerId==={{ orderData.McenterPlannerId }} -->

        <div v-if="plannersList && plannersList.length>0">
            <div style="padding-top: 10px;">
                <!-- todo: create component UxList -->
                <UxList
                    v-model="orderData.McenterPlannerId"
                    listTitle = "Select planner:"
                    :options="plannersList"
                    label-key="planner_name"
                    value-key="id"                    
                    variant="filled"
                    size="md"
                    bg-color="#e8ecf2"
                    text-color="#202020"
                    border-color="#334155">  
                </UxList>
                <br/>
                <br/>
                <!-- plannersList = {{ plannersList ?? ''}} -->
            </div>
        </div>
        <div class="addTitle">
            Add new planner:
        </div>
        <div class="addBox">
            <!-- newPlanner == {{ newPlanner }} -->
            <input placeholder="Planner name" type="text" v-model="newPlanner.planner_name">
            <input placeholder="Planner email" type="text" v-model="newPlanner.planner_email">
            <UxButton @click="addPlanner()" theme="navy">
                {{ saving ? 'Adding...' : 'Add' }}
            </UxButton>
        </div>
    </div>
    <div class="datatable-footer-controls">
        <UxButton @click="saveSelection()" 
            :disabled = "orderData.McenterPlannerId==null || orderData?.McenterPlannerId < 0"
            theme="navy">
            <!-- <template #icon><RefreshCcw :size="16"  /></template> -->
            {{ saving ? 'Updating...' : 'Save' }}
        </UxButton>
    </div>     
</template>

<style scoped>
.addTitle
{
    padding-top: 15px;
    padding-bottom: 8px;
}
    .addBox
    {
        display: flex;
        gap: 10px;        
    }

    @media (max-width:1000px) {
        .addBox input
        {
            width: 50%;
        }        
        
    }


</style>