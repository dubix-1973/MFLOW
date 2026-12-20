<script setup>
import { useRoute } from 'vue-router'
import { Search, Bell } from 'lucide-vue-next'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const auth = useAuthStore()
</script> 

<template>
  <header class="topbar">
    <div class="title-block">
      <h1>{{ route.meta.title || 'Dashboard' }}</h1>
      
      <!-- useTestEnvironment: {{auth.useTestEnvironment}} -->
    </div>
    <div class="topbar-right">
      
      
      <!-- <label class="search">
        <Search :size="15" :stroke-width="2" />
        <input type="text" placeholder="Search…" />
      </label> -->
      
      <button class="icon-btn" aria-label="Notifications">
        <Bell :size="17" :stroke-width="1.75" />
        <span class="dot"></span>
      </button>

    </div>
  </header>
</template>

<style scoped>
.topbar {
  height: 64px;
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  /* border-bottom: 1px solid var(--border); */
  /* background: var(--bgTopBar);  */
  background-color: var(--bgMain);
  position: sticky;
  top: 0;
  z-index: 5;
  color: var(--text-primary-grey);
}

.title-block h1 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary-grey);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 7px 12px;
  color: var(--text-tertiary);
  width: 220px;
}

.search input {
  background: transparent;
  border: none;
  outline: none;
  color: var(--text-primary);
  font-size: 13px;
  width: 100%;
}

.search input::placeholder {
  color: var(--text-tertiary);
}

.icon-btn {
  position: relative;
  background: var(--surface);
  border: 0px solid var(--border);
  border-radius: var(--radius-sm);
  width: 34px;
  height: 34px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
}

.icon-btn:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.dot {
  position: absolute;
  top: 7px;
  right: 8px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}
</style>
