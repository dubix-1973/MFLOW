<script setup>
    import { ref } from 'vue'
    import { appMode,isAdmin } from '../config'
    import Header from "@/views/client/com/Header.vue";
    import { useAuthStore } from '@/stores/auth'

    const auth = useAuthStore()
    const lang = ref("EN");
</script>

<template>
    <!-- <span style="color:#fff;">{{ auth.user.data.City }}</span> -->

  <Header
    v-model:language="lang"
    :user="{ 
        name: auth.user.name, 
        specialty: auth.user.data.City }"
        has-notifications
        @profile = "$router.push({ name: 'profile' })"
        @new-order="$router.push({ name: 'order' })"
  />
    <!-- @notifications="..."
    @profile="..."
    @logout="..." -->

  <div class="client-shell">
    <!-- isAdmin === {{ isAdmin  }}<br/>appMode === {{ appMode }}<br/> -->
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
