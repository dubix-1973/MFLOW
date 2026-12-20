<script setup>
    import { computed, ref ,onMounted} from 'vue'
    import { storeToRefs } from 'pinia'

    //components
    import UxPill           from '@/components/UxPill.vue'
    import UxAutocomplete   from '@/components/UxAutocomplete.vue'
    import UxCheck          from '@/components/UxCheck.vue'
    import SectionCard      from '@/components/SectionCard.vue'
    import FormField        from '@/components/FormField.vue'
    import BaseButton       from '@/components/BaseButton.vue'
    import UxButton         from '@/components/UxButton.vue'
    import UxUploadButton   from '@/components/UxUploadButton.vue'
    import UxSwitch         from '@/components/UxSwitch.vue'
    import UxDropdown       from '@/components/UxDropdown.vue'
    import UxList           from '@/components/UxList.vue'

    //icons
    import { Crown,CircleDot,Minus,Check,RefreshCcw,FileUp} from 'lucide-vue-next'   
    
    //TEMP DATA
    const procTypes  = ref([{name:'Flapless',id:1},{name:'Raised Flap',id:2}]) 
    const selectedProcType = ref(1)    
    const supportTypes  = ref([{name:'Tooth-supported',id:1},{name:'Mucosa-supported',id:2}]) 
    const selectedSupport = ref(1)    
    const useFixationPins = ref(0)            

    const isAddCoreFile = ref(false)
    const selectedProOptions = ref([1,2])
    const prostheticOptions  = ref(
        [
            {name:'Screw retained',id:1},
            {name:'Cemented retained',id:2},
            {name:'Removable dentures',id:3},
            {name:'Multi-Unit abutments',id:4}
        ]) 

    const search_key = ref('')
    const hasPWSIntegration = ref(false)
    const mcenter_id = ref()

    const colorPlate = [
        {var:"blueMain",css:''},
        {var:"bgMain",css:'border darkText'},
        {var:"statusOnHold",css:''},
        {var:"statusCreated",css:''},
        {var:"statusPlanned",css:''},
        {var:"statusApproved",css:''},
        {var:"statusDesigned",css:''},
        {var:"statusProduced",css:''},
        {var:"statusAccepted",css:''},
        {var:"statusInProd",css:''},
        {var:"statusShipped",css:''},
        {var:"statusCancelled",css:''},
        {var:"statusDone",css:''}
    ]

    const dropOptions = [
                                { label: 'All  time', value: '0' }, 
                                { label: 'Last 30 days', value: '30' },
                                { label: 'Last 60 days', value: '60' },
                                { label: 'Last 90 days', value: '90' }
                                ]

    const plannerID = ref(1)
    const plannersList = [
        {planner_name:'Planner name1',id:1},
        {planner_name:'Planner name2',id:2},
        {planner_name:'Planner name3',id:3}
    ]                        
    
    const email = ref('')
    const password = ref('');//('')
    

</script>

