<script setup>
import { computed, ref ,onMounted} from 'vue'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useOptionsStore } from '@/stores/options'
import { useOrderStore } from '@/stores/order'

import UxPill   from '@/components/UxPill.vue'
import UxAutocomplete   from '@/components/UxAutocomplete.vue'
import UxCheck   from '@/components/UxCheck.vue'
import UxButton   from '@/components/UxButton.vue'

import SectionCard from '@/components/SectionCard.vue'
import FormField from '@/components/FormField.vue'
import BaseButton from '@/components/BaseButton.vue'
import Orders         from '@/views/Orders.vue'

import WizardProgress      from '@/views/client/com/WizardProgress.vue'
import WizardStep1         from '@/views/client/wizard/WizardStep1.vue'
import WizardStep2         from '@/views/client/wizard/WizardStep2.vue'
import WizardStep3         from '@/views/client/wizard/WizardStep3.vue'
import WizardStep4         from '@/views/client/wizard/WizardStep4.vue'
import WizardStep5         from '@/views/client/wizard/WizardStep5.vue'

import { 
        Check,Crown,BadgeCheck,Contact,MapPin,Toolbox,BellRing,ArrowLeft,ArrowRight,
        Trash2,TriangleAlert, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

const auth = useAuthStore()
const orderStore = useOrderStore();
const userData = computed(() => auth.user.data);
const orderData = computed(() => orderStore.orderData);

//LOAD STORE OPTIONS
const optionsStore = useOptionsStore()
const { storeCountries, storeDistributers, storeMcenters, storeStates } = storeToRefs(optionsStore)

const props = defineProps({
  id: { type: [String, Number], default: null },
})
const isEdit = computed(() => !!props.id)

onMounted(async () => {
  await optionsStore.loadOptions()
  if (isEdit.value) {
    await orderStore.loadOrder(Number(props.id)) // you'll need to add this action
  } else {
    await orderStore.createNewOrder()
  }
  //initProsOptions()
})

// onMounted(async () => {
//   try {
//     await Promise.all([
//       optionsStore.loadOptions()
//     if (isEdit.value) {
//         await orderStore.loadOrder(Number(props.id)) // you'll need to add this action
//     } else {
//         await orderStore.createNewOrder()
//     }

//     ])
//   } catch (e) {
//     // orderStore.orderError is already set, so this can just be a no-op or a toast
//     console.error(e)
//   }
// })


// const name = ref(auth.user.name)
// const email = ref(auth.user.email)
// const saved = ref(false)

const getFullName = computed(() => 
    auth.user.data.IsClinic ?    
    auth.user.data.ClinicName + ' '+ auth.user.data.ClinicBranch :
    auth.user.data.FirstName + ' ' +auth.user.data.LastName 
)

const userCountryName = computed(() =>
  optionsStore.getCountryName(auth.user?.data?.Country, '')
)

const userStateName = computed(() =>
  optionsStore.getStateName(auth.user?.data?.State, '')
)





const getInitials = computed(() =>
  getFullName.value
    .replace(/^dr\.?\s+/i, "")                      // ignore a leading "Dr."
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)                                    // first two words only
    .map(word => Array.from(word)[0].toUpperCase()) // Array.from handles non-Latin letters and emoji safely
    .join("")
)

//TEMP  DATA
const methods = ref([{name:'ADA',id:1},{name:'FDI',id:2}]) 
const pickedMethod = ref(1)

const platforms  = ref([{name:'MIS SEVEN',id:1},{name:'MIS C1',id:2},{name:'MIS V3',id:3},{name:'MIS LYNX',id:11}]) 
const selectedPlatforms = ref([])     

const kits  = ref([
                    {name:'MG-K004 - MGUIDE surgical set conical connection',id:1},
                    {name:'MG-K005 - MGUIDE surgical kit conical connection, narrow',id:2},
                    {name:'MG-KD07 - MGUIDE 16mm drills kit conical connection',id:3},
                    {name:'MG-K001 - MGUIDE surgical set for SEVEN implants',id:4},
                    {name:'MG-K002 - MGUIDE surgical kit for SEVEN implants, narrow',id:5}
                ]) 
const selectedKits = ref([])        

                            // <UxCheck label="MG-K004 - MGUIDE surgical set conical connection" v-model="checkTest1" />
                            // <UxCheck label="MG-K005 - MGUIDE surgical kit conical connection, narrow" v-model="checkTest1" />
                            // <UxCheck label="MG-KD07 - MGUIDE 16mm drills kit conical connection" v-model="checkTest1" />
                            // <UxCheck label="MG-K001 - MGUIDE surgical set for SEVEN implants"/>
                            // <UxCheck label="MG-K002 - MGUIDE surgical kit for SEVEN implants, narrow"/>


