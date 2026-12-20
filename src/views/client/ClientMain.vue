<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import FormField from '@/components/FormField.vue'
import BaseButton from '@/components/BaseButton.vue'

//import HomeOrdercards         from '@/views/home/HomeOrdercards.vue'
//import ClientOrders         from '@/views/client/com/ClientOrders.vue'

import Orders         from '@/views/Orders.vue'

const auth = useAuthStore()

// const name = ref(auth.user.name)
// const email = ref(auth.user.email)
// const saved = ref(false)

const selectedStatusIds = ref([]) // e.g. ['shipped', 'returned']
</script>

<template>    
    <div class="stack">
        <!-- auth={{ auth.viewMode }} -->
        <!-- <div>
            <HomeOrdercards            
                :selectable="true"
                v-model:selected-item-ids="selectedStatusIds">
            </HomeOrdercards> 
        </div> -->
        <div>
            <!-- auth.viewMode === {{ auth.viewMode }} -->
            <Orders 
                :viewMode="'client'">
            </Orders>
        </div>
    </div>
</template>

<style scoped>
    .stack
    {
        padding: 0px 20px;
        display: flex;
        width: 100%;
        flex-direction: column;
    }
</style>
