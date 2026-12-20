<script setup>
    import { computed, ref ,onMounted} from 'vue'
    import { storeToRefs } from 'pinia'

    //components
    import UxPill           from '@/components/UxPill.vue'
    import UxCheck          from '@/components/UxCheck.vue'
    import SectionCard      from '@/components/SectionCard.vue'

    //icons
    import { Crown,CircleDot,Minus,Check,X} from 'lucide-vue-next'    

    //ORDER DATA
    import { useOrdersStore } from '@/stores/orders'
    import { useOrderStore } from '@/stores/order'    
    const ordersStore = useOrdersStore();
    const orderStore = useOrderStore();
    const orderData = computed(() => orderStore.orderData);
    const order = computed(() => orderData.value?.Order?.Order)

    // PRO = id 0, FULL SERVICE = id 1 (matches proOptions)
    const selectedPlanID = computed({
        get() {
            //alert("order.value?.IsProOrder="+order.value?.IsProOrder)
            const v = order.value?.IsProOrder
            if (v === null || v === undefined) return null // not chosen yet
            return v ? 0 : 1
        },
        set(id) {
            if (!order.value) return
            order.value.IsProOrder = Number(id) === 0
        },
    })

    // the (currently hidden) large table can share the same source
    const isProSelected = computed({
        get: () => selectedPlanID.value === 0,
        set: (isPro) => { selectedPlanID.value = isPro ? 0 : 1 },
    })    

    const proTableItems = ref([
        {feat:'Implant positioning by MCENTER',     pro:false,service:true,includedIn:[1]},
        {feat:'Surgical plan review',               pro:false,service:true,includedIn:[1]},
        {feat:'Template design by MCENTER',         pro:true,service:true,includedIn:[0,1]},
        {feat:'Template manufacturing by MCENTER',  pro:true,service:true,includedIn:[0,1]}
    ])   

    const proOptions = ref([
        {id:0,name:'PRO'},
        {id:1,name:'FULL SERVICE'}
    ])   

    //const isProSelected = ref(true)
    //const selectedPlanID = ref()
    const showLargeTable = ref(false)

    const emit = defineEmits(['update:modelValue', 'change'])
    function setPlanChange(mode)
    {
        emit('update:modelValue', mode)
        //alert("mode="+mode);
    }
</script>

<template>
    <div class="card2cols">
        <!-- @update:modelValue="v => setPlanChange(v)" -->
        <UxCheck
            v-for="p in proOptions"
            bg-color="#f5f9fd"
            mode="Content"
            v-model="selectedPlanID"
            checked-bg-color="#f0f9ff"
            border-color="#bae6fd"
            type= "radio"
            :key="p.name"
            :value="p.id"
            :label="p.name">
            <template #subtitle>
                <ul class="plansFeaturesList">
                    <li v-for="item in proTableItems" :class="[item.includedIn.includes( p.id) ? 'included':'']">
                        <!-- {{inc =  item.includedIn.includes( p.id) }} includedIn = {{ item.includedIn }} - {{ p.id }} -->
                         <Check v-if="item.includedIn.includes( p.id)" :size="12"></Check>
                         <X v-else :size="12"></X>
                        <span>{{ item.feat }}</span>
                    </li>
                </ul>
            </template>
        </UxCheck>
    </div>

    <div class="proTable" v-if="showLargeTable">
        <div class="col col1" style="gap:0px">
            <div></div>
            <div v-for="value in proTableItems" :key="value.feat">
                {{ value.feat }}
            </div>
        </div>
        <div :class="['col','col2',isProSelected ? 'selected':'']" style="gap:0px">
            <div><span>PRO</span></div>
            <div v-for="value in proTableItems" :key="value.feat">
                <Minus class="tableMark" v-if="!value.pro"></Minus>
                <Check class="tableMark" v-if="value.pro"></Check>
                <!-- <span>{{ value.pro }}</span> -->
            </div>
            <div>
                <div class="tblBtn" @click="isProSelected=true">
                    <Check v-if="isProSelected" class="btnIcon" color="var(--blueMain)"></Check>
                    <div>{{isProSelected ? 'Selected':'Select'}}</div>
                </div>
            </div>
        </div>
        <div :class="['col','col3',!isProSelected ? 'selected':'']" style="gap:0px">
            <div><span>Full service</span></div>
            <div v-for="value in proTableItems" :key="value.feat">
                <Minus class="tableMark" v-if="value.service==false"></Minus>
                <Check  class="tableMark" v-if="value.service==true"></Check>
                <!-- <span>{{ value.service }}</span> -->
            </div>
            <div>
                <div class="tblBtn" @click="isProSelected=false">
                    <Check v-if="!isProSelected" class="btnIcon" color="var(--blueMain)"></Check>
                    <div>{{!isProSelected ? 'Selected':'Select'}}</div>
                </div>
            </div>
        </div>
    </div>
</template>   

<style scoped>
    .proTable
    {
        display: flex;
        flex-direction: row;
        width: 100%;

    }
    .proTable > .col
    {
        display: flex;
        flex-direction: column;        
    }
    .proTable > .col .col2,
    .proTable > .col .col3
    {
        gap: 0px;
    }    
    .proTable > .col:nth-child(1)
    {
        flex:3;
    }
    .proTable > .col:nth-child(2),
    .proTable > .col:nth-child(3)
    {
        flex:1;
    }

    .proTable > .col:nth-child(2) > *,
    .proTable > .col:nth-child(3) > *
    {
        display: inline-block;
        text-align: center;
        align-items: center;
        align-content: center;
        width: 100%;
    }


    .proTable > .col > div
    {
        height: 60px;
        /* padding: 18px; */
        border-bottom: solid 1px #e2e8f0;
        display: flex;
        align-items: center;
        align-content: center;
        width: 100%;
    }  

    .proTable > .col.selected > div .tableMark
    {
        color: #fff;
    }        
    .proTable > .col > div .tableMark
    {
        margin: auto;
        color: var(--blueMain);
    }      
    
    .proTable > .col.selected > div
    {
        color: #fff;
        background-color: var(--blueMain);
        border-bottom: solid 1px #e2e8f0;        
    
    }      

    
    .proTable > .col div span
    {
        font-weight: 600;
        font-size: 16px;
    }    
    .proTable > .col.selected div span
    {
        color: #fff;
    }
    .tblBtn
    {
        cursor: pointer;
        border: solid 1px var(--blueMain);
        border-radius: 6px;
        background-color: #fff;
        color: var(--blueMain);
        padding: 6px 20px;
        display: inline-flex;
        flex-direction: row;
        align-items: center;
        align-content: center;
        gap: 5px;
    }

    .card2cols
    {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
    }       

    .plansFeaturesList
    {
        padding: 0px;list-style: none;
    }
    .plansFeaturesList li
    {
        padding: 0px 0px;
    }
    .plansFeaturesList li span
    {
        padding-left: 6px;
        opacity: 0.4;
    }
    .plansFeaturesList li.included span
    {
        opacity: 1;
        
    }    
</style>