<script setup>
    import { computed, ref ,onMounted,watch } from 'vue'
    import { storeToRefs } from 'pinia'
    
    //ORDER DATA
    import { useOrderStore } from '@/stores/order'
    const orderStore = useOrderStore();
    const orderData = computed(() => orderStore.orderData);

    //components
    import UxPill           from '@/components/UxPill.vue'
    import UxAutocomplete   from '@/components/UxAutocomplete.vue'
    import UxCheck          from '@/components/UxCheck.vue'
    import SectionCard      from '@/components/SectionCard.vue'
    import ImplantProps     from '@/views/client/wizard/com/ImplantProps.vue'
    import Teethchart       from '@/components/Teethchart.vue'

    //icons
    import { Crown,CircleDot,X,Circle} from 'lucide-vue-next'    


    //Teeth chart data 
    
    //orderData.value.Order.ImplantLocations

    const implantLocations = ref([])

    function onToothUpdate_old({ id, opt }) 
    {
        const order = orderData.value?.Order
        if (!order) return
        const list = order.ImplantLocations ??= []
        const index = list.findIndex(l => Number(l.ThoothID) === Number(id))
        if (!opt) {
            // removal
            if (index !== -1) list.splice(index, 1)
            return
        }
        if (index !== -1) {
            list[index].TreatTypeID = opt // keep id, orderID and all the detail fields
        } else {
            list.push({
                id: -1,
                orderID: orderData.value.Order.Order?.WO_ID ?? -1,
                ThoothID: id,
                TreatTypeID: opt,
                ToothDiameterType:null,
                ToothImplantType:null,
                ToothLengthType:null,
                ToothPlatformType: null, 
                ToothMaterialType: null, 
                ToothRestorationType: null, 
                ToothShadeType: null, 
                ToothShadeTypesType: null, 
                ToothBridgeCrownType: null, 
                ToothScrewCementType: null, 
                ToothCementedToRestorationType: null, 
                ToothTiBaseMultiUnitType: null, 
                ToothConcave: null, 
                ToothConvex: null, 
                ToothStandart: null, 
                ToothOption2: null, 
                ToothOption3: null, 
                ToothValue: null            
            })
        }
    } 

    /// UPDATE/ADD TOOTH DATA
    function onToothUpdate({ id, opt }) 
    {
        const order = orderData.value?.Order
        if (!order) return

        const list = order.ImplantLocations ??= []
        const index = list.findIndex(l => Number(l.ThoothID) === Number(id))
        if (!opt) {
            // removal
            if (index !== -1) list.splice(index, 1)
            return
        }
        if (index !== -1) {
            list[index].TreatTypeID = opt // keep id, orderID and all the detail fields
            return
        }
        const newRow = {
            id: -1,
            orderID: order.Order?.WO_ID ?? -1,
            ThoothID: id,
            TreatTypeID: opt,
            ToothDiameterType: null,
            ToothImplantType: null,
            ToothLengthType: null,
            ToothPlatformType: null,
            ToothMaterialType: null,
            ToothRestorationType: null,
            ToothShadeType: null,
            ToothShadeTypesType: null,
            ToothBridgeCrownType: null,
            ToothScrewCementType: null,
            ToothCementedToRestorationType: null,
            ToothTiBaseMultiUnitType: null,
            ToothConcave: null,
            ToothConvex: null,
            ToothStandart: null,
            ToothOption2: null,
            ToothOption3: null,
            ToothValue: null,
        }

        // insert before the first row with a larger ThoothID, otherwise append
        const insertAt = list.findIndex(l => Number(l.ThoothID) > Number(id))
        if (insertAt === -1) list.push(newRow)
        else list.splice(insertAt, 0, newRow)
    }

    //TEMP DATA
    const methods = ref([{name:'ADA',id:1},{name:'FDI',id:2}]) 
    const pickedMethod = ref(1)


    const procTypes  = ref([{name:'Flapless',id:1},{name:'Raised Flap',id:2}]) 
    const selectedProcType = ref(1)

    //Template Support Type
    const supportTypes  = ref([{name:'Tooth-supported',id:0},{name:'Mucosa-supported',id:1}]) 
    const selectedSupport = ref(1)    
    //const useFixationPins = ref(0)            


    const prostheticOptions  = ref(
        [
            {name:'Screw retained',id:1},
            {name:'Cemented retained',id:2},
            {name:'Removable dentures',id:3},
            {name:'Multi-Unit abutments',id:4},
            {name:'CONNECT abutments',id:5},
            {name:'Bar',id:6},
            {name:'All on X',id:7},
            {name:'Bone grafting',id:8},
            {name:'Open Sinus lift',id:9},
            {name:'Closed Sinus lift',id:10}
        ]) 

        const implantOptions = [
        {
            value: 'V3',
            label: 'V3',
            diameters: [
            { value: 3.3, label: 'Ø 3.30 mm' },
            { value: 3.9, label: 'Ø 3.90 mm' },
            ],
            lengths: [
            { value: 10,   label: '10 mm' },
            { value: 11.5, label: '11.5 mm' },
            { value: 13,   label: '13 mm' },
            ],
        },
        {
            value: 'SEVEN',
            label: 'SEVEN',
            diameters: [{ value: 3.75, label: 'Ø 3.75 mm' }],
            lengths: [{ value: 10, label: '10 mm' }],
        },
        ]   
        
        const teeth = ref([
            { tooth: 14, implant: { type: 'V3',    diameter: 3.9,  length: 11.5 } },
            { tooth: 15, implant: { type: 'SEVEN', diameter: 3.75, length: 10 } },
            { tooth: 21, implant: { type: null,    diameter: null, length: null } },
        ])      

        
        function implantValue(row) {
            return {
                type: row.ToothImplantType,
                diameter: row.ToothDiameterType,
                length: row.ToothLengthType,
                treatment : row.TreatTypeID
            }
        }

        function setImplant(row, v) {
            row.ToothImplantType = v.type
            row.ToothDiameterType = v.diameter
            row.ToothLengthType = v.length
        }

        function copyToAll({ toothNumber, type, diameter, length }) {
            const list = orderData.value?.Order?.ImplantLocations ?? []
            list.forEach((row) => {
                if (Number(row.ThoothID) !== Number(toothNumber) && Number(row.TreatTypeID) !== 1) {
                    setImplant(row, { type, diameter, length })
                }
            })
        }

        //////////////////////////////////////////////////////////////////////////
        // VALIDATION
        //////////////////////////////////////////////////////////////////////////
        const order = computed(() => orderData.value?.Order)
        const inner = computed(() => orderData.value?.Order?.Order)

        // errors appear only after the user tried to continue (the page sets step.error)
        const showErrors = computed(() => orderStore.steps[1].showErrors)

        // 0 is a valid value (MguideSupportType 0 = Tooth-supported), so never test with !value
        //const isEmpty = (v) => v === null || v === undefined || v === ''
        const isEmpty = (v) => v === null || v === undefined || v === '' || Number(v) < 0

        // treatment ids: 1 = X (extraction), 2 = O (implant), 3 = B (both)
        const needsImplant = (row) => Number(row.TreatTypeID) !== 1

        const toothErrors = computed(() => {
            const out = {}
            for (const row of order.value?.ImplantLocations ?? []) {
                if (!needsImplant(row)) continue
                const missing = []
                if (isEmpty(row.ToothImplantType)) missing.push('implant type')
                if (isEmpty(row.ToothDiameterType)) missing.push('diameter')
                if (isEmpty(row.ToothLengthType)) missing.push('length')
                if (missing.length) out[row.ThoothID] = `select ${missing.join(', ')}`
            }
            return out
        })

        const problems = computed(() => 
        {
            const o = inner.value
            const list = order.value?.ImplantLocations ?? []
            const out = []
            if (!list.length) out.push('Select at least one tooth on the chart')
            else if (!list.some(needsImplant)) out.push('Mark at least one implant site (O or B)')
            if (isEmpty(o?.IndicationsMethod)) out.push('Choose a numbering method (ADA or FDI)')
            if (isEmpty(o?.AdditionalIndicationsTypeID)) out.push('Choose a procedure type')
            if (isEmpty(o?.MguideSupportType)) out.push('Choose a support type')
            //if (!orderStore.selectedProOptions?.length) out.push('Select at least one planned prosthetic option')
            for (const [id, msg] of Object.entries(toothErrors.value)) out.push(`Tooth ${id}: ${msg}`)
            return out
        })

        
        const isValid = computed(() => problems.value.length === 0)
        // report to the store, so the wizard page and the progress bar can read it
        const step = computed(() => orderStore.steps[1]) // this step's index
        watch(
            isValid,
            (ok) => {
                step.value.complete = ok
                if (ok) step.value.error = '' // clears the message as soon as everything is fixed
            },
            { immediate: true }
        )

        

