<script setup>
    import { ref } from 'vue'
    import { appMode,isAdmin } from '../config'
    import Header from "@/views/client/com/Header.vue";
    import { useAuthStore } from '@/stores/auth'

    const auth = useAuthStore()
    const lang = ref("EN");
</script>

<template>
  <Header :showControls="false" :user="{name: '', specialty: '' }"/>
  <!-- <span style="color:#fff;">{{ auth.user.data.City }}</span> -->
  <div class="client-shell">
    <router-view />
  </div>
</template>


<style scoped>
.client-shell {
  display: flex;
  min-height: 100vh;
  background: #f9fafc;
  padding-top: 100px;
  padding-bottom: 100px;
}

</style>
