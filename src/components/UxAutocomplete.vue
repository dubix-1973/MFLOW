<template>
  <div
    ref="rootEl"
    class="autocomplete"
    :class="[`autocomplete--${variant}`, `autocomplete--${size}`, `autocomplete--rounded-${rounded}`]"
    :style="cssVars"
  >
    <label v-if="label" class="autocomplete__label">
      {{ label }}
      <div class="label_right">
        <slot name="labelR"></slot>
      </div>
    </label>

    <div
      class="autocomplete__field"
      :class="{
        'autocomplete__field--readonly': readonly,
        'autocomplete__field--disabled': disabled,
      }"
    >
      <input
        ref="inputEl"
        v-model="query"
        :type="type"
        :disabled="disabled"
        :readonly="readonly"
        class="autocomplete__input"
        :placeholder="placeholder"
        role="combobox"
        aria-autocomplete="list"
        :aria-expanded="open"
        @blur="onBlur"
        @focus="openDropdown"
        @click="openDropdown"
        @input="onInput"
        @keydown="onKeydown"
        @keyup="onKeyup"
      />
      <button
        v-if="query && clearable && !readonly && !disabled"
        type="button"
        class="autocomplete__clear"
        :class="['acom_mode_' + mode]"
        aria-label="Clear"
        @click="clearSelection"
      >
        <svg viewBox="0 0 20 20" width="14" height="14">
          <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" />
        </svg>
      </button>
      <svg
        v-if="mode === 'autocomplete'"
        class="autocomplete__chevron"
        :class="{ 'autocomplete__chevron--open': open }"
        viewBox="0 0 20 20"
        width="16"
        height="16"
      >
        <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </div>

    <transition name="autocomplete-fade">
      <ul
        v-if="mode === 'autocomplete' && open"
        class="autocomplete__list"
        :class="`autocomplete__list--${placement}`"
        role="listbox"
        @mousedown.prevent
        @click.prevent.stop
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
          @click="selectOption(option)"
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
  mode: { type: String, default: 'autocomplete' }, // 'autocomplete' | 'text'

  options: { type: Array, default: () => [] },
  labelKey: { type: String, default: 'label' },
  valueKey: { type: String, default: 'value' },
  disabledKey: { type: String, default: 'disabled' },
  modelValue: { type: [String, Number, null], default: null },
  type: { type: String, default: 'text' }, // text | password
  // optional first entry, e.g. { value: -1, label: 'All' }
  showFirstOption: { type: Boolean, default: false },
  firstOptionLabel: { type: String, default: 'All' },
  firstOptionValue: { type: [String, Number], default: -1 },

  placeholder: { type: String, default: 'Search...' },
  label: { type: String, default: '' },
  emptyText: { type: String, default: 'No matches' },
  clearable: { type: Boolean, default: true },
  readonly: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  minChars: { type: Number, default: 0 }, // chars required before list opens
  filterFn: { type: Function, default: null }, // custom (query, options) => options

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

const emit = defineEmits([
  'update:modelValue', 'change', 'enter', 'clearText', 'onKeydown', 'onKeyup', 'onBlur',
])

const rootEl = ref(null)
const inputEl = ref(null)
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

const cssVars = computed(() => {
  const vars = { '--ui-max-height': props.maxHeight }
  if (props.accentColor) vars['--ui-accent'] = props.accentColor
  if (props.bgColor) vars['--ui-bg'] = props.bgColor
  if (props.textColor) vars['--ui-text'] = props.textColor
  if (props.borderColor) vars['--ui-border'] = props.borderColor
  return vars
})

// keep the input text in sync with modelValue
watch(
  () => props.modelValue,
  (val) => {
    if (props.mode === 'text') {
      if (val !== query.value) query.value = val ?? ''
    } else {
      query.value = selected.value ? selected.value.label : ''
    }
  },
  { immediate: true }
)

// options often arrive after modelValue (API call)
watch(
  () => selected.value?.label,
  (label) => {
    if (props.mode !== 'text' && !open.value) query.value = label ?? ''
  }
)