</script>

<template>
    <div v-if="orderData?.Order!=null">
        
        <!-- {{ orderData.Order.ImplantLocations }} -->
        <!-- computed orderDataProsOptions = {{ orderDataProsOptions }}
        <br/>
        <br/>
        <br/>

        ImplantLocations = <br/>
        <div v-if="orderData.Order.Order!=null">
            {{ orderData.Order.Order.ImplantLocations }}
        </div> -->

        <!-- implantLocationsVal = {{ implantLocationsVal }} -->
        <!-- ImplantLocations = {{ ImplantLocations }} -->

        <!-- orderData.Order.OrderProstheticSolutionIDs = 
        <br/>
        {{ orderData.Order.OrderProstheticSolutionIDs }} -->

        <!-- ImplantLocations = {{ orderData.Order.Order.ImplantLocations }}
        <br/>
        Order = {{ orderData.Order.Order }}
        <br/>
        FixationPins = {{ orderData.Order.Order.FixationPins }}
        <br/>
        MguideSupportType = {{ orderData.Order.Order.MguideSupportType }}
        <br/>
        IndicationsMethod = {{ orderData.Order.Order.IndicationsMethod }} -->
        <!-- todo:
        Planned Prosthetic Options:
            2) on change update the data array : 
            //{{ orderData.Order.OrderProstheticSolutionIDs }}
        6) Implant locations data  -->
    </div>

    <ul v-if="showErrors && problems.length" class="errorSummary">
        <li v-for="p in problems" :key="p">{{ p }}</li>
    </ul>

    <div class="stepWarp" v-if="orderData?.Order?.Order!=null">        
        <div class="stepLeft">
            <!-- {{ orderData.Order.ImplantLocations }} -->
            <SectionCard>
                <template #icon><CircleDot :size="13"></CircleDot></template>
                <template #title>Clinical indications</template>
                <template #subtitle>Please indicate the tooth extraction site(s) and the desired implant site(s)</template>
                <!-- <template #action>
                    <UxPill variant="blue"><template #icon><Crown :size="12"></Crown></template>Pro User</UxPill>
                </template> -->
                <!-- main content -->
                 
                
                 <div class="tcChart">
                    <div>
                        <!-- <div class="cardSectionTitle">Choose Method</div> -->
                        <div class="card2cols">
                            <UxCheck v-for="p in methods" :key="p.id" 
                                    v-model="orderData.Order.Order.IndicationsMethod" 
                                    type="radio" 
                                    name="p.name" 
                                    :value="p.id" 
                                    :label="p.name" />
                        </div>
                    </div>  
                    <!-- {{ orderData.Order.ImplantLocations }} -->
                    <Teethchart light 
                        :method =           "orderData.Order.Order.IndicationsMethod"
                        :implantLocations=  "orderData.Order.ImplantLocations" 
                        @tooth-update=      "onToothUpdate"
                        :displayMode=       "false">
                    </Teethchart>
                    <div class="chartLegend">
                        <UxPill variant="blue">
                            <template #icon>X</template> - Tooth Extraction Site</UxPill>
                        <UxPill variant="blue">
                            <template #icon>O</template> - Implant Site</UxPill>
                        <UxPill variant="blue">
                            <template #icon>B</template> - Both</UxPill>
                    </div>           

                 </div>
                <div class="card1col">
                    <div
                        v-for="row in orderData.Order.ImplantLocations"
                        :key="row.ThoothID"
                        class="toothRow"
                        :class="{ 'has-error': showErrors && toothErrors[row.ThoothID] }">
                        <ImplantProps
                            :model-value="implantValue(row)"
                            @update:modelValue="v => setImplant(row, v)"
                            :tooth-number="row.ThoothID"
                            :options="orderData.Options"
                            :method="orderData.Order.Order.IndicationsMethod"
                            @copy="copyToAll" />
                    </div>                    
                    <!-- <ImplantProps
                        v-for="row in orderData.Order.ImplantLocations"
                        :key="row.ThoothID"
                        :model-value="implantValue(row)"
                        @update:modelValue="v => setImplant(row, v)"
                        :tooth-number="row.ThoothID"
                        :options="orderData.Options"
                        :method = "orderData.Order.Order.IndicationsMethod"
                        @copy="copyToAll" /> -->
                </div>      
                <!-- v-model="t.implant" -->
            </SectionCard>
        </div>

        <div class="stepRight">
            <SectionCard>
                <template #icon><CircleDot :size="13"></CircleDot></template>
                <template #title>Implant Locations</template>
                <!-- <template #action>
                    <UxPill variant="blue"><template #icon><Crown :size="12"></Crown></template>Pro User</UxPill>
                </template> -->
                <!-- main content -->     
                <!-- <div class="card1col">
                    <ImplantProps
                        v-for="t in teeth"
                        :key="t.tooth"
                        v-model="t.implant"
                        :tooth-number="t.tooth"
                        :options="implantOptions"
                        @copy="copyToAll"
                        />
                </div> -->
                <div>
                    <div class="cardSectionTitle">Procedure Type</div>
                    <div class="card2cols">
                        <UxCheck
                            v-for="p in procTypes"
                            type= "radio"
                            :key="p.id"
                            v-model="orderData.Order.Order.AdditionalIndicationsTypeID"
                            :value="p.id"
                            :label="p.name"/>
                    </div>
                </div>                     
                <div>
                    <div class="cardSectionTitle">Support Type</div>
                    <div class="card2cols">
                        <UxCheck
                            v-for="p in supportTypes"
                            type= "radio"
                            :key="p.id"
                            v-model="orderData.Order.Order.MguideSupportType"
                            :value="p.id"
                            :label="p.name"/>
                    </div>
                </div>    
                <div>                  
                    <UxCheck v-model="orderData.Order.Order.FixationPins" label="Fixation Pins" />
                    <!-- <UxCheck v-model="useFixationPins" label="Fixation Pins" /> -->
                </div>
            </SectionCard>
            <SectionCard>
                <template #icon><Crown :size="13"></Crown></template>
                <template #title>Planned Prosthetic Options</template>
                <!-- main content -->     
                <div>
                    <div class="cardSectionTitle">Planned Prosthetic Options</div>
                    <div class="card2cols">                        
                        <UxCheck
                            v-for="p in orderData.Options.ProstheticSolutionTypes"
                            :key="p.id"
                            v-model="orderStore.selectedProOptions"
                            :value="p.id"
                            :label="p.name"/>
                            <!-- {{ selectedProOptions }} -->
                    </div>
                    <div style="padding-top:16px;">
                        <UxCheck
                            bg-color="#f5f9fd"
                            mode="Content"
                            checked-bg-color="#f0f9ff"
                            border-color="#bae6fd"
                            v-model="orderData.Order.Order.UseCoreFile"
                            :label="'In case of immediate loading planning: Please add an MGUIDE Core file to my order.'"
                            :subtitle = "' A Core File is an STL file containing the planning information of the dental implants, and abutments with simulated scan posts.  Send this file to your lab for prosthesis design.'"
                        />
                    </div>                        
                </div>                    
            </SectionCard>            
        </div>
    </div>
</template>   

<style scoped>
    .stepWarp
    {
        width: 100%;
        display: flex;
        flex-direction: row;
        gap: 20px;
    }
    .stepWarp .stepLeft
    {
        display: flex;
        flex-direction: column;
        gap: 20px;
        flex: 1;
    }
    .stepWarp .stepRight
    {
        display: flex;
        flex-direction: column;
        gap: 20px;
        flex: 0.7;
    }


    .cardSectionTitle
    {
        padding-bottom: 8px;
        font-size: 11px;
        font-weight: 500;
        color: var(--ui-text);
        opacity: 0.75;
    }
    .card1col
    {
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
    }    
    .card2cols
    {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
    }   
    
    .tcChart
    {
        /* background-color: var(--blueMain); */
        background-color: #f9fafc;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        gap: 20px;
        align-items:start;
        align-content: center;
        /* color: #fff; */
        font-size: 10px;
        padding: 25px;
        border-radius: 8px;
        text-align: left;
    }    
    .chartLegend
    {
        display: flex;
        flex-direction: row;
        gap: 12px;
    }


    .toothRow.has-error :deep(.implant-props) {
        border-color: #d33a3a;
    }    
</style>