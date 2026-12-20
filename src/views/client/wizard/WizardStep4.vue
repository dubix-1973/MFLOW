<script setup>
    import { computed, ref ,onMounted} from 'vue'
    import { storeToRefs } from 'pinia'

    import SectionCard      from '@/components/SectionCard.vue'
    import UxAutocomplete   from '@/components/UxAutocomplete.vue'
    import UxCheck          from '@/components/UxCheck.vue'

    //ICONS
    import { Crown,ShieldCheck,SquarePen,Toolbox,ListChecks} from 'lucide-vue-next'  
    
    //ORDER DATA
    import { useOrderStore } from '@/stores/order'

    const liabilityExpended = ref(false)
    const orderStore = useOrderStore();
    const orderData = computed(() => orderStore.orderData);
    //const orderUserData = computed(() => orderStore.ordeData);
    // const orderOrderData = computed(() => orderStore.ordeData.Order);

    const surgicalSets = computed({
        get() {
            const raw = orderData.value?.Order?.Order?.SurgicalSets
            return raw ? String(raw).split(',').map(s => Number(s.trim())).filter(Boolean) : []
        },
        set(ids) {
            const order = orderData.value?.Order?.Order
            if (!order) return
            order.SurgicalSets = ids.join(',')
        },
    })

</script>

<template>
    <div class="stepWarp" v-if="orderData?.Order?.Order!=null">
        <div class="stepLeft">
            
            
            <!-- orderStore.clientFullName = {{ orderStore.clientFullName }} -->
            <!-- {{ getFullName }} -->

            <SectionCard>
                <template #icon><Toolbox :size="13"></Toolbox></template>
                <template #title>Surgical Sets available for the surgery</template>
                <div class="col">                    
                    <!-- {{orderData.Options.SurgicalSetTypes}} -->
                    <!-- SurgicalSets = {{ orderData.Order.Order.SurgicalSets }}
                    surgicalSets = {{ surgicalSets }} -->
                    <UxCheck
                        v-for="p in orderData.Options.SurgicalSetTypes"
                        v-model="surgicalSets"
                        :key="p.Id"
                        :value="p.Id"
                        :label="p.CatNo + ' - ' + p.SetName"
                        />
                                                
                </div>
            </SectionCard>
            <SectionCard>
                <template #icon><SquarePen :size="13"></SquarePen></template>
                <template #title>Additional Notes</template>
                <div class="col">
                    <textarea 
                        v-model="orderData.Order.Order.comment"
                        placeholder="Write your comments about your order here">                                                
                    </textarea>
                </div>
            </SectionCard>

        </div>
        <div class="stepRight">
            <SectionCard>
                <template #icon><ShieldCheck :size="13"></ShieldCheck></template>
                <template #title>MIS Warranty</template>
                <div class="col">
                    MIS exercises great care and effort in maintaining the superior quality of its products. All MIS products are guaranteed to be free from defects in material and workmanship. However, should a customer find fault with any MIS product after using it according to the directions, the defective product will be replaced.
                </div>
            </SectionCard>
            <SectionCard>
                <template #icon><ListChecks :size="13"></ListChecks></template>
                <template #title>Liability</template>
                <div class="col liability">
                    If you are the end user of the MGUIDE, you hereby declare having the adequate qualifications, including medical, required by law to perform the planned intervention, you will obey to any legislation applicable and you assume full medical responsibility for the design and the use of the MGUIDE. You agree that the MGUIDE shall only be considered as part of the technical assistance and support to you as a customer, shall not in any way be considered as medical device from MIS/Dentsply Sirona under any form, and by using the guide you assume full legal and medical responsibility resulting from its use.
                    <div :class="['readMoreSection', liabilityExpended ? 'expended':'']">
                        You agree to carefully review and control the treatment plan or any other 
                        file before using it and by using the file, you automatically release 
                        MIS/Dentsply Sirona from any and all liability in any way related to 
                        the use of the file. If you are a third party acting on behalf of the 
                        end user, you hereby confirm and guarantee towards MIS/Dentsply Sirona 
                        that you have been granted a legal power of attorney by the end user to 
                        make this order, that the end has the qualifications required by law and 
                        that you and the end user agree to the provisions stated above.
                        <br/>
                        <br/>
                        In no event shall MIS be liable for indirect or consequential damages. The products furnished by MIS are not intended to be used to determine diagnosis, prognosis, or a course of treatment. Neither the products nor any information made available by MIS are intended to replace the services of a trained professional or to be a substitute for medical advice by physicians. MIS makes no representations or warranties with respect to the products regarding treatment, action, or application of medication.
                    </div>
                    <a class="readMoreBtn" 
                        @click="liabilityExpended=!liabilityExpended">
                        {{ liabilityExpended? 'Read less...' : 'Read more...' }}
                    </a>
                </div>
            </SectionCard>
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
    .col
    {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }       
    .liability
    {

    }
    .liability .readMoreSection
    {
        display: none;
    }
    .liability .readMoreSection.expended
    {
        display: block;
    }
    .readMoreBtn
    {
        color: var(--blueMain);
        cursor: pointer;
    }
</style>