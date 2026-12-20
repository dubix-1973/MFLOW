<template>
  <div
    ref="rootEl"
    class="dropdown"
    :class="[`dropdown--${variant}`, `dropdown--${size}`, `dropdown--rounded-${rounded}`]"
    :style="cssVars"
  >
    <label v-if="label" class="dropdown__label">{{ label }}</label>

    <button
      type="button"
      class="dropdown__trigger"
      :aria-expanded="open"
      aria-haspopup="listbox"
      @click="toggleOpen"
      @keydown="onTriggerKeydown"
    >
      <span class="dropdown__value" :class="{ 'dropdown__value--placeholder': !selected }">
        {{ selected ? selected.label : placeholder }}
      </span>
      <svg class="dropdown__chevron" :class="{ 'dropdown__chevron--open': open }" viewBox="0 0 20 20" width="16" height="16">
        <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>

    <transition name="dropdown-fade">
      <ul
        v-if="open"
        ref="listEl"
        class="dropdown__list"
        :class="`dropdown__list--${placement}`"
        role="listbox"
        tabindex="-1"
      >
        <li
          v-for="(option, i) in normalizedOptions"
          :key="option.value"
          class="dropdown__option"
          :class="{
            'dropdown__option--active': i === activeIndex,
            'dropdown__option--selected': selected && selected.value === option.value,
            'dropdown__option--disabled': option.disabled,
          }"
          role="option"
          :aria-selected="selected && selected.value === option.value"
          @click="!option.disabled && selectOption(option)"
          @mouseenter="activeIndex = i"
        >
          <slot name="option" :option="option">
            {{ option.label }}
          </slot>
          <svg
            v-if="selected && selected.value === option.value"
            class="dropdown__check"
            viewBox="0 0 20 20"
            width="14"
            height="14"
          >
            <path d="M4 10.5L8 14.5L16 6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </li>
        <li v-if="!normalizedOptions.length" class="dropdown__empty">{{ emptyText }}</li>
      </ul>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'

const props = defineProps({
  options: { type: Array, default: () => [] }, // [{ label, value, disabled }] or raw objects
  labelKey: { type: String, default: 'label' }, // field to read as display text
  valueKey: { type: String, default: 'value' }, // field to read as the option's value
  disabledKey: { type: String, default: 'disabled' },
  modelValue: { type: [String, Number, null], default: null },

  // optional first entry, e.g. { value: -1, label: 'All' }
  showFirstOption: { type: Boolean, default: false },
  firstOptionLabel: { type: String, default: 'All' },
  firstOptionValue: { type: [String, Number], default: -1 },
  placeholder: { type: String, default: 'Select an option' },
  label: { type: String, default: '' },
  emptyText: { type: String, default: 'No options' },

  // --- look & feel configuration ---
  variant: { type: String, default: 'outline' }, // 'outline' | 'filled' | 'underline'
  size: { type: String, default: 'md' }, // 'sm' | 'md' | 'lg'
  rounded: { type: String, default: 'md' }, // 'none' | 'sm' | 'md' | 'full'
  placement: { type: String, default: 'bottom' }, // 'bottom' | 'top'
  accentColor: { type: String, default: null },
  bgColor: { type: String, default: null },
  textColor: { type: String, default: null },
  borderColor: { type: String, default: null },
  maxHeight: { type: String, default: '240px' },
})


const emit = defineEmits(['update:modelValue', 'change'])
const rootEl = ref(null)
const listEl = ref(null)
const open = ref(false)
const activeIndex = ref(-1)

const normalizedOptions = computed(() => {
  const mapped = props.options.map((o) => ({
    label: o[props.labelKey],
    value: o[props.valueKey],
    disabled: o[props.disabledKey] || false,
    raw: o,
  }))

  if (props.showFirstOption) {
    return [
      { label: props.firstOptionLabel, value: props.firstOptionValue, disabled: false, raw: null },
      ...mapped,
    ]
  }

  return mapped
})

const selected = computed(() =>
  normalizedOptions.value.find((o) => o.value === props.modelValue) || null
)

const cssVars = computed(() => {
  const vars = { '--ui-max-height': props.maxHeight }
  if (props.accentColor) vars['--ui-accent'] = props.accentColor
  if (props.bgColor) vars['--ui-bg'] = props.bgColor
  if (props.textColor) vars['--ui-text'] = props.textColor
  if (props.borderColor) vars['--ui-border'] = props.borderColor
  return vars
})

function toggleOpen() {
  open.value = !open.value
  if (open.value) {
    activeIndex.value = Math.max(
      0,
      normalizedOptions.value.findIndex((o) => selected.value && o.value === selected.value.value)
    )
    nextTick(() => listEl.value && listEl.value.focus())
  }
}

function closeDropdown() {
  open.value = false
}

function selectOption(option) {
  emit('update:modelValue', option.value)
  emit('change', option)
  closeDropdown()
}

function onTriggerKeydown(e) {
  if (['ArrowDown', 'ArrowUp', 'Enter', ' ', 'Escape'].includes(e.key)) {
    e.preventDefault()
  }
  if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
    if (!open.value) {
      toggleOpen()
    } else {
      moveActive(1)
    }
  } else if (e.key === 'ArrowUp') {
    if (open.value) moveActive(-1)
  } else if (e.key === 'Escape') {
    closeDropdown()
  }
}

