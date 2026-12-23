<!-- layouts/RoleLayout.vue -->

<script setup>
    import { computed } from 'vue'
    import { useAuthStore } from '@/stores/auth'
    import AdminLayout from './AdminLayout.vue'
    import ClientLayout from './ClientLayout.vue'
    import PublicLayout from './PublicLayout.vue'
    
    const auth = useAuthStore()
    const layout = computed(() => (auth.viewMode === 'admin' ? AdminLayout : ClientLayout))
</script>

<template>

    <!-- <div style="background-color: red;color:white !important;padding: 20px;">
        viewMode==={{auth.viewMode}}
    </div> -->
    
  <component :is="layout" />
</template>


