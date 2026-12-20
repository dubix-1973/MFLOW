<script setup>
    
    const emit = defineEmits(['user_changed'])

    import { computed, onMounted ,ref ,watch } from 'vue'
    import { useUsersStore } from '@/stores/users'
    import { useAuthStore } from '@/stores/auth'

    import UxButton from '@/components/UxButton.vue'
    import UxDropdown from '@/components/UxDropdown.vue'
    import UxAutocomplete from '@/components/UxAutocomplete.vue'
    import UxSwitch from '@/components/UxSwitch.vue'

    import {TableProperties,MapPin,User,Users,MonitorCog,RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

    const store = useUsersStore()
    const auth = useAuthStore()
    const saving = ref(false)

    const userLoadedData = ref(null)
    const props = defineProps({
        itemId: { type: [String, Number, null], default: null }
    })

    watch(
        () => props.itemId,
        (newVal, oldVal) => {if (newVal) loadItemData(newVal)},
        { immediate: true } // also runs once on mount, in case the prop already has a value
    )

    async function saveUser()
    {
        if(saving.value)
            return
        saving.value=true;
        try {
            /////////await store.xSurgeons(userNormalData);
        } finally 
        {
            saving.value = false
            loadItemData(props.itemId);
        }        
    }

    const normalSurgens = ref({})

    async function loadItemData(id) 
    {
        userLoadedData.value = [];
        userLoadedData.value = await store.loadUserData(id,"xSurgeons");

        //remove empty items and add a default element 
        //before saving check:
        //if an item has an id it must have names values
        //if id is -1 and fields are empty dont send it to the api

        normalSurgens.value = [...userLoadedData.value.surgeons.filter
            (
                (item) => item.first_name != null && item.first_name.trim() !== ''
            ),
            { id: -1, first_name: '', last_name: '', active: true }
        ]

        // normalSurgens.value = userLoadedData.value.surgeons.filter(
        //     (item) => item.first_name?.toString().trim() !== ''  && item.first_name != null
        // );        

        //add new item 

        // userNormalData.value = userLoadedData.value.filter((item) => {
        //     const name = item.first_name;
        //     return name != null && String(name).trim() !== '';
        // });

        //todo:
        //remove null elements

        // userNormalData.value = {
        //     ...userLoadedData.value,
        //     userRole:Number(userLoadedData.value.userRole),
        //     Country: Number(userLoadedData.value.Country)
        // };        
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
        
            <div class="item-row" v-for="(item, i) in normalSurgens" :key="item.id">
                <!-- {{ item }} -->
                <!-- <span>{{ item.id }}</span> -->
                <User color="var(--uxBlueNavyBg)" size="18"></User>
                <input 
                    v-model="item.first_name" 
                    :class="{ 'is-empty': (!item.first_name || item.first_name.length === 0) && item.id>-1 }"     
                    :placeholder="item.id<0 ? 'Add new first name...' : 'First name...'" />

                <input 
                    v-model="item.last_name"  
                    :class="{ 'is-empty': (!item.last_name || item.last_name.length === 0) && item.id>-1 }"     
                    :placeholder="item.id<0 ? 'Add new last name...' : 'Last name...'"/>
                <UxSwitch v-model="item.active" theme="navy">Active</UxSwitch>
            </div>        

        </div>            
        <!-- {{ userMainData }}
        <br/><br/><br/><br/><br/>
        {{ userNormalData }} -->
    </div>
    
    <!-- normalSurgens = {{ normalSurgens }} -->

    <!-- {{ userLoadedData.surgeons }} -->

    <div class="datatable-footer-controls">
        <UxButton @click="saveUser()" theme="navy">
            {{ saving ? 'Updating...' : 'Save' }}
        </UxButton>
    </div>  
</template>

<style scoped>
    .grid-container {
        display: block;
        min-height: 470px;
    }
    .item-row
    {
        width: auto;
        display: grid;
        grid-template-columns: 20px 250px 250px 100px;
        height: auto;
        gap: 10px;
        padding: 5px 0px;
        align-items: center;
    }
    .item-row input
    {
        padding: 15px 15px;
    }
    .item-row input.is-empty {
        border-color: #e11d48; /* example: red border to flag it's empty */
    }

    @media (max-width:1000px) {
    .item-row
    {
        grid-template-columns: 1fr;
        padding-bottom: 40px;
        border-bottom: solid 1px #949191;
    }        
        
    }
</style>