function moveActive(dir) {
  if (!normalizedOptions.value.length) return
  let next = activeIndex.value
  for (let step = 0; step < normalizedOptions.value.length; step++) {
    next = (next + dir + normalizedOptions.value.length) % normalizedOptions.value.length
    if (!normalizedOptions.value[next].disabled) break
  }
  activeIndex.value = next
}

function onListKeydown(e) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    moveActive(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    moveActive(-1)
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    const opt = normalizedOptions.value[activeIndex.value]
    if (opt && !opt.disabled) selectOption(opt)
  } else if (e.key === 'Escape') {
    closeDropdown()
  }
}

function onClickOutside(e) {
  if (rootEl.value && !rootEl.value.contains(e.target)) {
    closeDropdown()
  }
}

onMounted(() => {
  document.addEventListener('mousedown', onClickOutside)
  document.addEventListener('keydown', (e) => {
    if (open.value && listEl.value === document.activeElement) onListKeydown(e)
  })
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onClickOutside)
})
</script>

<style scoped>
.dropdown {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  gap: 6px;
  font-family: inherit;
  width: 100%;
  max-width: 550px;
}

.dropdown__label {
  font-size: 11px;
  font-weight: 500;
  color: var(--ui-text);
  opacity: 0.75;
}

.dropdown__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 8px;
  background: var(--ui-bg);
  color: var(--uxLabelColor);
  border: 1px solid var(--uxBorderColor);
  cursor: pointer;
  font: inherit;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}

.dropdown__trigger:focus-visible {
  outline: none;
  border-color: var(--ui-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ui-accent) 25%, transparent);
}
.dropdown__trigger:focus-within {
  border-color: var(--uxAccentText);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--uxAccentText) 8%, transparent);
}

/* --- size variants --- */
.dropdown--sm .dropdown__trigger { padding: 6px 10px; font-size: 12px; }
.dropdown--md .dropdown__trigger { padding: 9px 12px; font-size: 12px; }
.dropdown--lg .dropdown__trigger { padding: 12px 16px; font-size: 16px; }

/* --- rounded variants --- */
.dropdown--rounded-none .dropdown__trigger, .dropdown--rounded-none .dropdown__list { border-radius: 0; }
.dropdown--rounded-sm .dropdown__trigger, .dropdown--rounded-sm .dropdown__list { border-radius: 6px; }
.dropdown--rounded-md .dropdown__trigger, .dropdown--rounded-md .dropdown__list { border-radius: 10px; }
.dropdown--rounded-full .dropdown__trigger { border-radius: 999px; }
.dropdown--rounded-full .dropdown__list { border-radius: 16px; }

/* --- style variants --- */
.dropdown--filled .dropdown__trigger {
  background: color-mix(in srgb, var(--ui-border) 25%, var(--ui-bg));
  border-color: transparent;
}

.dropdown--outline .dropdown__trigger {
  background: var(--uxBackgroundColor);
  border-color: var(--uxBorderColor);
}

.dropdown--underline .dropdown__trigger {
  /* border: none; */
  border: solid 1px var(--uxBorderColor);
  /* border-bottom: 2px solid var(--ui-border); */
  border-radius: var(--uxBorderRadius);
  padding-left: 12px;
  padding-right: 12px;
}
.dropdown--underline .dropdown__trigger:focus-visible {
  box-shadow: none;
  border-color: var(--ui-accent);
}

.dropdown__value--placeholder {
  opacity: 0.5;
}

.dropdown__chevron {
  flex-shrink: 0;
  color: var(--ui-text);
  opacity: 0.6;
  transition: transform 0.15s ease;
}
.dropdown__chevron--open {
  transform: rotate(180deg);
}

.dropdown__list {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 20;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: var(--ui-bg);
  border: 1px solid var(--uxBorderColor);
  box-shadow: 0 10px 24px -8px rgba(0, 0, 0, 0.18);
  max-height: var(--ui-max-height);
  overflow-y: auto;
}

.dropdown__list--bottom {
  top: calc(100% + 6px);
}
.dropdown__list--top {
  bottom: calc(100% + 6px);
}

.dropdown__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  color: var(--ui-text);
  cursor: pointer;
  font-size: 12px;
}

.dropdown__option--active {
  /* background: color-mix(in srgb, var(--ui-accent) 12%, transparent); */
  background: color-mix(in srgb, var(--uxAccentText) 12%, transparent);
}

.dropdown__option--selected {
  color: var(--uxAccentText);
  font-weight: 600;
}

.dropdown__option--disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.dropdown__check {
  color: var(--ui-accent);
  flex-shrink: 0;
}

.dropdown__empty {
  padding: 10px;
  font-size: 13px;
  opacity: 0.6;
  text-align: center;
}

.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}
.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}



.dropdown--dark .dropdown__chevron
{
  color: #ccc;
}
.dropdown--dark .dropdown__trigger
{
  border: solid 1px #000;
  /* border-bottom: 2px solid var(--ui-border); */
  border-radius: var(--uxBorderRadius);
  padding-left: 12px;
  padding-right: 12px;
  background: transparent;
  color: #fff;
  border: solid 1px #3f3d3d;
  
}
.dropdown.dropdown--drark .dropdown__trigger:focus-visible {
  box-shadow: none;
  border-color: var(--ui-accent);
}
.dropdown--dark .dropdown__label
{
  color: #ccc;
}
</style>