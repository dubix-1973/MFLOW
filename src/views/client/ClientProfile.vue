<script setup>
import { computed, ref ,onMounted} from 'vue'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useOptionsStore } from '@/stores/options'

import UxPill   from '@/components/UxPill.vue'
import UxAutocomplete   from '@/components/UxAutocomplete.vue'
import UxCheck   from '@/components/UxCheck.vue'

import SectionCard from '@/components/SectionCard.vue'
import FormField from '@/components/FormField.vue'
import BaseButton from '@/components/BaseButton.vue'
import Orders         from '@/views/Orders.vue'
import { 
        Crown,BadgeCheck,Contact,MapPin,Toolbox,BellRing,
        Trash2,TriangleAlert, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

const auth = useAuthStore()
const userData = computed(() => auth.user.data);

//LOAD STORE OPTIONS
const optionsStore = useOptionsStore()
const { storeCountries, storeDistributers, storeMcenters, storeStates } = storeToRefs(optionsStore)
onMounted(() => optionsStore.loadOptions()) // fires the request only if not already cached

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
const showRightInfo = ref(false)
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


</script>

<template>    
    <div class="stack">

        <!-- CLIENT PROFILE PAGE -->
        <!-- userData = {{ userData }} -->
        <!-- auth.user = <br/>{{ auth.user }} -->
        
        <div class="headerInfo infoBox">      

            <!-- PROFILE HEADER -->
            <div class="profile">
                <div class="profile__avatar">
                    <!-- <img v-if="image" :src="image" :alt="name" /> -->
                    <span>{{ getInitials }}</span>
                </div>

                <div class="profile__info">
                    <div class="profile__title">
                        <h2 class="profile__name">
                            {{ getFullName }}
                        </h2>                        
                        <span>{{userData.Email}}</span>        
                    </div>
                    

                    <div class="profile__badges">
                        
                        <UxPill variant="green" v-if="userData.Active">
                            <template #icon><BadgeCheck :size="12"></BadgeCheck></template>
                            Active
                        </UxPill>

                        <UxPill variant="blue">
                            <template #icon><Crown :size="12"></Crown></template>
                            Pro User 
                            <!-- = {{ userData.IsProUser }} -->
                        </UxPill>



                        <!-- <span class="pill pill--blue"><Crown :size="13"></Crown> MCenter name</span>
                        <span class="pill pill--blue"><Crown :size="13"></Crown> Distributer</span> -->

                        <!-- <span v-for="b in badges" :key="b.label" :class="['pill', `pill--${b.variant || 'gray'}`]"> -->
                        <!-- TODO: add the badge icon here, chosen by b.icon (certified | owner | affiliation) -->
                        <!-- {{ b.label }} -->
                        <!-- </span> -->
                    </div>
                </div>
            </div>
            <!-- {{ userData.IsProUser }}<br/>
            {{ userData.McenterID }}<br/>
            {{ userData.DistributerID }}<br/> -->
        </div>

        <div class="mainCols">
            <div class="leftInfo">

                <SectionCard>
                    <template #icon><Contact :size="13"></Contact></template>
                    <template #title>Contact Information</template>
                    <!-- <template #action>
                        <UxPill variant="blue">
                            <template #icon><Crown :size="12"></Crown></template>
                            Pro User
                        </UxPill>
                    </template> -->
                    <!-- main content -->
                    <div class="card2cols">
                        <div>
                            <UxAutocomplete
                                :clearable="false"
                                label="Email"
                                v-model="userData.Email"
                                mode="text"
                                variant="filled" placeholder=""
                                size="md">   
                            </UxAutocomplete>                              
                            <!-- Email: {{ userData.Email }} -->
                        </div>
                        <div>
                            <UxAutocomplete
                                :clearable="false"
                                label="Phone"
                                v-model="userData.Phone"
                                mode="text"
                                variant="filled" placeholder=""
                                size="md">   
                            </UxAutocomplete>                              
                        </div>
                        <div>
                            <UxAutocomplete
                                :clearable="false"
                                label="Phone2"
                                v-model="userData.Phone2"
                                mode="text"
                                variant="filled" placeholder=""
                                size="md">   
                            </UxAutocomplete>                                                          
                        </div>
                        <div>
                            <UxAutocomplete
                                :clearable="false"
                                label="Mobile"
                                v-model="userData.MobilePhone"
                                mode="text"
                                variant="filled" placeholder=""
                                size="md">   
                            </UxAutocomplete>                                                          
                        </div>
                    </div>
                </SectionCard>           
                
                <SectionCard>
                    <template #icon><MapPin :size="13"></MapPin></template>
                    <template #title>Address Information</template>
                    <template #action>
                        <!-- <span v-if="userData.Active" class="pill pill--green"><BadgeCheck :size="13"></BadgeCheck>Active</span>                         -->
                    </template>
                    <!-- main content -->
                    <div class="card2cols">
                        <div>
                            <UxAutocomplete :clearable="false" label="Address" v-model="userData.Address" mode="text" variant="filled" placeholder="" size="md">   
                            </UxAutocomplete>          
                        </div>
                        <div>
                            <UxAutocomplete :clearable="false" label="Street" v-model="userData.Street" mode="text" variant="filled" placeholder="" size="md">   
                            </UxAutocomplete>          
                        </div>
                        <div>
                            <UxAutocomplete :clearable="false" label="Street No." v-model="userData.StreetNo" mode="text" variant="filled" placeholder="" size="md">   
                            </UxAutocomplete>          
                        </div>
                        <div>
                            <!-- {{ storeCountries.filter(x=>x.CountryID == 80) }} -->
                            <!-- {{ userData }} -->
                            <UxAutocomplete 
                                :clearable="false"
                                label="Country" 
                                v-model="userCountryName" 
                                mode="text" 
                                variant="filled" 
                                placeholder="" size="md">   
                            </UxAutocomplete>          
                        </div>
                        <div>
                            <UxAutocomplete 
                                :clearable="false"
                                label="State" v-model="userStateName" 
                                mode="text" variant="filled" placeholder="" size="md">   
                            </UxAutocomplete>          
                        </div>   
                        <div>
                            <UxAutocomplete :clearable="false" 
                                label="City" v-model="userData.City" mode="text" variant="filled" placeholder="" size="md">   
                            </UxAutocomplete>          
                        </div>   
                        <div>
                            <UxAutocomplete :clearable="false" 
                            label="Zip Code" v-model="userData.ZipCode" mode="text" variant="filled" placeholder="" size="md">   
                            </UxAutocomplete>          
                        </div>                                                                       
                    </div>
                </SectionCard>                    

            </div>

            <div class="rightInfo" >
                <SectionCard iconColor="#55bef4" v-if="showRightInfo">
                    <template #icon><Toolbox :size="13"></Toolbox></template>
                    <template #title>Surgical Kits & Implant Defaults</template>
                    <template #subtitle>Pre-select sleeve sizes & MIS drills for all new orders</template>
                    <template #action></template>
                    <!-- main content --> 
                     
                    <div>
                        <div class="cardSectionTitle">Choose Method</div>
                        <div class="card2cols">
                            <UxCheck v-for="p in methods" :key="p.id" 
                                    v-model="pickedMethod" 
                                    type="radio" 
                                    name="p.name" 
                                    :value="p.id" 
                                    :label="p.name" />
                        </div>
                    </div>                     
                

                    <div>
                        <div class="cardSectionTitle">Primary Implant Platform</div>
                        <div class="card2cols">
                            <UxCheck
                                v-for="p in platforms"
                                :key="p.id"
                                v-model="selectedPlatforms"
                                :value="p.id"
                                :label="p.name"/>
                        </div>
                    </div>                     
                    <div>
                        <div class="cardSectionTitle">Default MGUIDE Drill Kit</div>
                        <div class="card1col">  
                            <UxCheck
                                v-for="p in kits"
                                :key="p.id"
                                v-model="selectedKits"
                                :value="p.id"
                                :label="p.name"/>                                                  
                        </div>
                    </div>                   

                </SectionCard>

                <SectionCard iconColor="#e11d48">
                    <template #icon><BellRing :size="13"></BellRing></template>
                    <template #title>Communication & Case Alerts</template>
                    <template #subtitle>Control immediate dispatch updates and DICOM sync checks</template>
                    <template #action></template>
                    <!-- main content --> 

                </SectionCard>
            </div>
        </div>

    </div>
</template>

<style scoped>
    .stack
    {
        padding: 0px 20px;
        display: flex;
        width: 100%;
        max-width: 1200px;
        flex-direction: column;
        margin: auto;
        gap: 20px;
    }

    .profile {
        --avatar-size: 100px;
        display: flex;
        align-items: center;
        gap: 20px;
    }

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
        margin: 0;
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

</style>
