<script setup>
    import { computed, onMounted ,ref ,watch } from 'vue'
    import { useOrdersStore } from '@/stores/orders'
    import { useAuthStore } from '@/stores/auth'
    import { CopyPlus,TriangleAlert ,PackageSearch, DollarSign, Clock, Truck, FileSpreadsheet, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

    const emit = defineEmits(['reloadListAndShowOrder'])

    const store = useOrdersStore()
    const auth = useAuthStore()

    import DataTable from '@/components/DataTable.vue'
    import UxButton from '../../components/UxButton.vue'

    const duplicatedResult = ref({})
    const duplicating = ref(false)
    const duplicatingStatus = ref("working")//working/success/failed

    const orderHistoryData = ref(null)
    const props = defineProps({
        itemId: { type: [String, Number, null], default: null }
    })

    watch(
        () => props.itemId,
        (newVal, oldVal) => {if (newVal) loadItemData(newVal)},
        { immediate: true } // also runs once on mount, in case the prop already has a value
    )


    function viewDuplicated()
    {
        var duplicatedNewOrderID = duplicatedResult.value.NewOrderId;

        //on server 
            //1 verify that the order belongs to PWS (if not, do not add 0000000000 token to the pws property)

        emit('reloadListAndShowOrder', duplicatedNewOrderID)
    }

    ///DUPLICATE AN ORDER WITH API CALL
    async function duplicateOrder()
    {
        //todo:
        //display a msgbox window requesting the password to continue 
        
        const userConfirmed = confirm("Are you sure you want to proceed duplicating order "+props.itemId+" ?");
        
        //test failed message:
        //duplicating.value = true;
        //duplicatingStatus.value = "failed";
        //return false;

        if (userConfirmed) 
        {
            try
            {
                duplicating.value = true;
                duplicatingStatus.value = "working";

                var resultData = await store.duplicateOrder(props.itemId);//call api controller
                
                console.log("Duplicate result = "+resultData);
                duplicatedResult.value = resultData;
                
                //alert("duplicatedResult = "+duplicatedResult.value.Success)
                //alert("duplicatedResult new id = "+duplicatedResult.value.NewOrderId)

                setTimeout(() => {
                    ////working/success/failed
                    if(duplicatedResult.value.Success===true){
                        duplicatingStatus.value = "success";
                    }else{
                        duplicatingStatus.value = "failed";
                    }
                }, 1200);

            }finally{
                //duplicating.value = false;
            }            
        }        
    }

    function reloadList()
    {
        loadItemData(props.itemId);
    }
    async function loadItemData(id) {
        
        orderHistoryData.value = [];
        orderHistoryData.value = await store.loadOrderData(id,"xMflowOrderUpdates");
    }
    const orderHistoryList = computed(() => 
    {
        return orderHistoryData.value;
    })
    const hasHistory = computed(() => 
    {
    return Array.isArray(orderHistoryData.value) 
        && orderHistoryData.value.length > 0
    })
    const columns = [
        { key: 'UpdateDate',        label: 'Date'       ,maxWidth: '50px' },
        { key: 'UpdateTypeName',    label: 'Type'       ,maxWidth: '70px' , fontWeight:'bold' },
        { key: 'Value',             label: 'Value'      ,maxWidth: '120px' },
        { key: 'UserFullName',      label: 'User'       ,maxWidth: '60px'},
        { key: 'Comments',          label: 'Comments'   ,maxWidth: '60px' }
    ]    

</script>

<template>
    <div class="order-tab-content">

        <div :class="['msg-popup',duplicatingStatus]" v-if="duplicating===true">  
            <div class="msg-content" v-if="duplicatingStatus==='working'" >
                <img src="/assets/motion/duplicate.svg" style="width: 120px;height: auto;" />
                <span>Duplicating your order,<br/>please do not close this window</span>
            </div>
            <div class="msg-content" v-if="duplicatingStatus==='success'" >
                <span>
                    Your order was duplicated successfully<br/>
                    <div style="display: flex;gap:10px;padding-top: 10px;">
                        <UxButton @click="viewDuplicated()">View duplicated ({{duplicatedResult.NewOrderId}})</UxButton>
                        <UxButton @click="duplicating=false" theme="navy">Close</UxButton>
                    </div>
                </span>
            </div>
            <div class="msg-content failed" v-if="duplicatingStatus==='failed'" >
                <span>Failed to duplicate<br/></span>
                <UxButton @click="duplicating=false" theme="navy">Close</UxButton>
            </div>
        </div>

        <!-- {{ orderHistoryList }}  -->
        <div v-if="hasHistory">
            <DataTable
                :columns="columns"
                :rows="orderHistoryList"
                :selectable="false"
                row-key="WO_Update_ID">
            </DataTable>            
        </div>
        
        <div class="datatable-footer-controls">
          <UxButton @click="duplicateOrder()" theme="" v-if="auth.viewMode == 'admin'">
            <template #icon><CopyPlus :size="16" /></template>
            Duplicate Order
          </UxButton>

          <UxButton @click="reloadList()" theme="navy">
            <template #icon><RefreshCcw :size="16"  /></template>
            Reload
          </UxButton>

          <!-- duplicating == {{ duplicating }} -->
        </div>        
    </div>
</template>

<style scoped>
.order-tab-content
{
    position: relative;
    height: 100%;
}
.msg-popup{
    position: absolute;
    top: 0px;
    left: 0px;
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    border-radius: 10px;    
    transition: all ease 0.4s;
}
.msg-popup.working{background-color :rgba(3, 68, 166,0.9);color: #fff;    }
.msg-popup.success{background-color :rgba(255, 255, 255,0.9);color: #202020;    }
.msg-popup.failed{background-color :rgba(255, 255, 255,0.9);color: #202020;    }

.msg-popup > *,
.msg-content > *
{
    margin: auto;
}
.msg-content
{    
    text-align: center;
    display: flex;
    flex-direction: column;    
}
.msg-content span
{    
    position: relative;
    top: -25px;
}
.msg-content.failed
{
    color:var(--uxError);
}
</style>