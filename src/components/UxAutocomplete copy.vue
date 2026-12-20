<template>
  <div
    ref="rootEl"
    class="autocomplete"
    :class="[`autocomplete--${variant}`, `autocomplete--${size}`, `autocomplete--rounded-${rounded}`]"
    :style="cssVars"
  >
    <label v-if="label" class="autocomplete__label">{{ label }}</label>

    <div class="autocomplete__field">
      <input
        ref="inputEl"
        type="text"
        class="autocomplete__input"
        :placeholder="placeholder"
        v-model="query"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="open"
        @focus="onFocus"
        @input="onInput"
        @keydown="onKeydown"
      />
      <button
        v-if="query && clearable"
        type="button"
        class="autocomplete__clear"
        aria-label="Clear"
        @click="clearSelection"
      >
        <svg viewBox="0 0 20 20" width="14" height="14">
          <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" />
        </svg>
      </button>
      <svg class="autocomplete__chevron" :class="{ 'autocomplete__chevron--open': open }" viewBox="0 0 20 20" width="16" height="16">
        <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>

    <transition name="autocomplete-fade">
      <ul
        v-if="open"
        ref="listEl"
        class="autocomplete__list"
        :class="`autocomplete__list--${placement}`"
        role="listbox"
      >
        <li
          v-for="(option, i) in filteredOptions"
          :key="option.value"
          class="autocomplete__option"
          :class="{
            'autocomplete__option--active': i === activeIndex,
            'autocomplete__option--selected': selected && selected.value === option.value,
            'autocomplete__option--disabled': option.disabled,
          }"
          role="option"
          :aria-selected="selected && selected.value === option.value"
          @mousedown.prevent="!option.disabled && selectOption(option)"
          @mouseenter="activeIndex = i"
        >
          <slot name="option" :option="option">
            <span v-html="highlight(option.label)"></span>
          </slot>
          <svg
            v-if="selected && selected.value === option.value"
            class="autocomplete__check"
            viewBox="0 0 20 20"
            width="14"
            height="14"
          >
            <path d="M4 10.5L8 14.5L16 6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </li>
        <li v-if="!filteredOptions.length" class="autocomplete__empty">{{ emptyText }}</li>
      </ul>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from 'vue'

const props = defineProps({
  options: { type: Array, default: () => [] }, // raw list, same as ConfigDropdown
  labelKey: { type: String, default: 'label' },
  valueKey: { type: String, default: 'value' },
  disabledKey: { type: String, default: 'disabled' },
  modelValue: { type: [String, Number, null], default: null },

  // optional first entry, e.g. { value: -1, label: 'All' }
  showFirstOption: { type: Boolean, default: false },
  firstOptionLabel: { type: String, default: 'All' },
  firstOptionValue: { type: [String, Number], default: -1 },

  placeholder: { type: String, default: 'Search...' },
  label: { type: String, default: '' },
  emptyText: { type: String, default: 'No matches' },
  clearable: { type: Boolean, default: true },
  minChars: { type: Number, default: 0 }, // chars required before list opens
  filterFn: { type: Function, default: null }, // custom (query, options) => options

  // --- look & feel configuration (same knobs as ConfigDropdown) ---
  variant: { type: String, default: 'outline' }, // 'outline' | 'filled' | 'underline'
  size: { type: String, default: 'md' }, // 'sm' | 'md' | 'lg'
  rounded: { type: String, default: 'md' }, // 'none' | 'sm' | 'md' | 'full'
  placement: { type: String, default: 'bottom' }, // 'bottom' | 'top'
  accentColor: { type: String, default: '#0fb1f5' },
  bgColor: { type: String, default: '#ffffff' },
  textColor: { type: String, default: '#1f2937' },
  borderColor: { type: String, default: '#d1d5db' },
  maxHeight: { type: String, default: '240px' },
})

const emit = defineEmits(['update:modelValue', 'change'])

const rootEl = ref(null)
const inputEl = ref(null)
const listEl = ref(null)
const open = ref(false)
const activeIndex = ref(-1)
const query = ref('')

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

const filteredOptions = computed(() => {
  if (query.value.length < props.minChars) return []

  if (props.filterFn) {
    return props.filterFn(query.value, normalizedOptions.value)
  }

  const q = query.value.trim().toLowerCase()
  if (!q) return normalizedOptions.value

  return normalizedOptions.value.filter((o) =>
    String(o.label).toLowerCase().includes(q)
  )
})

const cssVars = computed(() => ({
  '--ac-accent': props.accentColor,
  '--ac-bg': props.bgColor,
  '--ac-text': props.textColor,
  '--ac-border': props.borderColor,
  '--ac-max-height': props.maxHeight,
}))

// keep the input text in sync with the selected option (e.g. when modelValue changes externally)
watch(
  () => props.modelValue,
  () => {
    query.value = selected.value ? selected.value.label : ''
  },
  { immediate: true }
)

function highlight(label) {
  const q = query.value.trim()
  if (!q) return label
  const idx = String(label).toLowerCase().indexOf(q.toLowerCase())
  if (idx === -1) return label
  const before = label.slice(0, idx)
  const match = label.slice(idx, idx + q.length)
  const after = label.slice(idx + q.length)
  return `${before}<mark class="autocomplete__match">${match}</mark>${after}`
}

function onFocus() {
  open.value = true
  activeIndex.value = Math.max(
    0,
    filteredOptions.value.findIndex((o) => selected.value && o.value === selected.value.value)
  )
}

function onInput() {
  open.value = true
  activeIndex.value = 0
}

function selectOption(option) {
  emit('update:modelValue', option.value)
  emit('change', option)
  query.value = option.label
  closeDropdown()
}

