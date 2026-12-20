<template>
  <div class="pager">

    <button
      type="button"
      class="pager__arrow"
      :disabled="currentPageIndex <= 0"
      aria-label="Previous page"
      @click="$emit('movePage', -1)"
    >
      <svg viewBox="0 0 20 20" width="16" height="16">
        <path d="M12.5 5L7.5 10L12.5 15" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <span class="pager__label">
      Page {{ Number(currentPageIndex+1) }} of {{ totalPagesCount }}
    </span>

    <button
      type="button"
      class="pager__arrow"
      :disabled="currentPageIndex >= totalPagesCount-1"
      aria-label="Next page"
      @click="$emit('movePage', 1)"
    >
      <svg viewBox="0 0 20 20" width="16" height="16">
        <path d="M7.5 5L12.5 10L7.5 15" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
  </div>
</template>

<script setup>
  import { computed } from 'vue'

  const props = defineProps(
  {
    currentPageIndex: { type: Number, required: true },
    totalResults:     { type: Number, required: true },
    pageSize:         { type: Number, required: true },
  })

  const totalPagesCount = computed(() =>
    Math.max(1, Math.ceil(props.totalResults / props.pageSize))
  )

  defineEmits(['movePage'])
</script>





<style scoped>
.pager {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  font-family: inherit;
  color: #202020;
}

.pager__label {
  font-size: 14px;
  color: var(--ui-text, #202020);
  white-space: nowrap;
}

.pager__arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid var(--ui-border, #d1d5db);
  border-radius: 6px;
  background: var(--ui-bg, #ffffff);
  color: var(--ui-text, #202020);
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, opacity 0.2s ease;
}

.pager__arrow:hover:not(:disabled) {
  background-color: #000000;
  border-color: #000000;
  color: #ffffff;
}

.pager__arrow:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
</style>