<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

const emit = defineEmits(['toggle'])
import {
  PackageSearch,
  Users,
  Building2,
  Globe2,
  Settings,
  BarChart3,
  LogOut,
  House,
  PanelLeft,
  FlaskConical
} from 'lucide-vue-next'

import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const isCollapsed = ref(true)

const sidebarClass = computed(() => (isCollapsed.value ? 'sidebar collapsed' : 'sidebar'))

const navItems = [
  { name: 'home', label: 'Home', icon: House },  
  { name: 'orders', label: 'Orders', icon: PackageSearch },  
  { name: 'users', label: 'Users', icon: Users },
  { name: 'mcenters', label: 'Mcenters', icon: Building2 },
  { name: 'countries', label: 'Countries', icon: Globe2 },
  { name: 'settings', label: 'Settings', icon: Settings }
]

// { name: 'timeline', label: 'Timeline', icon: PackageSearch },
//   { name: 'reports', label: 'Reports', icon: BarChart3 },
//   { name: 'settings', label: 'Settings', icon: Settings }

function handleLogout() {
  auth.logout()
  router.push({ name: 'login' })
}

function toggleSidebar() {
  isCollapsed.value = !isCollapsed.value
  emit('toggle', isCollapsed.value)
}
</script>

<template>

  <aside :class="sidebarClass">
    <div class="brand">
      <img v-if="!isCollapsed" class="brand-logo" src="/assets/img/logo.svg" alt="Logo" />
      <span class="collapse-btn" @click="toggleSidebar" :title="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'">
        <PanelLeft :size="16" color="#ffffff" />
      </span>
    </div>

    <nav class="nav">            
      
      <a v-if="auth.useTestEnvironment===true" class="nav-item disabled" :class="{ collapsed: isCollapsed }" title="DEV MODE">
        <span class="nav-indicator" />
        <FlaskConical color="#ff0036" :size="22" :stroke-width="1.5" class="nav-icon"></FlaskConical>
        <span v-if="!isCollapsed" class="nav-label-text">DEV MODE</span>
      </a>

      <!-- <span class="nav-label">Workspace</span> -->
      <RouterLink
        v-for="item in navItems"
        :key="item.name"
        :to="{ name: item.name }"
        class="nav-item"
        :class="{ active: route.name === item.name, collapsed: isCollapsed }"
        :title="item.label"
      >
        <span class="nav-indicator" />
        <component :is="item.icon" :size="22" :stroke-width="1.2" class="nav-icon" />
        <span v-if="!isCollapsed" class="nav-label-text">{{ item.label }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar-footer">
      <div class="user-chip" :class="{ collapsed: isCollapsed }">
        <div class="user-avatar mono">{{ auth.user.initials }}</div>
        <div v-if="!isCollapsed" class="user-meta">
          <span class="user-name">{{ auth.user.name }}</span>
          <!-- <span class="user-role">{{ auth.user.role }}</span> -->
        </div>
      </div>

      <button class="nav-item logout" :class="{ collapsed: isCollapsed }" @click="handleLogout" :title="isCollapsed ? 'Logout' : ''">
        <span class="nav-indicator" />
        <LogOut :size="18" :stroke-width="1.75" class="nav-icon" />
        <span v-if="!isCollapsed">Logout</span>
      </button>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 236px;
  min-width: 236px;
  height: 100vh;
  /* background: var(--surface-2); */
  background: #202020;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  position: sticky;
  top: 0;
  transition: width 0.2s ease, min-width 0.2s ease;
}

.sidebar.collapsed {
  width: 76px;
  min-width: 76px;
}
.brand-logo{
  max-width: 140px;
  height: auto;
  max-height: 40px;
  object-fit: contain;
}
.brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 20px 14px 18px;
  border-bottom: 0px solid var(--border);
}

.collapse-btn {
  width: 30px;
  height: 30px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  background: transparent;
  margin: auto;
}

.brand-mark {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
  background: var(--accent-dim);
  color: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 15px;
  border: 1px solid rgba(245, 166, 35, 0.3);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.brand-name {
  font-family: var(--font-display);
  font-weight: 600;
  font-size: 15px;
  color: var(--text-primary);
}

.brand-sub {
  font-size: 10.5px;
  color: var(--text-tertiary);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  margin-top: 2px;
}

.nav {
  flex: 1;
  padding: 18px 0px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
}

.nav-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-tertiary);
  padding: 0 12px 8px;
}

.nav-item {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 12px 18px 16px;
  /* border-radius: var(--radius-sm); */
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 500;
  border: none;
  background: transparent;
  width: 100%;
  text-align: left;
  transition: background 0.14s ease, color 0.14s ease;
}

.nav-item:hover {
  background: var(--blueMain);
  color: var(--text-primary);
}
.nav-item.disabled{
  pointer-events: none;
}
.nav-item.collapsed {
  justify-content: center;
  padding-left: 12px;
  padding-right: 12px;
}

.nav-label-text {
  white-space: nowrap;
}

.nav-indicator {
  position: absolute;
  left: 0;
  top: 0px;
  bottom: 0px;
  width: 3px;
  border-radius: 2px;
  background: transparent;
}

.nav-item.active {
  /* background: #202020; var(--accent-dim); */
  background: #0c0e12; 
  color: var(--blueMain);
}

.nav-item.active .nav-indicator {
  background: var(--blueMain);
}

.nav-icon {
  flex-shrink: 0;
  opacity: 0.9;
}

.sidebar-footer {
  padding: 14px 12px 16px;
  /* border-top: 1px solid var(--border); */
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  margin-bottom: 8px;
}

.user-chip.collapsed {
  justify-content: center;
  padding: 8px 0;
}

.user-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--blueMain);
  border: 1px solid var(--border-strong);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11.5px;
  font-weight: 500;
  color: #fff;
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  min-width: 0;
}

.user-name {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: 11px;
  color: var(--text-tertiary);
}

.logout {
  color: var(--text-secondary);
}

.logout:hover {
  background: var(--danger-dim);
  color: var(--danger);
}
</style>
