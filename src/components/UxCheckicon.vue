<script setup>
defineProps({
  modelValue: { type: Boolean, default: false },
  label: { type: String, default: '' },
})

defineEmits(['update:modelValue'])
</script>

<template>
  <label class="ux-checkicon" :class="{ 'is-selected': modelValue }">
    <input
      type="checkbox"
      class="ux-checkicon__input"
      :checked="modelValue"
      @change="$emit('update:modelValue', $event.target.checked)"
    />

    <span v-if="modelValue" class="ux-checkicon__check" aria-hidden="true">
      <slot name="checkmark">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"
             stroke-linecap="round" stroke-linejoin="round">
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </slot>
    </span>

    <span class="ux-checkicon__icon" aria-hidden="true">
      <slot name="icon" :selected="modelValue" />
    </span>

    <span class="ux-checkicon__label">
      <slot :selected="modelValue">{{ label }}</slot>
    </span>
  </label>
</template>

<style scoped>
.ux-checkicon {
    --ux-primary: var(--blueMain);
  --___ux-primary: #0872ce;
  --ux-selected-bg: #f0f7fe;
  --ux-border: #e1e7ef;

  position: relative;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 0;
  min-height: 160px;
  padding: 22px 16px 18px;
  background: #fff;
  border: 2px solid transparent;
  border-radius: 12px;
  box-shadow: inset 0 0 0 1px var(--ux-border), 0 0 0 0 transparent;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s, border-color 0.15s;
}

.ux-checkicon.is-selected {
  background: var(--ux-selected-bg);
  border-color: var(--ux-primary);
  box-shadow: none;
}

.ux-checkicon:focus-within {
  outline: 3px solid rgb(8 114 206 / 35%);
  outline-offset: 2px;
}

/* Hidden visually, still usable by keyboard and screen readers */
.ux-checkicon__input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}

.ux-checkicon__check {
  position: absolute;
  top: 14px;
  right: 14px;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--ux-primary);
  color: #fff;
}

.ux-checkicon__check :deep(svg) {
  width: 14px;
  height: 14px;
}

.ux-checkicon__icon {
  display: grid;
  place-items: center;
  width: 80px;
  height: 80px;
  box-sizing: border-box;
  border: 1px solid var(--ux-border);
  border-radius: 50%;
  background: #f8fafc;
  color: var(--ux-primary);
}

.is-selected .ux-checkicon__icon {
  background: #fff;
  border-color: #dbeafa;
}

.ux-checkicon__icon :deep(svg) {
  width: 34px;
  height: 34px;
}

.ux-checkicon__label {
  font-size: 14px;
  font-weight: 500;
  text-align: center;
  color: #334155;
}

.is-selected .ux-checkicon__label {
  color: #0f172a;
}
</style>