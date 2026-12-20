<template>
  <teleport to="body">
    <transition name="popup-fade">
      <div v-if="itemId" class="popup-overlay" @click.self="close" @keydown.esc="close">
        
        <div class="popup-box gradientBg" role="dialog" aria-modal="true">
          <!-- header -->
          <div class="popup-header">
            <h2 class="popup-title">{{ title }}</h2>
            <button type="button" class="popup-close" aria-label="Close" @click="close">
              <svg viewBox="0 0 20 20" width="18" height="18">
                <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" />
              </svg>
            </button>
          </div>

          <!-- tabs -->
          <div class="popup-tabs">
            <button
              v-for="tab in tabs"
              :key="tab.id"
              type="button"
              class="popup-tab"
              :class="{ 'popup-tab--active': activeTabId === tab.id }"
              @click="activeTabId = tab.id"
            >
              {{ tab.label }}
            </button>
          </div>

          <!-- active tab's content, provided by the parent via a named slot matching tab.id -->
          <div class="popup-content ">
            <slot :name="activeTabId" :item-id="itemId" />
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  itemId: { type: [String, Number, null], default: null },
  title: { type: String, default: 'Details' },
  tabs: { type: Array, required: true }, // [{ id, label }] — content for each comes from a named slot matching id
})

const emit = defineEmits(['close'])

const activeTabId = ref(props.tabs[0]?.id ?? null)

const activeTab = computed(() =>
  props.tabs.find((t) => t.id === activeTabId.value) || null
)

// reset to the first tab every time a new order is opened
watch(
  () => props.itemId,
  (val) => {
    if (val) activeTabId.value = props.tabs[0]?.id ?? null
  }
)

function close() {
  emit('close')
}

function onKeydown(e) {
  if (e.key === 'Escape' && props.itemId) close()
}

onMounted(() => document.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.popup-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
}

.popup-box {
  width: 1000px;
  height: 770px;
  max-width: 95vw;
  max-height: 95vh;
  display: flex;
  flex-direction: column;
  /* background: #ffffff; */
  border-radius: 10px;
  box-shadow: 0 20px 60px -12px rgba(0, 0, 0, 0.35);
  overflow: hidden;
}

.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.popup-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #202020;
}

.popup-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: none;
  background: transparent;
  color: #6b7280;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.popup-close:hover {
  background: #f3f4f6;
  color: #202020;
}

.popup-tabs {
  display: flex;
  gap: 4px;
  padding: 0 20px;
  border-bottom: 1px solid #e5e7eb;
  flex-shrink: 0;
}

.popup-tab {
  padding: 10px 14px;
  border: none;
  background: transparent;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: color 0.15s ease, border-color 0.15s ease;
}

.popup-tab:hover {
  color: #202020;
}

.popup-tab--active {
  color:var(--blueMain);
  border-bottom-color: var(--blueMain);
}

.popup-content {
  flex: 1;
  overflow: auto;
  padding: 30px;
}

/* fade transition for the overlay + box */
.popup-fade-enter-active,
.popup-fade-leave-active {
  transition: opacity 0.2s ease;
}
.popup-fade-enter-from,
.popup-fade-leave-to {
  opacity: 0;
}

@media (max-width:1000px) {
  .popup-tab
  {
    font-size: 12px;
    text-align: left;
    padding: 10px 10px;
  }

  
}
</style>