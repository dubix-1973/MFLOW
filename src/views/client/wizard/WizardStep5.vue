<script setup>
    import { watch,computed, ref ,onMounted} from 'vue'
    import { storeToRefs } from 'pinia'

    import UxCheck          from '@/components/UxCheck.vue'
    import SectionCard      from '@/components/SectionCard.vue'
    import UxDate           from '@/components/UxDate.vue'
    import UxAutocomplete   from '@/components/UxAutocomplete.vue'
    import UxIdentification   from '@/components/UxIdentification.vue'
    import Teethchart       from '@/components/Teethchart.vue'
    import UxPill           from '@/components/UxPill.vue'

    import { Crown} from 'lucide-vue-next'  
    
    //ORDER DATA
    import { useOrderStore } from '@/stores/order'

    const orderStore = useOrderStore();
    const orderData = computed(() => orderStore.orderData);
    //const orderUserData = computed(() => orderStore.ordeData);
    // const orderOrderData = computed(() => orderStore.ordeData.Order);

    const devDate = ref(null)
    const patientID = ref('')
    const doctorName = ref('Some doctor name')

    const agree1 = ref(false)
    const agree2 = ref(false)


    //////////////////////////////////////////////////////////////////////////
    // VALIDATION
    //////////////////////////////////////////////////////////////////////////
    const showErrors = computed(() => orderStore.steps[4].showErrors)

    //ERRORS LIST
    const isEmpty = (v) => {
        if (v === null || v === undefined) return true
        if (typeof v === 'string') {
            const s = v.trim()
            // blank or only spaces, or a numeric string like "-1" (an id sent as text)
            return s === '' || (/^-\d+(\.\d+)?$/.test(s) && Number(s) < 0)
        }
        if (typeof v === 'number') return Number.isNaN(v) || v < 0
        return false
    }
    
    const inner = computed(() => orderData.value?.Order?.Order)
    const problems = computed(() => 
    {
        const o = inner.value
        const out = []        
        if (!agree1.value) out.push('Agree to terms and service 1')
        if (!agree2.value) out.push('Agree to terms and service 2')
        return out
    })    

    // report to the store, so the wizard page and the progress bar can read it
    const isValid = computed(() => problems.value.length === 0)    
    const step = computed(() => orderStore.steps[4]) // this step's index
    watch(
        isValid,
        (ok) => {
            step.value.complete = ok
            if (ok) step.value.error = '' // clears the message as soon as everything is fixed
        },
        { immediate: true }
    )
</script>

<!-- orderStore.clientFullName = {{ orderStore.clientFullName }} -->
<!-- {{ getFullName }} -->
<template>
    <div class="stepWarp" v-if="orderData?.Order?.Order!=null">

        <SectionCard>
            <template #icon><Crown :size="13"></Crown></template>
            <template #title>Case Review</template>
            <div class="caseReview">
                <div class="caseCol1">
                    <div>
                        <h3 class="blueTitle">General information</h3>                    
                        Doctor:Dubi Production Tester
                    </div>                    
                    <div>
                        <h3 class="blueTitle">Case information</h3>
                        Order title:Dubi tests 2<br/>
                        Patient Identification:DS10102000<br/>
                        Planned Surgery Date::31/12/2026<br/>
                        3rd Party:Medit Link<br/>
                        Please add an MGUIDE Core file to my order.<br/>
                    </div>
                    <UxCheck
                        v-model="agree1"
                        bg-color="#f5f9fd"
                        mode="Content"
                        checked-bg-color="#f0f9ff"
                        border-color="#bae6fd"
                        :label="'I agree to the terms of service'"
                    />            
                    <UxCheck
                        v-model="agree2"
                        bg-color="#f5f9fd"
                        mode="Content"
                        checked-bg-color="#f0f9ff"
                        border-color="#bae6fd"
                        :label="'An order of this service is not possible without collecting, saving and processing your patients personal data. This is done in accordance with the legislation on data protection (EU-GDPR 2018) and solely for the purpose of planning and manufacturing of'"
                    />            

                </div>

                <div class="caseCol2">
                    <div>
                        <h3 class="blueTitle">Clinical indications</h3>                    
                        Doctor:Dubi Production Tester
                    </div>                    
                    <div>
                        <Teethchart light 
                            :method =           "orderData.Order.Order.IndicationsMethod"
                            :implantLocations=  "orderData.Order.ImplantLocations" 
                            :displayMode=       "true">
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

                </div>
            </div>
            
        </SectionCard>
        

    </div>
</template>   

<style>
    .stepWarp
    {
        width: 100%;
        display: flex;
        flex-direction: row;
        gap: 20px;
    }
    .caseReview
    {
        width: 100%;
        display: flex;
        flex-direction: row;
        gap: 20px;
        padding: 0px 25px;
    }    
    .caseReview .caseCol1
    {
        display: flex;
        flex-direction: column;
        gap: 20px;
        flex: 0.5;
    }
    .caseReview .caseCol2
    {
        display: flex;
        flex-direction: column;
        gap: 20px;
        flex: 1;
    }
    .infoCol
    {
        max-width: 400px;
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
    }       
    .chartLegend
    {
        display: flex;
        flex-direction: row;
        gap: 12px;
    }    
</style>