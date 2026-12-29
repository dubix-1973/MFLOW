<script setup>
    import { computed, ref ,onMounted,watch} from 'vue'
    import { storeToRefs } from 'pinia'

    import SectionCard      from '@/components/SectionCard.vue'
    import UxDate           from '@/components/UxDate.vue'
    import UxAutocomplete   from '@/components/UxAutocomplete.vue'
    import UxIdentification   from '@/components/UxIdentification.vue'

    import { Crown, Factory} from 'lucide-vue-next'  
    
    //ORDER DATA
    import { useOrderStore } from '@/stores/order'

    const orderStore = useOrderStore();
    const orderData = computed(() => orderStore.orderData);
    const order = computed(() => orderData.value?.Order?.Order)


    //const SurgeonOpts = computed(() => orderData.value?.Order?.Surgeons);
    const SurgeonOpts = computed(() =>
    (orderData.value?.Order?.Surgeons ?? [])
        .filter(({ first_name, last_name }) => first_name || last_name)
        .map((surgeon) => ({
            ...surgeon,
            full_name: [surgeon.first_name, surgeon.last_name].filter(Boolean).join(' '),
        }))
    );

    //const orderUserData = computed(() => orderStore.ordeData);
    // const orderOrderData = computed(() => orderStore.ordeData.Order);

    const devDate = ref(null)
    const patientID = ref('')
    const doctorName = ref('Some doctor name')

    //////////////////////////////////////////////////////////////////////////
    // VALIDATION
    //////////////////////////////////////////////////////////////////////////
    import { validateIdentification } from '@/utils/appUtils'
    const idCheck = computed(() => validateIdentification(order.value?.Cust_name))
    const idValid = computed(() => idCheck.value.valid)
    const showErrors = computed(() => orderStore.steps[0].showErrors)

    //const isSurDateValid
    const isStepValid = computed
    (
        () => idCheck.value.valid
    )
    watch(isStepValid, (ok) => 
        { orderStore.steps[0].complete = ok }, 
        { immediate: true }
    )

    //ERRORS LIST
    const inner = computed(() => orderData.value?.Order?.Order)
    const problems = computed(() => 
    {
        const o = inner.value
        const out = []
        if (idCheck.value.valid==false) out.push('Enter a valid patient identification')
        return out
    })    

</script>

<template>
    <div class="stepWarp" v-if="orderData?.Order?.Order!=null">

        <div class="stepLeft">
            
            <!-- orderStore.clientFullName = {{ orderStore.clientFullName }} -->
            <!-- {{ getFullName }} -->

            <SectionCard>
                <template #icon><Crown :size="13"></Crown></template>
                <template #title>General Information</template>

                <ul v-if="showErrors && problems.length" class="errorSummary">
                    <li v-for="p in problems" :key="p">{{ p }}</li>
                </ul>

                <!-- showErrors====={{ showErrors }} -->

                <!-- <template #action>
                    <UxPill variant="blue"><template #icon><Crown :size="12"></Crown></template>Pro User</UxPill>
                </template> -->
                <!-- main content -->

                <!-- getFullName = {{ getFullName }} -->
                <!-- {{ orderData.Order.User.FirstName }}  -->
                <!-- {{ orderData.Order.User.LastName }}  -->
                  <!-- {{ orderData.Order.Order.Cust_name }} -->
                    <!-- {{ orderData.Order.Order.Actual_implant_date }} -->

                <div class="infoCol">
                    <div>
                        <UxAutocomplete
                            readonly
                            label="Doctor/Clinic"
                            v-model="orderStore.clientFullName"
                            mode="text"
                            placeholder=""
                            variant="filled"
                            size="md"
                            bg-color="#e8ecf2"
                            text-color="#202020"
                            border-color="#334155">   
                        </UxAutocomplete>                         
                    </div>
                    
                    <!-- {{ orderData.Order.Surgeons }} -->
                    <!-- orderData.Order.IsClinic == {{ orderData.Order.User.IsClinic }} -->
                    <!-- {{ orderData.Order.Surgeons }} -->
                    <!-- {{ orderData.Order.Order.ClinicDoctorID }} -->
                    <!-- orderData.Order.User = {{ orderData.Order.User }} -->
                    <div v-if="orderData.Order.User.IsClinic">
                        <UxAutocomplete
                            label="Dentist"
                            v-model="orderData.Order.Order.ClinicDoctorID"
                            placeholder="Select..."
                            variant="filled"
                            :options="SurgeonOpts"
                            label-key="full_name"
                            value-key="id">
                        </UxAutocomplete>
                    </div>

                    <div>
                        <!-- PATIENT IDENTIFICATION FL|LN|DD|MM|YYYY -->
                        <UxIdentification 
                            v-model="orderData.Order.Order.Cust_name" 
                            required />
                            <!-- idCheck = {{ idCheck }}<BR/>
                            idValid = {{ idValid }}<BR/> -->
                        <div style="padding: 15px 0px;" class="labelSm">
                            Patient Identification Patient ID MUST be written in this format: 
                            first name initials, last name initials, date of birth (DD/MM/YYYY). 
                            Ex: OK23081975
                        </div>
                    </div>
                    <div>
                        <UxDate 
                            required
                            default-today
                            v-model="orderData.Order.Order.Actual_implant_date" 
                            label="Planned Surgery Date:" 
                            :quick-options="[
                                { label: '+1 Week', days: 7 },
                                { label: '+2 Weeks', days: 14 },
                            ]"                            
                            />
                    </div>
                    <div>
                        <UxAutocomplete
                            label="Order title (Optional)"
                            v-model="patientID"
                            mode="text"
                            placeholder="Title ..."
                            variant="filled"
                            size="md"
                            bg-color="#e8ecf2"
                            text-color="#202020"
                            border-color="#334155">   
                        </UxAutocomplete> 
                        <div style="padding: 15px 0px;">
                            <span class="labelSm">
                                For Example: your internal practice patient ID
                            </span>
                            
                        </div>

                    </div>




                </div>
                 


            </SectionCard>
        </div>
        <div class="stepRight">
        </div>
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
    .infoCol
    {
        max-width: 400px;
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
    }       
</style>