<script setup>
import { isValidEmail } from '@/utils/appUtils'
import { useRoute } from 'vue-router'
import { requestApi } from '@/stores/api'
import { computed, ref ,onMounted, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useOptionsStore } from '@/stores/options'
import { useUsersStore } from '@/stores/users'
const route = useRoute()

import UxPill   from '@/components/UxPill.vue'
import UxAutocomplete   from '@/components/UxAutocomplete.vue'
import UxCheck          from '@/components/UxCheck.vue'
import UxButton         from '@/components/UxButton.vue'
import UxCheckicon      from '@/components/UxCheckicon.vue'
import UxSwitch         from '@/components/UxSwitch.vue'
import SectionCard from '@/components/SectionCard.vue'
import FormField from '@/components/FormField.vue'
import BaseButton from '@/components/BaseButton.vue'
import { 
        Crown,BadgeCheck,Contact,MapPin,Toolbox,BellRing,ArrowRight,ArrowLeft,UserPlus,Hospital,User,ShieldCheck,Ship,
        Trash2,TriangleAlert, RefreshCcw, Archive, CircleDot } from 'lucide-vue-next'

const auth = useAuthStore()
const usersStore = useUsersStore()

////////////////////////////////////////////////////////////////////////////////////////////////////
//  EMAIL VERIFY
////////////////////////////////////////////////////////////////////////////////////////////////////
const emailError = ref("")
</script>


<template>    
    <div class="stack">        
        <div class="mainCols">
            <div class="leftInfo">
                <div>
                    <h2 class="profile__name">Retrieve password</h2>    
                    Already a member? <RouterLink style="color:var(--blueMain)" to="/login">Sign-In</RouterLink>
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

    @media (max-width: 560px) {

    }




</style>
