<template>
  <button
    type="button"
    class="ux-switch"
    :class="[`ux-switch--${theme}`, { 'ux-switch--on': isOn }]"
    :disabled="disabled"
    role="switch"
    :aria-checked="isOn"
    @click="toggle">

    <span class="ux-switch-track">
      <span class="ux-switch-thumb"></span>
    </span>

    <span v-if="$slots.default" class="ux-switch-label">
      <slot />
    </span>

  </button>
</template>

<script setup>
    import { computed } from 'vue'

    const props = defineProps({
        modelValue: { type: [Boolean, Number, null], default: false },
        disabled: { type: Boolean, default: false },
        theme: { type: String, default: 'light' }, // 'light' | 'blue' | 'navy'
        dataType: { type: String, default: 'boolean' } // 'boolean' | 'number'
    })
    const emit = defineEmits(['update:modelValue'])

    // normalize modelValue (true/false, 1/0, or null) into a real boolean for internal use
    const isOn = computed(() => !!props.modelValue)

    function toggle() {
        if (props.disabled) return
        const next = !isOn.value
        if (typeof props.modelValue === 'number') {
            emit('update:modelValue', next ? 1 : 0)
        } else {
            emit('update:modelValue', next)
        }
    }
</script>

<style scoped>
.ux-switch {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: transparent;
  padding: 0;
  font: inherit;
  cursor: pointer;
}

.ux-switch-track {
  position: relative;
  width: 38px;
  height: 20px;
  border-radius: 999px;
  background-color: #d1d5db;
  transition: background-color 0.25s ease;
  flex-shrink: 0;
}

.ux-switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: #ffffff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  transition: transform 0.25s ease;
}

.ux-switch--on .ux-switch-track {
  background-color: var(--uxAccentText, #3eb095);
}

.ux-switch--on .ux-switch-thumb {
  transform: translateX(18px);
}

.ux-switch-label {
  line-height: 1;
  font-size: 12px;
  font-weight: 400;
}

.ux-switch:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.ux-switch--navy.ux-switch--on .ux-switch-track {
  background-color: #1e3a8a;
}

.ux-switch--blue.ux-switch--on .ux-switch-track {
  background-color: #3b82f6;
}
</style>