watch(() => props.disabled, (isDisabled) => {
  if (isDisabled) closeDropdown()
})

function highlight(label) {
  const text = String(label)
  const q = query.value.trim()
  if (!q) return text
  const idx = text.toLowerCase().indexOf(q.toLowerCase())
  if (idx === -1) return text
  const before = text.slice(0, idx)
  const match = text.slice(idx, idx + q.length)
  const after = text.slice(idx + q.length)
  return `${before}<mark class="autocomplete__match">${match}</mark>${after}`
}

function openDropdown() {
  if (props.mode === 'text' || props.readonly || props.disabled || open.value) return
  open.value = true
  activeIndex.value = Math.max(
    0,
    filteredOptions.value.findIndex((o) => selected.value && o.value === selected.value.value)
  )
}

function onInput() {
  if (props.mode === 'text') {
    emit('update:modelValue', query.value)
    emit('change', query.value)
    return
  }
  open.value = true
  activeIndex.value = 0
}

function selectOption(option) {
  if (option.disabled) return
  // close first, so an error in a parent handler can't leave the list open
  closeDropdown()
  query.value = option.label
  emit('update:modelValue', option.value)
  emit('change', option)
}

function clearSelection() {
  query.value = ''
  if (props.mode === 'text') {
    emit('update:modelValue', '')
    emit('change', '')
    emit('clearText')
  } else {
    emit('update:modelValue', -1)
    emit('change', -1)
  }
  nextTick(() => inputEl.value?.focus())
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

function onKeyup() {
  emit('onKeyup')
}

// leaving the field (Tab, click elsewhere) closes the list and reverts unpicked text
function onBlur() {
  if (props.mode !== 'text') {
    closeDropdown()
    query.value = selected.value ? selected.value.label : ''
  }
  emit('onBlur')
}

function onKeydown(e) {
  if (props.mode === 'text') {
    emit('onKeydown')
    if (e.key === 'Enter') {
      emit('enter', query.value)
      inputEl.value?.blur()
    } else if (e.key === 'Escape') {
      inputEl.value?.blur()
    }
    return
  }

  if (props.readonly) return

  if (e.key === 'ArrowDown') {
    e.preventDefault()
    if (!open.value) openDropdown()
    else moveActive(1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    if (open.value) moveActive(-1)
  } else if (e.key === 'Enter' && open.value) {
    e.preventDefault()
    const opt = filteredOptions.value[activeIndex.value]
    if (opt) selectOption(opt)
  } else if (e.key === 'Escape') {
    closeDropdown()
  }
}

function onClickOutside(e) {
  if (rootEl.value && !rootEl.value.contains(e.target)) closeDropdown()
}

onMounted(() => document.addEventListener('mousedown', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('mousedown', onClickOutside))
</script>

<style>
.autocomplete__match {
  background-color: #269cc7 !important;
  color: #fff !important;
  border-radius: 3px;
  padding: 0 1px;
}
</style>

<style scoped>
.autocomplete {
  position: relative;
  display: inline-flex;
  flex-direction: column;
  gap: 6px;
  font-family: inherit;
  width: 100%;
  max-width: 500px;
}

.autocomplete__label {
  font-size: 11px;
  font-weight: 500;
  color: var(--ui-text);
  opacity: 0.75;
  width: 100%;
  position: relative;
}
.label_right { position: absolute; right: 0; bottom: 0; }

.autocomplete__field {
  position: relative;
  display: flex;
  align-items: center;
  width: 100%;
  background: var(--ui-bg);
  border: 1px solid var(--ui-border);
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}
.autocomplete__field:focus-within {
  border-color: var(--uxAccentText);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--uxAccentText) 8%, transparent);
}
.autocomplete__field input { width: 100%; }

/* readonly */
.autocomplete__field--readonly {
  background: color-mix(in srgb, var(--ui-border) 20%, var(--ui-bg));
  cursor: default;
}
.autocomplete__field--readonly:focus-within {
  border-color: var(--ui-border);
  box-shadow: none;
}
.autocomplete__field--readonly .autocomplete__input { cursor: default; }

.autocomplete__input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--ui-text);
  font: inherit;
}
.autocomplete__input::placeholder { color: var(--ui-text); opacity: 0.5; }