const selectedStatusIds = ref([]) // e.g. ['shipped', 'returned']
const checkTest1 = ref(false)


////////////////////////////////////////////////////////////////////////////////////////////
//WIZARD STEPS (KEPT IN orderStore.steps)
////////////////////////////////////////////////////////////////////////////////////////////
function gotoStep(dir) 
{    
    var canMove = true;
    ////alert("orderStore.currentStep completed:= "+orderStore.steps[orderStore.currentStep].complete)
    if(dir==1 && orderStore.steps[orderStore.currentStep].complete == false)
    {
        orderStore.steps[orderStore.currentStep].showErrors = true;
        ///canMove=false;
        //in the step component add a computed to displays the error if step.showErrors = true
    }

    if(canMove){
        orderStore.steps[orderStore.currentStep].complete = true // unlocks the next step
        orderStore.currentStep+=dir
    }
}



</script>

<template>    
    <div class="stack">

        <div class="wizHeader" v-if="orderData?.Order?.Order!=null">
            <h2 class="profile__name" v-if="orderData.Order.Order.WO_ID < 0">
                New MGUIDE Order
            </h2>
            <h2 class="profile__name" v-else>
                MGUIDE Order <span style="color: var(--blueMain);">{{orderData.Order.Order.WO_ID}}</span>
            </h2>
        </div>

        <div class="wizFooter">
            <div class="wfLeft">
                <UxButton @click="gotoStep(-1)" theme="light" v-if="orderStore.currentStep>0">
                    <template #icon><ArrowLeft :size="16"  /></template>
                    Back to {{orderStore.steps[orderStore.currentStep-1].title}}
                </UxButton>  
            </div>
            <div class="wfMiddle">
                <span>Step {{ orderStore.currentStep+1 }} of {{ orderStore.steps.length }}</span>
                <span style="color:var(--blueMain)">{{orderStore.steps[orderStore.currentStep].title}}</span>
            </div>
            <div class="wfRight">
                <UxButton @click="gotoStep(1)" theme="blue" v-if="orderStore.currentStep<4">
                    Continue to {{orderStore.steps[orderStore.currentStep+1].title}}
                    <template #iconR><ArrowRight :size="16"  /></template>
                </UxButton>  
                <UxButton :class="['submit',orderStore.orderDataValid ?'':'disabled']" 
                            @click="submitOrder" 
                            theme="orderStore.orderDataValid ? blue : light" v-if="orderStore.currentStep==4">
                    <template #iconR><Check :size="16"  /></template>Submit order
                </UxButton>  

            </div>
        </div>

        <!-- CLIENT PROFILE PAGE -->
        <!-- userData = {{ userData }} -->
        <!-- auth.user = <br/>{{ auth.user }} -->        
        <div class="wizWrap">
            <div class="wizProgress">

                <!-- orderStore.steps = {{ orderStore.steps }} -->

                <WizardProgress
                    v-model:step-index="orderStore.currentStep"
                    title="Order Progress"
                    subtitle="Complete all required fields to submit case planning"
                    :steps="orderStore.steps">
                    <template #support>
                        <strong>Planning Support</strong>
                        <p>Need technical guidance? Reach our clinical team at
                            <a href="mailto:mflow-support@mis-implants.com">mflow-support@mis-implants.com</a></p>
                    </template>
                    <template #footer>Draft autosaved</template>
                </WizardProgress>              
            </div>
            <div class="wizStep">
                <!-- <Transition name="fade" mode="out-in"> -->
                    <KeepAlive>
                        <WizardStep1 v-if="orderStore.currentStep == 0" />
                        <WizardStep2 v-else-if="orderStore.currentStep == 1" />
                        <WizardStep3 v-else-if="orderStore.currentStep == 2" />
                        <WizardStep4 v-else-if="orderStore.currentStep == 3" />
                        <WizardStep5 v-else-if="orderStore.currentStep == 4" />
                    </KeepAlive>
                <!-- </Transition> -->
            </div>
        </div>
        <!-- wizWrap wizProgress wizStep -->


    </div>
</template>

