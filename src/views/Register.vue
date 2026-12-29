<script setup>
import { isValidEmail } from '@/utils/appUtils'
import { requestApi } from '@/stores/api'
import { computed, ref ,onMounted, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useOptionsStore } from '@/stores/options'
import { useUsersStore } from '@/stores/users'

import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()

import UxPill   from '@/components/UxPill.vue'
import UxPillAnimated   from '@/components/UxPillAnimated.vue'
import UxAutocomplete   from '@/components/UxAutocomplete.vue'
import UxCheck          from '@/components/UxCheck.vue'
import UxButton         from '@/components/UxButton.vue'
import UxLineProgress   from '@/components/UxLineProgress.vue'
import UxCheckicon      from '@/components/UxCheckicon.vue'
import UxSwitch         from '@/components/UxSwitch.vue'
import UxPasswordMeter  from '@/components/UxPasswordMeter.vue'

import SectionCard from '@/components/SectionCard.vue'
import FormField from '@/components/FormField.vue'
import BaseButton from '@/components/BaseButton.vue'
import Orders         from '@/views/Orders.vue'
import { 
        Check,Crown,BadgeCheck,Contact,MapPin,Toolbox,BellRing,ArrowRight,ArrowLeft,UserPlus,Hospital,User,ShieldCheck,Ship,Ellipsis,
        Trash2,TriangleAlert, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

const auth = useAuthStore()
const usersStore = useUsersStore()


////////////////////////////////////////////////////////////////////////////////////////////////////
//  EMAIL VERIFY
////////////////////////////////////////////////////////////////////////////////////////////////////
const emailError = ref("")

function onEmailBlur(e){    
    checkEmailAddress()
}
function onEmailChange(){
    stopEmailCheck()
}
function stopEmailCheck(){
    status.value = 'checking'
    needEmailVerify.value = false
}
function checkEmailAddress(){    
    const user = newUser.value?.User
    if(!isEmpty(user.Email))
    {
        if (!isValidEmail(user.Email)){
            status.value = 'invalid'
            emailError.value = "Invalid email address"
        }else{
            status.value = 'checking'
            checkEmailAvailablilty()//call serve api 
        }
        needEmailVerify.value = true        
    }else{
        emailError.value = "Missing email address"
    }
}
const needEmailVerify = ref(false)
const email = ref('')
const status = ref('idle') // idle | checking | available | exists | failed
const views = {
  idle:      { state: 'stop',  theme: 'neutral', label: 'Not checked',    icon: '✉' },
  checking:  { state: 'start', theme: 'neutral', label: 'Verifying',      icon: '…' },
  available: { state: 'stop',  theme: 'success', label: 'Available',      icon: '✓' },
  exists:    { state: 'stop',  theme: 'error',   label: 'Email in use', icon: '✕' },
  failed:    { state: 'stop',  theme: 'neutral', label: 'Could not verify', icon: '!' },
  invalid:    { state: 'stop',  theme: 'error', label: 'Invalid email', icon: '!' }
}
const view = computed(() => views[status.value])
async function checkEmailAvailablilty() {
  status.value = 'checking'
    try {
        const user = newUser.value?.User
        const { data, ok } = await requestApi('mflow/SignupInitData?email='+user.Email, null, 'GET')
        if(data=='Email in use'){
            status.value = 'exists'
            emailError.value = "Email address in use"
        }else if(data=='ok'){
            status.value = 'available'
            emailError.value = ""
        }
        } catch (error) {
            status.value = 'failed'
            console.error('Failed to verify email address', error)
        } finally {
        }
}


///////////////////////////////////////////////////////////////////////////////////////////////////
//  COUNTRY > MCENTER BINDING LOGIC
///////////////////////////////////////////////////////////////////////////////////////////////////
const mcenterOptions = ref([])
const mcenterOpts = computed(() => mcenterOptions.value);
function onCountryChange()
{    
    mcenterOptions.value = [];
    newUser.value.User.McenterID = -1;        
    var countryId = newUser.value.User.Country;
    var countryName = "";
    var countryDefaultMcenterID = -1;        
    if(countryId<0){return false;}

    //find the selected country in the countries list:
    newUser.value.Countries.forEach(function(item) {
        if(item.CountryID && item.CountryID == countryId)
        {                
            countryName = item.Nicename;
            countryDefaultMcenterID = item.mcenter_id; //alert("Selcted country: "+countryId+" name:"+item.Nicename);
        }            
    });

    //get the list of mcenters related to the selected country
    var mcentersByCountry = newUser.value.Mcenters.filter(
        (item) => item.McenterCountry === countryName && item.isActive === 1
    );

    //add hardcoded ds hasselt to germany user
    if( countryName.toLowerCase()=="germany" ||
        countryName.toLowerCase()=="belgium" ||
        countryName.toLowerCase()=="netherlands")
    {
            mcentersByCountry = newUser.value.Mcenters.filter(
            (item) => 
            item.id === 8);                
            newUser.value.User.McenterID = 8;//set the selected default mcenter to 8 (Hasselt)
    }
    if(countryName.toLowerCase()=="germany"){
            //WHEN USER IS GERMNAY,
            //USE HASSELT (8) 
            //AND MCENTER Germany H&R Dentaltechnik (24)
            //AND MCenter Schütz Zahntechnik (25)
            //AND MCenter Rene´ Rhein-Neckar Dental (28)
            mcentersByCountry = newUser.value.Mcenters.filter(
            (item) => 
            item.id === 8 || item.id === 24 || item.id === 25 || item.id === 28);
    }

    if(mcentersByCountry.length==0){
        //get the default mcenter related to the country            
        mcentersByCountry = newUser.value.Mcenters.filter((item) => item.id === countryDefaultMcenterID);
    }

    if (mcentersByCountry?.length)
    {
        mcenterOptions.value =  mcentersByCountry.map(Mcenter => {
            return {
                label: Mcenter.McenterName,
                value: Mcenter.id
            };
        });
    }
}




////////////////////////////////////////////////////////////////////////////////////////////////////
//  LOAD STORE OPTIONS
////////////////////////////////////////////////////////////////////////////////////////////////////
const optionsStore = useOptionsStore()
const { storeCountries, storeDistributers, storeMcenters, storeStates } = storeToRefs(optionsStore)
const isShowPassword = ref(false)
const newUser = ref(null)
const password1 = ref('')
const password2 = ref('')
const isPassStrengthValid = ref(false)

onMounted(async () => 
{
    //when calling the page like this: http://localhost:5173/register?id=253&t=e000e08d650147b5ae60f1e9a8be6e37 the url is not redireting:
    console.log(route.name, route.query, router.hasRoute('verify'))
    const { id, t } = route.query
    if (id && t) {
        router.push({ name: 'verify',query: {id:id,t:t} })
    }else
    {
        //normal register 
        newUser.value = await usersStore.loadSignUpData()
        newUser.value.User.IsClinic = false
    }
})

const userType = ref(0)
const userTypes = ref([{name:'Doctor',id:0},{name:'Clinic',id:1}])


//todo:
//call api controller: 'SignupInitData' to populate all the data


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
const pageMode = computed(() => 
    route.meta.title == 'register' ? 'sign_up' : 'update_user'
)

const role = ref('doctor')



const userData = computed(() => newUser.value);
const dentists = ref([
    //{id:-1,clinic_user_id:-1,first_name:'',last_name:'',active:true}
    {first_name:'',last_name:''}
]) 
function addDentist() {
  if (dentists.value.length < 5 && dentistsValid.value) {
    //dentists.value.push({ id: -1, clinic_user_id: -1, first_name: '', last_name: '', active: true })
    dentists.value.push({ first_name: '', last_name: ''})
  }
}
const dentistsValid = computed(() => 
    //check if existing list of dentist is valid (has first+last names)
      dentists.value.every(d => d.first_name.trim() !== '' && d.last_name.trim() !== '')
)


const step = ref(0)
const steps = ref([
  { no: 1, title: 'Personal Information', isCompleted: false ,showErros:false},
  { no: 2, title: 'Contact Information',  isCompleted: false ,showErros:false},
  { no: 3, title: 'Security Setup',       isCompleted: false ,showErros:false},
])


function onSelect(index) {
    if (allPreviousStepsCompleted(index)) {
        step.value = index
    }
}
function allPreviousStepsCompleted(nextIndex) {
    return steps.value.slice(0, nextIndex).every((s) => s.isCompleted)
}
const canGoToNextStep = computed(() => 
    steps.value.slice(0, step.value+1).every((s) => s.isCompleted)
    //steps.value[step.value].isCompleted == true
)

function goBackStep_Clicked()
{
    if(step.value>0){step.value--;}
}


const isSaving = ref(false)
async function goToNextStep_Clicked()
{
    //todo
    //check email link that should activate account 
    //https://mflow-ds.mis-implants.com/mflow/SignupActivate?id=253&t=e000e08d650147b5ae60f1e9a8be6e37
    //server returns error ????
    //// Ami2026!   sharbaky@zahav.net.il

    steps.value[step.value].showErros = !steps.value[step.value].isCompleted //show errors after click
    if(canGoToNextStep.value==false) return;        
    if(step.value<2){
        step.value++;        
    }else{        
        isSaving.value = true
        // test ui
            // alert("saving");//if all steps valid:
            // step.value=3
            // return

        newUser.value.User.Pass = password1.value //add the password
        const submit_data = {User: newUser.value.User,ClinicSurgeons:dentists.value}
        const { data, ok } = await requestApi('mflow/SignupInitData', submit_data, 'POST')
        try
        {
            console.log("res >>> ", data);
            if (data === "User created successfully") {
                step.value=3
            } 
            else if (data === "User with the same email already exists") {
                alert(data)
                return
            }
        } catch (error) {
            console.error('[err] Failed to create user', error)
        } finally {
        }        

    }
}

//////////////////////////////////////////////////////////////////////////////////////////////////////////
//  VALIDATE STEPS
//////////////////////////////////////////////////////////////////////////////////////////////////////////
const isEmpty = (v) =>
  v === null || v === undefined || (typeof v === 'string' ? v.trim() === '' : Number(v) < 0)

const step1problems = computed(() =>
{    
    const user = newUser.value?.User          // <- note .User
    if (!user) return []    
    const out = {
        errList:[],
        first_name:false,
        last_name:false,
        clinic_name:false,
        clinic_branch:false,
    }
    if(user.IsClinic)
    {
        if(isEmpty(user.ClinicName)) {out.errList.push('Clinic name'),out.clinic_name = true} //step1problems['first_name']
        if(isEmpty(user.ClinicBranch)) {out.errList.push('Branch name'),out.clinic_branch = true}
    }else
    {
        if(isEmpty(user.FirstName)) {out.errList.push('First name');out.first_name = true}
        if(isEmpty(user.LastName)) {out.errList.push('Last name');out.last_name = true}
    }
    return out
})    

const isUsaSelected = computed(() => {return newUser.value?.User.Country == 226})
const _emailError = computed(() => emailError.value)
const step2problems = computed(() =>
{    
    const user = newUser.value?.User // <- note .User
    if (!user) return []
    const out = {
        errList:[],
        street:false,
        street_no:false,
        city:false,
        country:false,
        zip:false,
        state:false,
        email:false,
        phone:false,
        mcenter:false
    }
    if(isEmpty(user.Street)) {out.errList.push('Street');out.street = true}
    if(isEmpty(user.StreetNo)) {out.errList.push('StreetNo');out.street_no = true}
    if(isEmpty(user.City)) {out.errList.push('City');out.city = true}
    if(isEmpty(user.Country)) {out.errList.push('Country');out.country = true}
    if(isEmpty(user.ZipCode)) {out.errList.push('ZipCode');out.zip = true}
    if(isEmpty(user.state) && isUsaSelected.value) {out.errList.push('State');out.state = true}
    if(!isEmpty(_emailError.value)) {out.errList.push(_emailError.value);out.email = true}
    if(isEmpty(user.Phone)) {out.errList.push('Phone');out.phone = true}
    if(mcenterOpts.value.length>0 && user.McenterID<0) {out.errList.push('Mcenter');out.mcenter = true}//check if mcenter options exists and item was selected 
    return out
})  
const step3problems = computed(() =>
{        
    const user = newUser.value?.User // <- note .User
    if (!user) return []
    const out = {
        errList:[],
        mainErr:'',
        password1:false,
        password2:false
    }
    if(isEmpty(password1.value)) {out.errList.push('Password1');out.password1 = true}
    if(isEmpty(password2.value)) {out.errList.push('Password2');out.password2 = true}
    if(!isPassStrengthValid.value) {out.errList.push('Weak password');out.mainErr = 'Weak password'}
    if(password1.value!=password2.value) {out.errList.push("Passwords don't match"); out.mainErr = "Passwords don't match"}
    return out
})  
watchEffect(() => {
    steps.value[0].isCompleted = step1problems.value.errList?.length === 0
    steps.value[1].isCompleted = step2problems.value.errList?.length === 0
    steps.value[2].isCompleted = step3problems.value.errList?.length === 0
})


</script>

<template>    
    <div class="stack" v-if="newUser!=null">
        <!-- step1problems={{ step1problems }} -->
        <!-- {{ steps }} -->
        <!-- step1problems={{ step1problems }}
        <br/>
        step2problems={{ step2problems }}
        <br/>
        step3problems={{ step3problems }}
        <br/>
        {{ steps }} -->
        <!-- CLIENT PROFILE PAGE -->
        <!-- userData = {{ userData }} -->
        <!-- auth.user = <br/>{{ auth.user }} -->
        
        <div class="mainCols">
            <div class="leftInfo">
                <div>
                    <h2 class="profile__name">New MFLOW Member Registration</h2>    
                    Already a member? 
                    <RouterLink style="color:var(--blueMain)" to="/login">Sign-In</RouterLink>
                </div>

                <div class="progressComp">
                    <UxLineProgress :items="steps" :disabled="step===3" :current-index="step" @select="onSelect">
                    </UxLineProgress>                    
                    <!-- <template #completed="{ item }"><CheckIcon /></template>
                    <template #pending="{ item }"><span>In progress</span></template> -->
                </div>

                <!-- <div>
                    IsClinic = {{ userData.User.IsClinic }}
                    <br/>
                    newUser = {{ userData.User }}
                </div> -->
                <!-- newUser = {{ userData.User.Country }} -->
                 <!-- step3problems = {{ step3problems }} -->

                 <div v-if="step==0" class="sectionWrap">
                    <SectionCard>
                        <template #icon><Contact :size="13"></Contact></template>
                        <template #title>Personal Information</template>                    
                        <!-- step1problems = {{ step1problems }} -->
                        <div class="docOrClinic" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px">
                            <UxCheckicon
                                label="I am a doctor"
                                :model-value="role === 'doctor'" @update:model-value="role = 'doctor';userData.User.IsClinic=false">
                                <template #icon>
                                    <User :strokeWidth="1"></User>
                                </template>
                            </UxCheckicon>
                            <UxCheckicon
                                label="We are a clinic"
                                :model-value="role === 'clinic'" @update:model-value="role = 'clinic';userData.User.IsClinic=true">
                                <template #icon>
                                    <Hospital :strokeWidth="1"></Hospital>
                                </template>
                            </UxCheckicon>
                        </div>
                        
                        <!-- <UxCheck v-model="userData.User.IsClinic" :label="'We are a clinic'"/> -->
                        <div class="section1cols" style="width: 100%;margin: 0 auto;padding:20px;" v-if="!userData.User.IsClinic">
                            <UxAutocomplete label="First name *" v-model="userData.User.FirstName" mode="text" placeholder="first name ..." variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[0].showErros && step1problems['first_name']" class="req" >Required</span></template>
                            </UxAutocomplete>                         
                            <UxAutocomplete label="Last name *" v-model="userData.User.LastName" mode="text" placeholder="last name ..." variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[0].showErros && step1problems['last_name']" class="req">Required</span></template>
                            </UxAutocomplete>                                                 
                        </div>

                        <div class="section1cols" style="width: 100%;margin: 0 auto;padding:20px;" v-else>
                            <UxAutocomplete label="Clinic Name *" v-model="userData.User.ClinicName" mode="text" placeholder="clinic name ..." variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[0].showErros && step1problems['clinic_name']" class="req" >Required</span></template>
                            </UxAutocomplete>                         
                            <UxAutocomplete label="Clinic Branch *" v-model="userData.User.ClinicBranch" mode="text" placeholder="clinic branch ..." variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[0].showErros && step1problems['clinic_branch']" class="req" >Required</span></template>
                            </UxAutocomplete>             
                            <div>
                                <div class="dentList">
                                    Dentist list: (optional)
                                </div>
                                <div class="section1cols">
                                    <div v-for="doc in dentists" class="section2cols">  
                                        <UxAutocomplete v-model="doc.first_name" mode="text" placeholder="first name ..." variant="filled" size="md" ></UxAutocomplete>                              
                                        <UxAutocomplete v-model="doc.last_name" mode="text" placeholder="last name..." variant="filled" size="md" ></UxAutocomplete>                              
                                    </div>              
                                    <div>
                                        <UxButton @click="addDentist()" theme="blue" :disabled="!dentistsValid">
                                            <template #icon><UserPlus :size="16"  /></template>
                                            Add dentist
                                        </UxButton>                                                       
                                    </div>
                                </div>
                            </div>
                            <!-- - dentistsValid={{ dentistsValid }} -->
                            <!-- = {{ dentists }}-->
                        </div>
                    </SectionCard>
                </div>
                
                <div class="card2cols" v-else-if="step==1">
                    <SectionCard>
                        <template #icon><Ship :size="13"></Ship></template>
                        <template #title>Delivery adress for the MGUIDE</template>   

                        <div class="section2cols">
                            <UxAutocomplete label="Street *" v-model="userData.User.Street" mode="text" placeholder="street ..." variant="filled" size="md" >
                                <template #labelR><span v-if="steps[1].showErros && step2problems['street']" class="req" >Required</span></template>
                            </UxAutocomplete>                         
                            <UxAutocomplete label="House No. *" v-model="userData.User.StreetNo" mode="text" placeholder="no ..." variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[1].showErros && step2problems['street_no']" class="req" >Required</span></template>
                            </UxAutocomplete>                         
                            <UxAutocomplete label="City *" v-model="userData.User.City" mode="text" placeholder="city ..." variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[1].showErros && step2problems['city']" class="req" >Required</span></template>
                            </UxAutocomplete>                             
                            <UxAutocomplete
                                label="Country *"
                                v-model="userData.User.Country"
                                :options="userData.Countries"
                                @change="onCountryChange()"
                                label-key="Nicename"
                                value-key="CountryID"
                                variant="filled"
                                size="md"
                                rounded="full"
                                placeholder="Select Country">
                                <template #labelR><span v-if="steps[1].showErros && step2problems['country']" class="req" >Required</span></template>
                            </UxAutocomplete>                              
                            <UxAutocomplete label="Zip Code *" v-model="userData.User.ZipCode" mode="text" placeholder="zip ..." variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[1].showErros && step2problems['zip']" class="req" >Required</span></template>
                            </UxAutocomplete>   
                            <UxAutocomplete v-if="isUsaSelected==true"
                                label="State" 
                                v-model="userData.User.state" 
                                :options="userData.States"
                                label-key="StateName"
                                value-key="StateName"
                                placeholder="state" variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[1].showErros && step2problems['state']" class="req" >Required</span></template>
                            </UxAutocomplete>         
                        </div>  
                        <div style="width:300px">
                            <UxCheck
                                v-model="userData.User.IsProUser"
                                :label="'I own an active MSOFT license'"
                            />   
                        </div>                                                                                     
                    </SectionCard>
                    <SectionCard>
                        <template #icon><Contact :size="13"></Contact></template>
                        <template #title>Contact details</template>    
                        <!-- <div id="tester for UxPillAnimated states">
                            <button @click="status = 'checking'">checking</button>
                            <button @click="status = 'available'">available</button>
                            <button @click="status = 'exists'">exists</button>
                            <button @click="status = 'failed'">failed</button>
                        </div> -->
                        <div class="section1cols">
                            <UxAutocomplete label="Email *" v-model="userData.User.Email" 
                                @change="onEmailChange" @onBlur="onEmailBlur" mode="text" placeholder="email ..." variant="filled" size="md" >   
                                <template #labelR>
                                    <span v-if="needEmailVerify==false && steps[1].showErros && step2problems['email']" class="req" >Required</span>                                    
                                    <UxPillAnimated
                                        v-if="needEmailVerify==true"
                                        :state="view.state"
                                        :theme="view.theme"
                                        :label="view.label"
                                        color-start="#94fcc1"
                                        color-end="var(--blueMain)">
                                        <template #icon>{{ view.icon }}</template>
                                    </UxPillAnimated>                                    
                                    <!-- <span><UxPill variant="purple"><template #icon><Crown :size="12"></Crown></template>Invalid</UxPill></span> -->
                                </template>
                            </UxAutocomplete>                         
                            <UxAutocomplete label="Phone *" v-model="userData.User.Phone" mode="text" placeholder="phone ..." variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[1].showErros && step2problems['phone']" class="req" >Required</span></template>
                            </UxAutocomplete>                         
                            <UxAutocomplete label="MobilePhone" v-model="userData.User.MobilePhone" mode="text" placeholder="mobile ..." variant="filled" size="md" >   
                            </UxAutocomplete>          
                            <!-- mcenterOptions.length = {{ mcenterOptions.length }}                     -->
                            <UxAutocomplete
                                :disabled="!mcenterOpts.length>0"
                                label="Select Mcenter *" 
                                v-model="userData.User.McenterID" 
                                :options="mcenterOpts"
                                label-key="label"
                                value-key="value"
                                placeholder="select" variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[1].showErros && step2problems['mcenter']" class="req" >Required</span></template>
                            </UxAutocomplete>                                                       
                        </div>
                    </SectionCard>
                </div>

                <!-- /////////////////////////////////// STEP 3 //////////////////////////////////////////// -->
                <div class="sectionWrap" v-else-if="step==2">
                    <SectionCard >
                        <template #icon><ShieldCheck :size="13"></ShieldCheck></template>
                        <template #title>Security Setup</template>
                        <div class="section1cols" style="margin:0 auto;padding:0px 20px 20px 20px;width: 100%;">
                            <!-- isPassStrengthValid==={{ isPassStrengthValid }} -->
                            <UxPasswordMeter
                                :password="password1"
                                :min-length="8"
                                :need-uppercase="true"
                                :need-numbers="true"
                                :need-symbols="false"
                                @change="isPassStrengthValid = $event.valid"
                            />                         
                            <UxAutocomplete
                                label="Password" v-model="password1" mode="text" 
                                :type = "isShowPassword === true ? 'text' : 'password'"
                                placeholder="Password ..." variant="filled" size="md" >   
                                <template #labelR>
                                    <span v-if="steps[2].showErros && step3problems['password1']" class="req" >
                                        Required
                                        <!-- {{ step3problems['mainErr'].length>0 ? step3problems['mainErr']:'Required' }}   -->
                                    </span>
                                </template>                                
                            </UxAutocomplete>
                            <UxAutocomplete
                                label="Confirm password" 
                                :type = "isShowPassword === true ? 'text' : 'password'"
                                v-model="password2" 
                                mode="text" 
                                placeholder="Confirm password ..." variant="filled" size="md" >   
                                <template #labelR><span v-if="steps[2].showErros && step3problems['password2']" class="req" >Required</span></template>                                
                            </UxAutocomplete>                         

                            <div  v-if="step3problems['mainErr'].length>0 && password1.length>0 && password2.length>0">
                                <span class="req">
                                    {{ step3problems['mainErr'] }}
                                </span>                                                     
                            </div>

                            <div style="padding-top: 10px;">
                                <UxSwitch v-model="isShowPassword" theme="navy">
                                    Show password
                                </UxSwitch>      
                            </div>
                        </div>
                    </SectionCard>           
                </div>    

                <!-- /////////////////////////////////// STEP 4 - AFTER SUBMIT  //////////////////////////////////////////// -->
                <div class="sectionWrap" v-else-if="step==3">
                    <SectionCard>
                        <template #icon><Check :size="13"></Check></template>
                        <template #title>Your account has been created successfully</template>
                        <div class="section1cols" style="margin:0 auto;padding:0px 20px 20px 20px;width: 100%;">
                            <!-- loc('account_created_suc') -->
                            <!-- loc('email_sent_to_you') -->
                            <!-- loc('click_ver_code') -->                             
                             An email has been sent to you.
                             <br/>
                             please click the verification link
                        </div>
                    </SectionCard>
                </div>

                <div style="display: flex; width: 50%; margin: auto" v-if="step<3">
                    <div style="display: inline-flex; margin-left: auto;gap: 12px;">
                        <UxButton @click="goBackStep_Clicked()" theme="light" v-if="step>0" :disabled="isSaving">
                            Back <template #icon><ArrowLeft :size="16"  /></template>
                        </UxButton>                        
                        <UxButton @click="goToNextStep_Clicked()" theme="blue" :disabled="isSaving">
                            {{isSaving ? 'Saving' :  step < 2 ? 'Next':'Sign Up' }}
                            <template #iconR>
                                <ArrowRight :size="16" v-if="isSaving==false" />
                                <Ellipsis :size="16" v-else />
                            </template>
                        </UxButton>                        
                    </div>
                </div>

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
        max-width: 1000px;
        flex-direction: column;
        margin: 0 auto;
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
    .progressComp
    {
        padding: 20px 50px 0px 50px;
    }

    .sectionWrap
    {
        width: 50%;margin: 0 auto;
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
        grid-template-columns: 1.2fr 1fr;
        gap: 12px;
    }
    .section1cols
    {
        display: grid;
        grid-template-columns: 1fr;
        gap: 16px;
    }    
    .section2cols
    {
        display: grid;
        grid-template-columns: 1fr 1fr;
        column-gap: 12px;
        row-gap: 16px;
    }
    .docOrClinic
    {
        display: grid; 
        grid-template-columns: 1fr 1fr; gap: 20px;
        width: 100%;
        margin:  0 auto;
        padding: 0px 20px;
    }
    .dentList
    {
        font-size: 11px;
        font-weight: 500;
        color: var(--ui-text);
        margin-top: 3px;
        padding-top: 10px;
        padding-bottom: 8px;
        border-top:solid 1px #e2e2e2;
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

    .req
    {
        color: var(--danger);
        font-size: 10px;
        border: solid 1px var(--danger);
        padding: 1px 4px;
        border-radius: 4px;
        animation: fadeIn 0.4s ease-in-out forwards;
        position: relative;
    }
    @keyframes fadeIn {
        from {opacity: 0;top: 5px;}
        to {opacity: 1;top: 0px;}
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