.autocomplete__clear {
  right: 30px;
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--ui-text);
  opacity: 0.5;
  cursor: pointer;
  padding: 2px;
  flex-shrink: 0;
}
.autocomplete__clear:hover { opacity: 0.9; }
.autocomplete__clear.acom_mode_text { right: 10px; }

.autocomplete__chevron {
  flex-shrink: 0;
  color: var(--ui-text);
  opacity: 0.6;
  margin-left: 4px;
  transition: transform 0.15s ease;
}
.autocomplete__chevron--open { transform: rotate(180deg); }

/* sizes */
.autocomplete--sm .autocomplete__field { padding: 4px 8px; }
.autocomplete--sm .autocomplete__input { font-size: 12px; padding: 2px 0; }
.autocomplete--md .autocomplete__field { padding: 6px 10px; }
.autocomplete--md .autocomplete__input { font-size: 12px; padding: 3px 0; }
.autocomplete--lg .autocomplete__field { padding: 9px 14px; }
.autocomplete--lg .autocomplete__input { font-size: 16px; padding: 4px 0; }

/* rounded */
.autocomplete--rounded-none .autocomplete__field, .autocomplete--rounded-none .autocomplete__list { border-radius: 0; }
.autocomplete--rounded-sm .autocomplete__field, .autocomplete--rounded-sm .autocomplete__list { border-radius: 6px; }
.autocomplete--rounded-md .autocomplete__field, .autocomplete--rounded-md .autocomplete__list { border-radius: 10px; }
.autocomplete--rounded-full .autocomplete__field { border-radius: var(--uxBorderRadius); }
.autocomplete--rounded-full .autocomplete__list { border-radius: 16px; }

/* variants */
.autocomplete--filled .autocomplete__field {
  border-color: var(--uxBorderColor);
  background-color: var(--uxBackgroundColor);
}
.autocomplete--outline .autocomplete__field {
  background: var(--ui-bg);
  border-color: var(--ui-border);
}
.autocomplete--underline .autocomplete__field {
  border: none;
  border-bottom: 2px solid var(--ui-border);
  border-radius: 0;
  padding-left: 2px;
  padding-right: 2px;
}
.autocomplete--underline .autocomplete__field:focus-within {
  box-shadow: none;
  border-color: var(--ui-accent);
}

/* disabled (after the variants so it wins) */
.autocomplete .autocomplete__field.autocomplete__field--disabled {
  opacity: 0.55;
  background: color-mix(in srgb, var(--ui-border, #cbd5e1) 30%, var(--ui-bg, #fff));
  cursor: not-allowed;
}
.autocomplete__field--disabled .autocomplete__input { cursor: not-allowed; }

.autocomplete__list {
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
.autocomplete__list--bottom { top: calc(100% + 6px); }
.autocomplete__list--top { bottom: calc(100% + 6px); }

.autocomplete__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 6px;
  color: var(--uxLabelColor);
  cursor: pointer;
  font-size: 14px;
}
.autocomplete__option--active { background: color-mix(in srgb, var(--uxAccentText) 12%, transparent); }
.autocomplete__option--selected { color: var(--uxAccentText); font-weight: 600; }
.autocomplete__option--disabled { opacity: 0.4; cursor: not-allowed; }

.autocomplete__check { color: var(--ui-accent); flex-shrink: 0; }
.autocomplete__empty { padding: 10px; font-size: 13px; opacity: 0.6; text-align: center; }

.autocomplete-fade-enter-active,
.autocomplete-fade-leave-active { transition: opacity 0.12s ease, transform 0.12s ease; }
.autocomplete-fade-leave-active { pointer-events: none; }
.autocomplete-fade-enter-from,
.autocomplete-fade-leave-to { opacity: 0; transform: translateY(-4px); }
</style>