<style scoped>
    .stack
    {
        padding: 0px 20px;
        display: flex;
        width: 100%;
        max-width: 1600px;
        flex-direction: column;
        margin: auto;
        gap: 20px;
    }
    .wizHeader
    {
        min-height: 30px;
        display: flex;
        align-items: center;
        padding-bottom: 20px;
        border-bottom: solid 1px var(--card-border);
    }

    .profile {
        --avatar-size: 100px;
        display: flex;
        align-items: center;
        gap: 20px;
    }

    /* wizWrap wizProgress wizStep */
    .wizWrap
    {
        width: 100%;
        display: flex;
        flex-direction: row;
        gap: 20px;
    }
    .wizWrap .wizProgress
    {
        display: flex;
        flex-direction: column;
        gap: 20px;
        flex: 0.28;
    }
    .wizWrap .wizStep
    {
        display: flex;
        flex-direction: column;
        flex: 1;
    }
    .wizFooter
    {
        position: fixed;
        bottom: 0px;
        height: 70px;
        background-color: #fff;
        width: 100%;
        z-index: 10000;
        left: 0px;
        display: flex;
        align-items: center;
        border-top: solid 1px #e2e8f0;
        padding: 0px 30px;
    }
    .wfMiddle{
        flex: 1;       /* Automatically fill all remaining space */
        min-width: 0;  /* Prevents long content from breaking the layout */
        display: flex;
        gap: 20px;
        justify-content: center;
    }
    .wizFooter > div
    {
        display: flex;        
    }
    .wfLeft
    {
        flex: 0 0 25%; /* Do not grow, do not shrink, stay at 20% */
        justify-content: flex-start;
    }
    .wfRight
    {
        flex: 0 0 25%; /* Do not grow, do not shrink, stay at 20% */
        justify-content: flex-end;
    }
        /* wizFooter/
        wfLeft
        wfMiddle
        wfRight */




    .mainCols
    {
        width: 100%;
        display: flex;
        flex-direction: row;
        gap: 20px;
    }
    .mainCols .leftInfo
    {
        display: flex;
        flex-direction: column;
        gap: 20px;
        flex: 0.5;
    }
    .mainCols .middleInfo
    {
        display: flex;
        flex-direction: column;
        gap: 20px;
        flex: 1;
    }
    .mainCols .rightInfo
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



    /* Avatar */
    .profile__avatar {
        position: relative;
        flex: none;
        display: grid;
        place-items: center;
        width: var(--avatar-size);
        height: var(--avatar-size);
        border-radius: 100%;
        background: linear-gradient(135deg, #0b86c8, #10a38a);
        color: #fff;
        font-size: 34px;
        font-weight: 800;
        letter-spacing: 0.02em;
    }    
    .profile__avatar img 
    {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: inherit;
    }

    /* Info */
    .profile__info {
        display: flex;
        flex-direction: column;
        gap: 12px;
        min-width: 0;
    }
    .profile__title {
        text-align: left;
        display: flex;
        flex-direction: column;
        gap: 0px;
    }
    .profile__title span{
        font-size: 12px;
        font-weight: 400;
        line-height: 1.4;
        color: #6b7686;
    }    
    .profile__name {
        font-size: 22px;
        font-weight: 800;
        line-height: 1.2;
        color: #141c2b;
    }
    .profile__badges {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }


    @media (max-width: 560px) {
    .profile {
        --avatar-size: 72px;
        gap: 14px;
    }
    .profile__avatar {
        font-size: 24px;
        border-radius: 12px;
    }
    .profile__name {
        font-size: 18px;
    }
    }



    /* Pills */
    .pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 10px;
        border: 1px solid;
        border-radius: 5px;
        font-size: 12px;
        font-weight: 600;
        line-height: 1.5;
        white-space: nowrap;
    }
    /* MOVE TO GLOBAL CSS: */
    .infoBox
    {
        padding: 20px;
        background: #fff;
        border: solid 1px #e2e8f0;
        border-radius: 5px;
    }
    .pill--green  { background: #ecfaf3; border-color: #bfe9d3; color: #1f8a5b; }
    .pill--blue   { background: #eef7fd; border-color: #bfe0f3; color: #176b9c; }
    .pill--gray   { background: #f3f5f8; border-color: #dde2e8; color: #475467; }
    .pill--purple { background: #f6effe; border-color: #dcc4f7; color: #8a3fd1; }

    .fade-enter-active,
    .fade-leave-active {
        transition: opacity 0.2s ease;
    }
    .fade-enter-from,
    .fade-leave-to {
        opacity: 0;
    }   
    
    
    .submit.disabled
    {
        opacity: 0.4;
        pointer-events: none;
    }

</style>
