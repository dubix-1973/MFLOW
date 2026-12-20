<script setup>
    import { computed, onMounted ,ref ,watch } from 'vue'
    import { useUsersStore } from '@/stores/users'
    import { useAuthStore } from '@/stores/auth'

    import UxButton from '@/components/UxButton.vue'
    import UxDropdown from '@/components/UxDropdown.vue'
    import UxAutocomplete from '@/components/UxAutocomplete.vue'
    import UxSwitch from '@/components/UxSwitch.vue'
    import {TriangleAlert,TableProperties,Settings,MapPin,User,Users,MonitorCog,RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'    

    const store = useUsersStore()
    const auth = useAuthStore()
    const saving = ref(false)
    const password1 = ref('')
    const password2 = ref('')
    const isShowPassword = ref(false)
    const errorMsg = ref('')

    const props = defineProps({
        itemId: { type: [String, Number, null], default: null }
    })

    watch(
        () => props.itemId,
        (newVal, oldVal) => {if (newVal) loadItemData(newVal)},
        { immediate: true } // also runs once on mount, in case the prop already has a value
    )


    function checkPasswords()
    {
        password1.value = password1.value.trim();
        password2.value = password2.value.trim();
        if(password1.value != password2.value)
        {
            errorMsg.value = "Passwords do not match"
            return false
        }

        //check regex rules
        if(password1.value.length<8 || password1.value.length>12)
        {
            errorMsg.value = "Password must be 8 chars and max 12 chars"
            return false;
        }

        const validPattern = /^[a-zA-Z0-9]+$/
        if(!validPattern.test(password1.value))
        {
            errorMsg.value = "Password can only contain English letters and numbers"
            return false
        }

        errorMsg.value = '';
        return true
    }

    async function saveUser()
    {
        if(saving.value || !checkPasswords())
            return
        saving.value=true;
        try {
            var xRes = {p:password1.value,uid:props.itemId};
            const suc = await store.updatePassword(xRes);
            if(suc)
            {
                isShowPassword.value=false
            }
        } finally 
        {
            saving.value = false
        }        
    }

    async function loadItemData(id) 
    {
        //nothing to load here 
        //we only update the password 
    }
    
</script>

<template>
    <div class="order-tab-content">
        <div class="grid-container">

            <div class="title-column">
                <User :strokeWidth="1"></User>
                <b>Reset Password (Use letter & numbers only)</b>
            </div>
            <UxAutocomplete
                label = "Password" v-model="password1" placeholder="Enter password..."
                mode="text"
                @onKeyup = "checkPasswords"
                :type = "isShowPassword ? 'text':'password'"
                variant="filled"
                size="md">   
            </UxAutocomplete>  
            <UxAutocomplete
                label = "Verify paasword" v-model="password2" placeholder="Verify password..."
                mode="text"
                @onKeyup = "checkPasswords"
                :type = "isShowPassword ? 'text':'password'"
                variant="filled"
                size="md">   
            </UxAutocomplete>  
            <br/>
            <UxSwitch v-model="isShowPassword">
                {{ isShowPassword ? 'Hide password' : 'Show password' }}
            </UxSwitch>
            
            <div v-if="errorMsg.length>0" style="padding-top: 10px;">
                <div class="errMsg">
                    <TriangleAlert size="18" color="red"></TriangleAlert>
                    <span>{{ errorMsg }}</span>
                </div>
            </div>
        </div>            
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
        grid-template-columns: 1fr;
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
        color: var(--blueMain);
    }

    .errMsg
    {
        display: flex;
        gap:10px;
        align-items: center;
        font-size: 12px;
        font-weight: bold;
    }
    

</style>