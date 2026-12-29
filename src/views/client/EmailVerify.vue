<script setup>
import { isValidEmail } from '@/utils/appUtils'
import { requestApi } from '@/stores/api'
import { computed, ref ,onMounted, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useUsersStore } from '@/stores/users'
import SectionCard from '@/components/SectionCard.vue'
import UxPillAnimated   from '@/components/UxPillAnimated.vue'
import UxButton         from '@/components/UxButton.vue'


import { useRoute, useRouter } from 'vue-router'
const route = useRoute()
const router = useRouter()



const auth = useAuthStore()
const usersStore = useUsersStore()
const verificationVals = ref({id:-1,t:-1})

import { 
        Check,Crown,BadgeCheck,Contact,MapPin,Toolbox,BellRing,ArrowRight,ArrowLeft,UserPlus,Hospital,User,ShieldCheck,Ship,Ellipsis,
        Trash2,TriangleAlert, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'


onMounted(async () => 
{
    const { id, t } = route.query
    if (id && t) {
        
        verificationVals.value.id = route.query.id
        verificationVals.value.t = route.query.t        
        await verifyUserToken()
    }
})

const isVerifying = ref(false)
const accountVerified = ref(false)

function signIn()
{
    router.push({ name: 'login' })
}

async function verifyUserToken()
{    
    accountVerified.value = false
    isVerifying.value = true
    const { data, ok } = await requestApi('mflow/SignupActivate?id='+verificationVals.value.id+'&t='+verificationVals.value.t, null, 'POST')
    //?id=253&t=e000e08d650147b5ae60f1e9a8be6e37
    //https://mflow-ds.mis-implants.com/mflow/SignupActivate?id=253&t=e000e08d650147b5ae60f1e9a8be6e37
    try
    {
        console.log("verifyUserToken >>> ", data);
        if (data === "ok" || data === "User email already verified") {
            accountVerified.value = true
            status.value = 'verified'
        }
        if(data === "Can't validae user")
        {
            status.value = 'invalid'    
        }
    } catch (error) {
        console.error('[err] Failed to verify user', error)
        status.value = 'invalid'

    } finally {
        isVerifying.value = false
    }        
}



const status = ref('checking') // idle | checking | available | exists | failed
const views = {
  idle:      { state: 'stop',  theme: 'neutral', label: 'Not checked',    icon: '✉' },
  checking:  { state: 'start', theme: 'neutral', label: 'Working on it',      icon: '…' },
  verified: { state: 'stop',  theme: 'success', label: 'Verified',      icon: '✓' },
  exists:    { state: 'stop',  theme: 'error',   label: 'Error', icon: '✕' },
  failed:    { state: 'stop',  theme: 'neutral', label: 'Could not verify', icon: '!' },
  invalid:    { state: 'stop',  theme: 'error', label: 'Could not verify', icon: '!' }
}
const view = computed(() => views[status.value])

</script>

<template>    
    <div class="stack">        
        <div class="mainCols">

            <SectionCard>
                <template #icon><Check :size="13"></Check></template>
                <template #title>Verifying Account</template>

                <div style="margin:0 auto;padding:0px 20px 20px 20px;width: 100%;">
                    <UxPillAnimated
                        :state="view.state"
                        :theme="view.theme"
                        :label="view.label"
                        color-start="#94fcc1"
                        color-end="var(--blueMain)">
                        <template #icon>{{ view.icon }}</template>
                    </UxPillAnimated>                      

                    <div class="mainCols" v-if="isVerifying===false && accountVerified===true">
                        <div>
                            Congratulations! Account has been verified
                            <!-- loc('congratulations_account_is_verified')                                     -->
                        </div>
                        <div>
                            <UxButton @click="signIn()" theme="blue">
                                Sign In <template #iconR><ArrowRight :size="16" /></template>
                            </UxButton>                                   
                        </div>
                        
                    </div>
                </div>
            </SectionCard>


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

   .mainCols
    {
        width: 100%;
        display: flex;
        flex-direction: column;
        gap: 20px;
        padding-top: 20px;
    }

    @media (max-width: 560px) {

    }




</style>
