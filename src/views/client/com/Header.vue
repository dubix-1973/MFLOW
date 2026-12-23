<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import UxButton         from '@/components/UxButton.vue'

    //icons
    import { Plus} from 'lucide-vue-next'    


const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const showCreateOrder = computed(() => route.name !== 'order' && auth.isAuthenticated === true)
const isLoggedIn = computed(() => auth.isAuthenticated === true)



const {
  user = { 
    name: "", 
    specialty: "" 
  },
  language = "EN",
  //languages = ["EN", "DE", "ES", "FR", "RU", "PL", "HE"],
  languages = ["EN", "FE", "DE", "ES", "PL", "RU"],
  hasNotifications = false
} = defineProps({
  user: {
    type: Object,
    default: () => ({ name: "", specialty: "" }) // { name, specialty, initials? }
  },
  showControls: { type: Boolean, default: true},
  language: { type: String, default: "EN" },
  languages: { type: Array, default: () => ["EN", "DE", "ES", "FR", "RU", "PL", "HE"] },
  hasNotifications: { type: Boolean, default: false }
});

const emit = defineEmits([
  "new-order",
  "update:language",
  "notifications",
  "profile",
  "logout"
]);

const openMenu = ref(null); // 'language' | 'user' | null
const root = ref(null);

const initials = computed(() => {
  if(user==null) return ''
  if (user.initials) return user.initials;
  const words = (user.name || "")
    .replace(/^dr\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean);
  return words
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join("");
});

function toggle(menu) {
  openMenu.value = openMenu.value === menu ? null : menu;
}

function selectLanguage(lang) {
  emit("update:language", lang);
  openMenu.value = null;
}

function onUserAction(action) {
  ///alert("action="+action);
  emit(action);
  openMenu.value = null;
}

function handleLogout() {
  auth.logout()
  router.push({ name: 'login' })
}

function onDocumentClick(e) {
  if (root.value && !root.value.contains(e.target)) openMenu.value = null;
}
function onKeydown(e) {
  if (e.key === "Escape") openMenu.value = null;
}

onMounted(() => {
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("keydown", onKeydown);
});
onBeforeUnmount(() => {
  document.removeEventListener("click", onDocumentClick);
  document.removeEventListener("keydown", onKeydown);
});
</script>

<template>
  <header ref="root" class="app-header">
    <div class="app-header__left">
      <slot name="left"></slot>
      <slot name="logo">
        <div class="logo" aria-label="MFLOW" @click="$router.push({ path: '/' })">
          <img class="brand-logo" src="/assets/img/logo-dark.svg" alt="" />
        </div>
      </slot>
    </div>

    <div class="app-header__right" v-if="isLoggedIn===true && showControls===true">
          <UxButton theme="blue" @click="emit('new-order')" v-if="showCreateOrder">
            <template #icon><Plus :size="16"  /></template>
            Create Order
          </UxButton>   

      <!-- <button type="button" class="btn-new-order" @click="emit('new-order')">
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none" />
        </svg>
        <span>New Order</span>
      </button> -->


      <!-- <div class="dropdown">
        <button
          type="button"
          class="lang-btn"
          :aria-expanded="openMenu === 'language'"
          aria-haspopup="listbox"
          aria-label="Language"
          @click="toggle('language')"
        >
          <span>{{ language }}</span>
          <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
            <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
          </svg>
        </button>
        <ul v-if="openMenu === 'language'" class="menu menu--lang" role="listbox">
          <li v-for="lang in languages" :key="lang" role="option" :aria-selected="lang === language">
            <button type="button" :class="{ active: lang === language }" @click="selectLanguage(lang)">
              {{ lang }}
            </button>
          </li>
        </ul>
      </div> -->

      <button type="button" class="bell-btn" aria-label="Notifications" @click="emit('notifications')">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            d="M6 9a6 6 0 1 1 12 0c0 4 1.5 5.5 2 6.5H4c.5-1 2-2.5 2-6.5zM10 19a2 2 0 0 0 4 0"
            stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"
          />
        </svg>
        <span v-if="hasNotifications" class="bell-btn__dot"></span>
      </button>

      <span class="divider" aria-hidden="true"></span>

      <div class="dropdown">
        <button
          type="button"
          class="user-btn"
          :aria-expanded="openMenu === 'user'"
          aria-haspopup="menu"
          @click="toggle('user')"
        >
          <span class="avatar">{{ initials }}</span>
          <span class="user-btn__text">
            <span class="user-btn__name">{{ user.name }}</span>
            <span class="user-btn__role">{{ user.specialty }}</span>
          </span>
          <svg class="user-btn__chevron" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
            <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" fill="none" />
          </svg>
        </button>
        <ul v-if="openMenu === 'user'" class="menu menu--user" role="menu">
          <li role="none"><button type="button" role="menuitem" @click="onUserAction('profile')">Profile</button></li>
          <li role="none"><button type="button" role="menuitem" @click="handleLogout">Log out</button></li>
        </ul>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  --h-blue: #0b7bc0;
  --h-blue-dark: #09679f;
  --h-blue-soft: #eef7fd;
  --h-blue-border: #d3e8f6;
  --h-navy: #17324d;
  --h-muted: #8a9bb0;
  --h-border: #e4e9ef;
  --h-dot: #12a4e8;
  --h-teal-1: #0aa5a0;
  --h-teal-2: #0e8fb8;

  position: fixed;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 25px;
  background: #fff;
  border-bottom: 1px solid var(--h-border);
  font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--h-navy);
  box-sizing: border-box;
  z-index: 1000;
  width: 100%;
}

