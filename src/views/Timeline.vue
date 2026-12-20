<script setup>
    import { ref } from 'vue'
    import { useUsersStore } from '../stores/users'
    import { formatDate } from '../stores/mockUtils'
    import { Users, UserCheck, UserPlus, Trash2 } from 'lucide-vue-next'

    import OrdersTimeline  from '../components/OrdersTimeline.vue'
    import timelineData from '../data/sample_timelines.json'

    const store = useUsersStore()
    const showAddModal = ref(false)
    const newUser = ref({ name: '', email: '', role: 'Viewer' })
</script>

<template>
  <OrdersTimeline :orders="timelineData" />
</template>

<style scoped>
</style>
