<template>
  <button
    class="action-btn"
    :class="`action-btn--${theme}`"
    :disabled="disabled"
    @click="!disabled && $emit('click', $event)">
    <slot name="icon" />
    <span>
      <slot />
    </span>
    <slot name="iconR" />
  </button>
</template>

<script setup>
    defineProps({
        disabled: { type: Boolean, default: false },
        theme: { type: String, default: 'light' } // 'light' | 'blue' | 'navy' | hollow
    })
    defineEmits(['click'])
</script>

<style scoped>
.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border-radius: var(--uxBorderRadius);
  transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}
.action-btn :deep(svg) {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
}
.action-btn span {
  line-height: 1;
  font-size: 12px;
  font-weight: 400;
}
.action-btn:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}



</style>