<script setup>
import { ref } from 'vue'
import Sidebar from '../components/Sidebar.vue'
import TopHeader from '../components/TopHeader.vue'
import { appMode,isAdmin } from '../config'

const sidebarWidth = ref('236px')

function handleSidebarToggle(isCollapsed) {
  sidebarWidth.value = isCollapsed ? '76px' : '236px'
}
</script>

<template>
  <div class="admin-shell">
    <Sidebar @toggle="handleSidebarToggle" />
    <div class="main-column gradientBg" :style="{ '--sidebar-width': sidebarWidth }">
      <TopHeader />
      <main class="page-content">
        <!-- isAdmin === {{ isAdmin  }}<br/>
        appMode === {{ appMode }} -->

        <router-view />
      </main>
    </div>
  </div>
</template>

<style scoped>
.admin-shell {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
}

.main-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  width: calc(100% - var(--sidebar-width));

  min-height: 100vh;


}

.page-content {
  flex: 1;
  padding: 5px 28px 28px 28px;
  max-width: 3400px;
  width: 100%;
}
</style>