.app-header__left,
.app-header__right {
  display: flex;
  align-items: center;
}
.app-header__right {
  gap: 18px;
}

/* Logo */
.logo {
  cursor: pointer;
  display: inline-flex;
  align-items: baseline;
}
.logo img{
  height: 3vh;
  width: auto;
}
.logo__m {
  font-weight: 800;
  color: var(--h-blue);
}
.logo__rest {
  font-weight: 500;
  color: var(--h-navy);
}

/* New order */
.btn-new-order {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 14px;
  border: 0;
  border-radius: 999px;
  background: var(--h-blue);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.15s ease-out;
}
.btn-new-order:hover {
  background: var(--h-blue-dark);
}

/* Language */
.lang-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 26px;
  padding: 0 10px;
  background: #fff;
  border: 1px solid var(--h-border);
  border-radius: 6px;
  color: var(--h-navy);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
}
.lang-btn svg {
  color: var(--h-muted);
}

/* Bell */
.bell-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: transparent;
  border: 0;
  border-radius: 50%;
  color: #5b6b7f;
  cursor: pointer;
}
.bell-btn:hover {
  background: #f3f6f9;
}
.bell-btn__dot {
  position: absolute;
  top: 3px;
  right: 3px;
  width: 8px;
  height: 8px;
  background: var(--h-dot);
  border: 1.5px solid #fff;
  border-radius: 50%;
  box-sizing: content-box;
}

.divider {
  width: 1px;
  height: 28px;
  background: var(--h-border);
}

/* User */
.user-btn {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 0;
  background: transparent;
  border: 0;
  cursor: pointer;
  text-align: left;
  color: inherit;
}
.avatar {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--h-teal-1), var(--h-teal-2));
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}
.user-btn__text {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}
.user-btn__name {
  font-size: 12px;
  font-weight: 700;
  color: var(--h-navy);
}
.user-btn__role {
  font-size: 10px;
  color: var(--h-muted);
}
.user-btn__chevron {
  margin-left: 6px;
  color: var(--h-muted);
}

/* Dropdown menus */
.dropdown {
  position: relative;
}
.menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 50;
  min-width: 120px;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: #fff;
  border: 1px solid var(--h-border);
  border-radius: 8px;
  box-shadow: 0 8px 24px rgba(23, 50, 77, 0.12);
}
.menu--lang {
  min-width: 72px;
}
.menu button {
  display: block;
  width: 100%;
  padding: 7px 10px;
  background: transparent;
  border: 0;
  border-radius: 6px;
  color: var(--h-navy);
  font-size: 12px;
  text-align: left;
  cursor: pointer;
}
.menu button:hover {
  background: #f3f6f9;
}
.menu button.active {
  color: var(--h-blue);
  font-weight: 700;
}

/* Keyboard focus */
.btn-new-order:focus-visible,
.lang-btn:focus-visible,
.bell-btn:focus-visible,
.user-btn:focus-visible,
.menu button:focus-visible {
  outline: 2px solid var(--h-blue);
  outline-offset: 2px;
}

/* RTL (Hebrew) */
:global([dir="rtl"]) .app-header {
  padding: 0 48px 0 24px;
}

@media (max-width: 720px) {
  .app-header {
    padding: 0 12px;
  }
  .app-header__right {
    gap: 10px;
  }
  .user-btn__text,
  .user-btn__chevron {
    display: none;
  }
}
</style>