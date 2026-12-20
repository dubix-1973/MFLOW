<script setup>

    import { computed, onMounted ,ref ,watch } from 'vue'
    import { useOrdersStore } from '@/stores/orders'
    import { useAuthStore } from '@/stores/auth'
    import DataTable from '@/components/DataTable.vue'
    import Teethchart from '@/components/Teethchart.vue'

    //import UxButton       from '@/components/UxButton.vue'
    //import UxDropdown     from '@/components/UxDropdown.vue'
    //import UxAutocomplete from '@/components/UxAutocomplete.vue'

    import { TriangleAlert ,PackageSearch, DollarSign, Clock, Truck, FileSpreadsheet, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

    const store = useOrdersStore()
    const auth = useAuthStore()
    const orderLoadedData = ref(null)

    const props = defineProps({
        itemId: { type: [String, Number, null], default: null }
    })

    watch(
        () => props.itemId,
        (newVal, oldVal) => {if (newVal) loadItemData(newVal)},
        { immediate: true } // also runs once on mount, in case the prop already has a value
    )

    async function loadItemData(id) 
    {
        orderLoadedData.value = [];
        orderLoadedData.value = await store.loadOrderData(id,"xMflowOrder");
    }
    const orderMainData = computed(() => 
    {
        return orderLoadedData.value;
    })  
    const orderData = computed(() => 
    {
        return orderLoadedData.value?.Order?.Order ?? {}
    })      
    const implantLocations = computed(() => 
    {
        return orderLoadedData.value?.Order?.ImplantLocations ?? {}
    })       


    const columns = [
    { key: 'ThoothID', label: 'ADA'  ,maxWidth:'50px'},
    { key: 'ToothImplantType',  label: 'Implant' ,maxWidth: '86px' },
    { key: 'ToothDiameterType',  label: 'D.' ,maxWidth: '40px' },    
    { key: 'ToothLengthType',  label: 'L.' ,maxWidth: '50px' }
    ]    
    //{ key: 'TreatTypeID',    label: 'Treatment' }



    const orderOptions = computed(() => 
    {
        return orderLoadedData.value?.Options ?? {}
    })      
    function getImplantName(ToothImplantType)
    {
        const match = orderOptions.value?.ImplantTypes?.find(x => x.id == ToothImplantType)
        return match?.name ?? ''
    }    
    function getImplantLogo(implantID)
    {
        switch(implantID)
        {
            case 1:
                //seven
                return "https://www.mis-implants.com/img/product-logos/seven-dark.svg";
                break;
            case 2:
                //c1
                return "https://www.mis-implants.com/img/product-logos/c1-dark.svg";
                break;
            case 3:
                //v3
                return "https://www.mis-implants.com/img/product-logos/V3-dark.svg";
                break;
            case 11:
                //lynx
                return "https://www.mis-implants.com/img/product-logos/mis-lynx-gray.svg";
                break;

        }
        //src="https://www.mis-implants.com/img/product-logos/seven-dark.svg"
    }


    function getTreatmentName(TreatTypeID)
    {
        return "Treatment id:"+TreatTypeID;
    }
    function getDiamTypeName(id)
    {
        const match = orderOptions.value?.DiametersTypes?.find(x => x.id == id)
        var text = "";
        if(match?.name){
            text =  "Ø" + match?.name ?? ''
        }
        return text;
    }
    function getLengthTypeName(id)
    {
        const match = orderOptions.value?.LengthTypes?.find(x => x.id == id)
        return match?.name ?? ''
    }
    function getToothNumberADA(id)
    {
        const match = orderOptions.value?.ToothTableItems?.find(x => x.ToothID == id)
        return match?.ToothNumberADA ?? ''
    }
    
    
</script>

<template>
    <div class="toothChartContainer" v-if="orderOptions.ImplantTypes?.length>0">
        <div class="tcTable">
            
            <!-- {{ implantLocations }} -->
              <!-- {{ orderOptions.ImplantTypes }} -->
                <div class="orderDetails">
                    <div>Customer name:</div>
                    <div>{{ orderLoadedData.Order.Order.Cust_name }}</div>
                    <div>Order header:</div>
                    <div>{{ orderLoadedData.Order.Order.Order_header }}</div>
                    <div>Order date:</div>
                    <div>{{ orderLoadedData.Order.Order.Order_date }}</div>
                </div>

              
              <!-- Order_header<br/>
              <br/>
              Order_date<br/>
              Actual_implant_date<br/>
                <br/>
                <br/> -->
              <!-- {{ orderLoadedData }} -->


            <DataTable
                :columns="columns"
                :rows="implantLocations"
                :selectable="false"
                row-key="id">

                <template #cell-ThoothID="{ row }">
                    {{ getToothNumberADA(row.ThoothID) }}
                </template>  
                <template #cell-TreatTypeID="{ row }">
                    {{ getTreatmentName(row.TreatTypeID) }}
                </template>  
                <template #cell-ToothImplantType="{ row }">
                    <!-- {{ getImplantName(row.ToothImplantType) }} -->
                    <!-- {{ getImplantLogo(row.ToothImplantType) }} -->
                      <!-- {{ row.ToothImplantType }} -->
                    <img v-if="row.TreatTypeID!=1" 
                        :src="getImplantLogo(row.ToothImplantType)" 
                        :title="getImplantName(row.ToothImplantType)" style="max-height: 22px;height:auto"/>
                    <span v-if="row.TreatTypeID==1">
                        Extraction site
                    </span>
                </template>                  
                <template #cell-ToothDiameterType="{ row }">
                    {{ getDiamTypeName(row.ToothDiameterType) }}
                </template>  
                <template #cell-ToothLengthType="{ row }">
                    {{ getLengthTypeName(row.ToothLengthType) }}
                </template>  
            </DataTable> 
        </div>
        
        <div class="tcChart">
            <!-- {{ implantLocations }} -->
            <Teethchart :implantLocations="implantLocations" displayMode="true"></Teethchart>
        </div>
    </div>  
</template>


<style scoped>

    .toothChartContainer
    {
        display: flex;
        gap: 20px;
        flex-direction: row;
    }
    .tcTable
    {
        flex: 3;
    }
    .tcChart
    {
        flex:6;
        background-color: var(--blueMain);
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        align-content: center;
        color: #fff;
        font-size: 10px;
        padding: 25px;
        border-radius: 8px;
    }

    .orderDetails
    {
        display: grid;
        grid-template-columns: 1fr 1fr;
        padding-bottom: 20px;
    }
    .orderDetails > div:nth-child(odd)
    {
        font-weight: bold;
    }

    @media (max-width:1000px) {        
        
    }


</style>