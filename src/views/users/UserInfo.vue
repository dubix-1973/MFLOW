<script setup>
    //https://mflow-ds.mis-implants.com/mflow/xMflowUsers/99
    const emit = defineEmits(['user_changed'])

    import { computed, onMounted ,ref ,watch } from 'vue'
    import { useUsersStore } from '@/stores/users'
    import { useAuthStore } from '@/stores/auth'

    import UxButton from '@/components/UxButton.vue'
    import UxDropdown from '@/components/UxDropdown.vue'
    import UxAutocomplete from '@/components/UxAutocomplete.vue'
    import UxSwitch from '@/components/UxSwitch.vue'

    import {TableProperties,Settings,MapPin,User,Users,MonitorCog,RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

    const store = useUsersStore()
    const auth = useAuthStore()
    const saving = ref(false)
    const creatingGdpID = ref(false)

        
    const distList = computed(  () => store.filtersOptions?.distributers ?? [])        
    const mcentersList = computed(  () => store.filtersOptions?.mcenters ?? [])
    const countriesList = computed( () => store.filtersOptions?.countries ?? [])
    const statesList = computed( () => store.filtersOptions?.states ?? [])

    const userTypes = 
        [
            {id:2,name:'Doctor'},
            {id:3,name:'Distributer'},
            {id:5,name:'Mcenter Admin'}
        ]

    const userLoadedData = ref(null)
    const userGdpMappingLoadedData = ref(null)

    const props = defineProps({
        itemId: { type: [String, Number, null], default: null }
    })

    watch(
        () => props.itemId,
        (newVal, oldVal) => {if (newVal) loadItemData(newVal)},
        { immediate: true } // also runs once on mount, in case the prop already has a value
    )

    async function createGdpId() 
    {
        //REQUEST FOR A NEW GDP-ID
        creatingGdpID.value = true;
        var temp = await store.loadUserData(props.itemId,"xRequestGdpID");
        creatingGdpID.value = false;
        
        //RELOAD ALL INFORMATION
        loadItemData(props.itemId);
    }

    async function saveUser()
    {
        if(saving.value)
            return
        saving.value=true;
        try {
            await store.updateUser(userNormalData);
        } finally 
        {
            saving.value = false
            ////reloadList();
            //if(isStatusChanged)
            //{
               // emit('status_changed')////reload the main list if status has changed
            //}
        }        
    }

    const userNormalData = ref({})

    async function loadItemData(id) 
    {
        userLoadedData.value = [];
        userLoadedData.value = await store.loadUserData(id,"xMflowUsers");
        
        userGdpMappingLoadedData.value = null;
        userGdpMappingLoadedData.value = await store.loadUserData(id,"xGetGdpUserMapping");

        userNormalData.value = {
            ...userLoadedData.value,
            userRole:Number(userLoadedData.value.userRole),
            Country: Number(userLoadedData.value.Country)
        };        
    }
    const userMainData = computed(() => 
    {
        return userLoadedData.value;
    })  
    // const orderData = computed(() => 
    // {
    //     return orderLoadedData.value?.Order?.Order ?? {}
    // })      
    
</script>

<template>
    <div class="order-tab-content">
        <div class="grid-container">

            <div class="title-column">
                <User :strokeWidth="1"></User>
                <b>Personal Information</b>
            </div>
            <div></div>

            <UxDropdown
                v-if="auth.isUserMasterAdmin"
                label = "User Type" v-model="userNormalData.userType" placeholder="user Type..."
                :options="userTypes"
                label-key="name"
                value-key="id"
                mode="text"
                variant="outline"
                size="md">   
            </UxDropdown>                  
            <UxDropdown
                v-if="auth.isUserMasterAdmin"
                label = "User Role" v-model="userNormalData.userRole" placeholder="user Role..."
                mode="text"
                :options="userTypes"
                label-key="name"
                value-key="id"
                variant="outline"
                size="md">   
            </UxDropdown>    
            <UxAutocomplete
                label = "Last name"
                v-model="userNormalData.LastName"
                mode="text"
                placeholder="Last name..."
                variant="filled"
                size="md">   
            </UxAutocomplete>  
            <UxAutocomplete
                label = "First name"
                v-model="userNormalData.FirstName"
                mode="text"
                placeholder="First name..."
                variant="filled"
                size="md">   
            </UxAutocomplete>                  
            <UxAutocomplete
                label = "Last name"
                v-model="userNormalData.LastName"
                mode="text"
                placeholder="Last name..."
                variant="filled"
                size="md">   
            </UxAutocomplete>                   
            <UxAutocomplete
                label = "Email"
                v-model="userNormalData.Email"
                mode="text"
                placeholder="Email..."
                variant="filled"
                size="md">   
            </UxAutocomplete>                  
            <UxAutocomplete
                label = "Phone"
                v-model="userNormalData.Phone"
                mode="text"
                placeholder="Phone..."
                variant="filled"
                size="md">   
            </UxAutocomplete> 


            <div></div>
            <div class="title-column">
                <MapPin :strokeWidth="1"></MapPin>
                <b>Address Information</b>
            </div>
            <div></div>

            <!-- {{ countriesList }} -->
            <!-- userLoadedData.Country={{ userLoadedData.Country }} -->

            <UxAutocomplete
                label="Country"
                v-model="userNormalData.Country"
                :options="countriesList"
                label-key="Nicename"
                value-key="CountryID"
                variant="filled"
                size="md"
                rounded="full"
                placeholder="Select Country">
            </UxAutocomplete>
            <UxAutocomplete
                label="State"
                v-model="userNormalData.state"
                :options="statesList"
                label-key="StateName"
                value-key="StateCode"
                variant="filled"
                size="md"
                rounded="full"
                placeholder="Select State">
            </UxAutocomplete>             

            <UxAutocomplete
                label = "Address" v-model="userNormalData.Address" placeholder="Address..."
                mode="text"
                variant="filled"
                size="md">   
            </UxAutocomplete>                  
            <UxAutocomplete
                label = "City" v-model="userNormalData.City" placeholder="City..."
                mode="text"
                variant="filled"
                size="md">   
            </UxAutocomplete>   
            <UxAutocomplete
                label = "Zip code" v-model="userNormalData.ZipCode" placeholder="Zip..."                
                mode="text"                
                variant="filled"
                size="md">   
            </UxAutocomplete>   
            <UxAutocomplete
                label = "Street" v-model="userNormalData.Street" placeholder="Street..."                
                mode="text"
                variant="filled"
                size="md">   
            </UxAutocomplete>  
            <UxAutocomplete
                label = "Street No." v-model="userNormalData.StreetNo" placeholder="StreetNo..."
                mode="text"
                variant="filled"
                size="md">   
            </UxAutocomplete>  
            
            <div></div>
            <div class="title-column">
                <Users :strokeWidth="1"></Users>
                <b>Clinic Information</b>
            </div>
            <div></div>
            <UxSwitch v-model="userNormalData.IsClinic" theme="navy">Is Clinic</UxSwitch>
            <div></div>
            <UxAutocomplete
                label = "Clinic Name" v-model="userNormalData.ClinicName" placeholder="Clinic Name..."                
                mode="text"
                variant="filled"
                size="md">   
            </UxAutocomplete>  
            <UxAutocomplete
                label = "Clinic Branch" v-model="userNormalData.ClinicBranch" placeholder="Clinic Branch..."                
                mode="text"
                variant="filled"
                size="md">   
            </UxAutocomplete>  

            <div class="title-column">
                <Settings :strokeWidth="1"></Settings>
                <b>System Information</b>
            </div>
            <div></div>
            <div style="display: flex;gap: 20px;">
                <UxSwitch v-model="userNormalData.Active" theme="navy">Active</UxSwitch>
                <UxSwitch v-model="userNormalData.IsEmailVerified" theme="navy">Email Verified</UxSwitch>
                <UxSwitch v-model="userNormalData.IsProUser" theme="navy">Pro User</UxSwitch>
            </div>
            <div></div>
            
            <UxAutocomplete
                label="MCenter"
                v-model="userNormalData.McenterID"
                :options="mcentersList"
                label-key="McenterName"
                value-key="id"
                variant="filled"
                size="md"
                rounded="full"
                placeholder="Select MCenter">
            </UxAutocomplete>            
            <UxAutocomplete
                label="Distributer"
                v-model="userNormalData.DistributerID"
                :options="distList"
                label-key="FirstName"
                value-key="userID"
                variant="filled"
                size="md"
                rounded="full"
                placeholder="Select Distributer">
            </UxAutocomplete>       
            <UxAutocomplete
                label = "GDP ID" v-model="userNormalData.PwsID" placeholder="GDP ID"                
                mode="text"                
                variant="filled"
                size="md">   
            </UxAutocomplete> 
            <UxAutocomplete
                label = "M3 ID" v-model="userNormalData.MovexID" placeholder="M3 ID"                
                mode="text"                
                variant="filled"
                size="md">   
            </UxAutocomplete> 
            
            <UxButton @click="createGdpId()" v-if="userNormalData.PwsID?.length == 0" theme="navy" style="width:130px;">
                {{ creatingGdpID ? 'Creating GDP ID...' : 'Create GDP ID' }}
            </UxButton>            
        </div>            

        <div style="padding-top: 40px;">
            <div class="title-column">
                <TableProperties :strokeWidth="1"></TableProperties>
                <b>GDP Mapping</b>
            </div>            
            <textarea disabled style="width: 100%;height: 150px;" 
                v-model="userGdpMappingLoadedData" />
        </div>

        <!-- {{ userMainData }}
        <br/><br/><br/><br/><br/>
        {{ userNormalData }} -->

    </div>
    
    <div class="datatable-footer-controls">
        <UxButton @click="saveUser()" theme="navy">
            {{ saving ? 'Updating...' : 'Save' }}
        </UxButton>
    </div>  
</template>

<style scoped>
    .grid-container {
        display: grid;
        grid-template-columns: 1fr 1fr;
        height: auto;
        gap: 10px;
    }

    .fixed-column, 
    .flex-column {
        padding: 2px;
    }

    .title-column:first-child
    {
        padding-top: 0px;
    }
    .title-column
    {
        display: flex;
        align-items: center;
        padding-top: 30px;
        padding-bottom: 10px;
    }
    .title-column b
    {
        padding-left: 5px;
        color:var(--blueMain);
    }

    @media (max-width:1000px) {
    .grid-container {
        grid-template-columns: 1fr;
    }


        
    }
</style>