<template>
    <div class="stepWarp">
        <SectionCard>
            <template #icon><CircleDot :size="13"></CircleDot></template>
            <template #title>UI COLOR LEGENED</template>
            <template #subtitle>Subtitle content placeholder</template>                            
            <div class="colList">
                <div v-for="col in colorPlate" :key="col.var" 
                    :class="['colBox',col.css]" :style="'background-color:var(--'+col.var+')'">
                    <span>var(--{{ col.var }})</span>
                </div>
            </div>
        </SectionCard>


        <SectionCard>
            <template #icon><CircleDot :size="13"></CircleDot></template>
            <template #title>UI LEGEND</template>
            <template #subtitle>Subtitle content placeholder</template>                            
            
            <div class="uiTable">


                <div class="uiRow" style="background-color: #202020;color:#fff">
                    <div>FormField (Login)</div>
                    <div class="rowItems" >
                        <FormField v-model="email" label="Email" type="email" placeholder="you@company.com" />
                        <FormField v-model="password" label="Password" type="password" placeholder="••••••••" />
                    </div>
                </div>     
                <div class="uiRow" style="background-color: #202020;color:#fff">
                    <div>BaseButton</div>
                    <div class="rowItems">
                        <BaseButton :disabled="false" type="submit" variant="primary" class="submit-btn">
                            variant:primary
                        </BaseButton>

                    </div>
                </div> 

                <div class="uiRow">
                    <div>UxAutocomplete mode:text</div>
                    <div class="rowItems">
                        <UxAutocomplete
                                label="Search key"
                                v-model="search_key"
                                mode="text"
                                placeholder="Placeholder content ..."
                                variant="filled"
                                size="md"
                                bg-color="#e8ecf2"
                                text-color="#202020"
                                border-color="#334155">   
                        </UxAutocomplete> 
                        <UxAutocomplete       
                            label="MCenter"
                            v-model="mcenter_id"
                            :options="[
                                { id: 1, McenterName: 'Mcenter Australia'},
                                { id: 2, McenterName: 'LAB TECHNOLOGY LTD'},
                                { id: 3, McenterName: 'MCENTER Chile'},
                                { id: 4, McenterName: 'MCENTER HQ'},
                                { id: 5, McenterName: 'MCenter Germany'}
                            ]"
                            label-key="McenterName"
                            value-key="id"
                            variant="filled"
                            size="md"
                            rounded="full"
                            bg-color="#e8ecf2"
                            text-color="#202020"
                            border-color="#202020"
                            placeholder="Select MCenter">
                        </UxAutocomplete>                        
                    </div>
                </div>    

                <div class="uiRow">
                    <div>UxDropdown </div>
                    <div class="rowItems">
                        <UxDropdown
                            label="UxDropdown outline" mode="text" :options="dropOptions"
                            variant="outline"
                            size="md" bg-color="#e8ecf2" text-color="#202020" border-color="#334155" >      
                        </UxDropdown>
                        <UxDropdown
                            label="UxDropdown underline" mode="text" :options="dropOptions"
                            variant="underline"
                            size="md" bg-color="#e8ecf2" text-color="#202020" border-color="#334155" >      
                        </UxDropdown>
                    </div>
                </div>

                  



                <div class="uiRow">
                    <div>UxCheck - Radio</div>
                    <div class="rowItems">
                        <UxCheck
                            v-for="p in procTypes"
                            type= "radio"
                            :key="p.id"
                            v-model="selectedProcType"
                            :value="p.id"
                            :label="p.name"/>                        
                    </div>
                </div>

                <div class="uiRow">
                    <div>UxCheck - Multiple</div>
                    <div class="rowItems">
                        <UxCheck
                            v-for="p in prostheticOptions"
                            :key="p.id"
                            v-model="selectedProOptions"
                            :value="p.id"
                            :label="p.name"/>                        
                    </div>
                </div>

                <div class="uiRow">
                    <div>UxCheck - Box</div>
                    <div class="rowItems">
                        <div style="width: 500px;">
                        <UxCheck
                            bg-color="#f5f9fd"
                            mode="Content"
                            checked-bg-color="#f0f9ff"
                            border-color="#bae6fd"
                            v-model="isAddCoreFile"
                            :label="'In case of immediate loading planning: Please add an MGUIDE Core file to my order.'"
                            :subtitle = "' A Core File is an STL file containing the planning information of the dental implants, and abutments with simulated scan posts.  Send this file to your lab for prosthesis design.'"
                        />
                        </div>
                    </div>
                </div>


                <div class="uiRow">
                    <div>UxButton</div>
                    <div class="rowItems">
                        <UxButton theme="navy"><template #icon><RefreshCcw :size="16"/></template>Navy</UxButton>   
                        <UxButton theme="blue"><template #icon><RefreshCcw :size="16"/></template>Blue</UxButton>   
                        <UxButton theme="light"><template #icon><RefreshCcw :size="16"/></template>Light</UxButton>   
                        <UxButton theme="hollow"><template #icon><RefreshCcw :size="16"/></template>Hollow</UxButton>   
                    </div>
                </div>                   

                <div class="uiRow">
                    <div>UxUploadButton</div>
                    <div class="rowItems">
                        <UxUploadButton
                            accept="" theme="hollow"
                            :uploadFn="uploadCoreFile"
                            @uploaded="handleUploaded"
                            @error="handleError">
                            <template #icon><FileUp :size="16"  /></template>
                             Upload core file
                        </UxUploadButton>                                     
                    </div>
                </div>

                <div class="uiRow">
                    <div>UxList</div>
                    <div class="rowItems">
                        <UxList
                            v-model="plannerID"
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
                    </div>
                </div>                     


                <div class="uiRow">
                    <div>UxSwitch</div>
                    <div class="rowItems">
                        <UxSwitch v-model="hasPWSIntegration" theme="light">
                            Light theme
                        </UxSwitch>    
                        <UxSwitch v-model="hasPWSIntegration" theme="blue">
                            Blue theme
                        </UxSwitch>               
                        <UxSwitch v-model="hasPWSIntegration" theme="navy">
                            Navy theme
                        </UxSwitch>               
                    </div>
                </div>





 

                



                <div class="uiRow">
                    <div>UxPill</div>
                    <div class="rowItems">
                        <UxPill variant="green"><template #icon><Crown :size="12"></Crown></template>Pill content</UxPill>
                        <UxPill variant="blue"><template #icon><Crown :size="12"></Crown></template>Pill content</UxPill>
                        <UxPill variant="gray"><template #icon><Crown :size="12"></Crown></template>Pill content</UxPill>
                        <UxPill variant="purple"><template #icon><Crown :size="12"></Crown></template>Pill content</UxPill>
                    </div>
                </div>



            </div>
        </SectionCard>            

    </div>
</template>   

<style scoped>
    .stepWarp
    {
        width: 80vw;
        max-width: 1800px;
        display: flex;
        flex-direction: row;
        gap: 20px;
        margin: auto;
    }
    .stepWarp > :nth-child(1)
    {
        flex: 0.3;
    }
    .stepWarp > :nth-child(2)
    {
        flex: 1;
    }    
    .uiTable
    {
        width: 100%;
        margin: auto;
    }
    .uiRow
    {
        display: flex;
        flex-direction: row;
        gap: 20px;
        padding: 30px;
        border-bottom: solid 1px #ccc;
    }
    .uiRow > :nth-child(1)
    {
        width: 250px;
        font-weight: 600;
        border-right: solid 1px #ccc;
    }
    .uiRow > :nth-child(2)
    {
        width: auto;
    }

    .uiRow > .rowItems
    {
        display: flex;
        flex-direction: row;
        gap: 20px;
    }

    .colList
    {
        display: flex;
        flex-direction: column;
        gap: 5px;
    }
    .colList .colBox
    {
        display: flex;
        width: 100%;
        height: 30px;        
        text-align: left;
        padding: 20px;
        align-items: center;
        align-content: center;
    }
    .colList .colBox span
    {
        color: #fff;
        font-size: 12px;
    }
    .colList .colBox.darkText span
    {
        color: #202020;
    }

</style>