function clearSelection() {
  query.value = ''
  emit('update:modelValue', null)
  emit('change', null)
  nextTick(() => inputEl.value && inputEl.value.focus())
}

function closeDropdown() {
  open.value = false
}

function moveActive(dir) {
  const list = filteredOptions.value
  if (!list.length) return
  let next = activeIndex.value
  for (let step = 0; step < list.length; step++) {
    next = (next + dir + list.length) % list.length
    if (!list[next].disabled) break
  }
  activeIndex.value = next
}

function onKeydown(e) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (!open.value) {
      open.value = true
    } else {
      moveActive(1)
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (open.value) moveActive(-1)
  } else if (e.key === 'Enter') {
    e.preventDefault()
    const opt = filteredOptions.value[activeIndex.value]
    if (opt && !opt.disabled) selectOption(opt)
  } else if (e.key === 'Escape') {
    closeDropdown()
  }
}

function onClickOutside(e) {
  if (rootEl.value && !rootEl.value.contains(e.target)) {
    closeDropdown()
    // revert text to the actual selection if the user typed something and clicked away without picking
    query.value = selected.value ? selected.value.label : ''
  }
}

onMounted(() => {
  document.addEventListener('mousedown', onClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', onClickOutside)
})
</script>

<style scoped>

:root {
  --uxBackgound: #0076C0;
  --uxBorder: #0076C0;
}


.autocomplete {
  position: relative;
  display: inline-flex; 
  flex-direction: column;
  gap: 6px;
  font-family: inherit;
  width: 100%;
  max-width: 320px;
}

.autocomplete__label {
  font-size: 13px;
  font-weight: 500;
  color: var(--ac-text);
  opacity: 0.75;
}

.autocomplete__field {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  background: var(--ac-bg);
  border: 1px solid var(--ac-border);
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}

.autocomplete__field:focus-within {
  border-color: var(--ac-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--ac-accent) 25%, transparent);
}

.autocomplete__input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--ac-text);
  font: inherit;
}

.autocomplete__input::placeholder {
  color: var(--ac-text);
  opacity: 0.5;
}

.autocomplete__clear {
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--ac-text);
  opacity: 0.5;
  cursor: pointer;
  padding: 2px;
  flex-shrink: 0;
}
.autocomplete__clear:hover {
  opacity: 0.9;
}

.autocomplete__chevron {
  flex-shrink: 0;
  color: var(--ac-text);
  opacity: 0.6;
  margin-left: 4px;
  transition: transform 0.15s ease;
}
.autocomplete__chevron--open {
  transform: rotate(180deg);
}

/* --- size variants --- */
.autocomplete--sm .autocomplete__field { padding: 4px 8px; }
.autocomplete--sm .autocomplete__input { font-size: 12px; padding: 2px 0; }
.autocomplete--md .autocomplete__field { padding: 6px 12px; }
.autocomplete--md .autocomplete__input { font-size: 12px; padding: 3px 0; }
.autocomplete--lg .autocomplete__field { padding: 9px 14px; }
.autocomplete--lg .autocomplete__input { font-size: 16px; padding: 4px 0; }

/* --- rounded variants --- */
.autocomplete--rounded-none .autocomplete__field, .autocomplete--rounded-none .autocomplete__list { border-radius: 0; }
.autocomplete--rounded-sm .autocomplete__field, .autocomplete--rounded-sm .autocomplete__list { border-radius: 6px; }
.autocomplete--rounded-md .autocomplete__field, .autocomplete--rounded-md .autocomplete__list { border-radius: 10px; }
.autocomplete--rounded-full .autocomplete__field { border-radius: 10px; }
.autocomplete--rounded-full .autocomplete__list { border-radius: 16px; }

/* --- style variants --- */
.autocomplete--filled .autocomplete__field {
  background-color: #e8edf3;
  border: solid 1px #b3becb;
  /* background: color-mix(in srgb, var(--ac-border) 25%, var(--ac-bg)); */
  /* border-color: transparent; */
}

.autocomplete--outline .autocomplete__field {
  background: var(--ac-bg);
  border-color: var(--ac-border);
}

.autocomplete--underline .autocomplete__field {
  border: none;
  border-bottom: 2px solid var(--ac-border);
  border-radius: 0;
  padding-left: 2px;
  padding-right: 2px;
}
.autocomplete--underline .autocomplete__field:focus-within {
  box-shadow: none;
  border-color: var(--ac-accent);
}

.autocomplete__list {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 20;
  margin: 0;
  padding: 4px;
  list-style: none;
  background: var(--ac-bg);
  border: 1px solid var(--ac-border);
  box-shadow: 0 10px 24px -8px rgba(0, 0, 0, 0.18);
  max-height: var(--ac-max-height);
  overflow-y: auto;
}

.autocomplete__list--bottom {
  top: calc(100% + 6px);
}
.autocomplete__list--top {
  bottom: calc(100% + 6px);
}

.autocomplete__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  color: var(--ac-text);
  cursor: pointer;
  font-size: 12px;
}

.autocomplete__option--active {
  background: color-mix(in srgb, var(--ac-accent) 12%, transparent);
}

.autocomplete__option--selected {
  color: var(--ac-accent);
  font-weight: 600;
}

.autocomplete__option--disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.autocomplete__match {
  background: color-mix(in srgb, var(--ac-accent) 30%, transparent);
  color: inherit;
  border-radius: 3px;
  padding: 0 1px;
}

.autocomplete__check {
  color: var(--ac-accent);
  flex-shrink: 0;
}

.autocomplete__empty {
  padding: 10px;
  font-size: 13px;
  opacity: 0.6;
  text-align: center;
}

.autocomplete-fade-enter-active,
.autocomplete-fade-leave-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}
.autocomplete-fade-enter-from,
.autocomplete-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>