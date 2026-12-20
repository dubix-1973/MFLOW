<!--
  UxDate.vue

  Date input with label. Clicking anywhere in the field opens the calendar.
  Optional quick buttons at the right edge of the label row set the date
  to "today + N days".

  Props:
    modelValue     'YYYY-MM-DD' string (or Date, or ISO timestamp, which is trimmed for display)
    label          field label
    min / max      'YYYY-MM-DD' limits
    disabled       disables the input and the quick buttons
    required       shows a * and sets the native required attribute
    error          error message shown under the field
    quickOptions   [{ label: '+1 Week', days: 7 }, ...]  buttons shown right of the label
    defaultToday   if true and there is no value on mount, the date is set to today

  Events:
    update:modelValue (string | null)   'YYYY-MM-DD', or null when cleared
    change            same payload

  Usage:
    <UxDate
      v-model="orderData.Order.Order.DeliveryDate"
      label="Delivery date"
      default-today
      :quick-options="[
        { label: '+1 Week', days: 7 },
        { label: '+2 Weeks', days: 14 },
      ]"
    />
-->
<script setup>
import { computed, onMounted } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Date], default: null },
  label: { type: String, default: '' },
  min: { type: String, default: undefined },
  max: { type: String, default: undefined },
  disabled: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  error: { type: String, default: '' },
  quickOptions: { type: Array, default: () => [] },
  defaultToday: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'change'])

// ties the label text to the input (the root is a div, so the quick buttons
// are not inside a <label>)
const inputId = `ux-date-${Math.random().toString(36).slice(2, 9)}`

/* ---------- date helpers (local time, never UTC) ---------- */
function formatDate(d) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function todayPlus(days = 0) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return formatDate(d)
}

// <input type="date"> only accepts 'YYYY-MM-DD'. APIs often return
// '2026-11-30T00:00:00', so normalize whatever comes in.
function toInputValue(v) {
  if (!v) return ''
  if (v instanceof Date) return isNaN(v) ? '' : formatDate(v)
  return String(v).slice(0, 10)
}

const inputValue = computed(() => toInputValue(props.modelValue))

/* ---------- quick buttons ---------- */
const quickButtons = computed(() =>
  props.quickOptions.map((opt) => {
    const value = todayPlus(Number(opt.days) || 0)
    return {
      ...opt,
      value,
      blocked: (props.min && value < props.min) || (props.max && value > props.max),
    }
  })
)

function setValue(val) {
  emit('update:modelValue', val)
  emit('change', val)
}

function applyQuick(opt) {
  if (props.disabled) return
  setValue(todayPlus(Number(opt.days) || 0))
}

onMounted(() => {
  if (props.defaultToday && !props.modelValue && !props.disabled) {
    setValue(todayPlus(0))
  }
})

/* ---------- input ---------- */
function onInput(e) {
  setValue(e.target.value || null) // empty string -> null when cleared
}

function openPicker(e) {
  if (props.disabled) return
  try {
    e.target.showPicker()
  } catch {
    // already open, or showPicker() unsupported; the native icon still works
  }
}
</script>

<template>
  <div class="ux-date" :class="{ 'is-disabled': disabled, 'has-error': error }">
    <div v-if="label || quickButtons.length" class="ux-date__head">
      <label v-if="label" class="ux-date__label" :for="inputId">
        {{ label }}<span v-if="required" class="ux-date__req"> *</span>
      </label>

      <div v-if="quickButtons.length" class="ux-date__quick">
        <button
          v-for="opt in quickButtons"
          :key="opt.label"
          type="button"
          class="ux-date__chip"
          :class="{ 'is-active': opt.value === inputValue }"
          :disabled="disabled || opt.blocked"
          @click="applyQuick(opt)"
        >
          {{ opt.label }}
        </button>
      </div>
    </div>

    <input
      :id="inputId"
      class="ux-date__input"
      type="date"
      :value="inputValue"
      :min="min"
      :max="max"
      :disabled="disabled"
      :required="required"
      @click="openPicker"
      @input="onInput"
    />
    <span v-if="error" class="ux-date__error">{{ error }}</span>
  </div>
</template>

<style scoped>
.ux-date {
  --ud-accent: var(--blueMain);
  --ud-border: #d6dde6;
  --ud-text: #1b2430;
  --ud-error: #d33a3a;

  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.ux-date__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.ux-date__label {
  font-size: 11px;
  font-weight: 500;
  color: var(--ui-text);
  opacity: 0.75;
}

.ux-date__req {
  color: var(--ud-error);
}

.ux-date__quick {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-left: auto;
}

.ux-date__chip {
  padding: 1px 8px;
  background: transparent;
  border: 1px solid var(--ud-border);
  border-radius: 999px;
  color: var(--ud-accent);
  font: inherit;
  font-size: 10px;
  font-weight: 500;
  line-height: 16px;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.ux-date__chip:hover:not(:disabled) {
  background: #e8eef5;
  border-color: #b9c4d1;
}

.ux-date__chip:focus-visible {
  outline: 2px solid var(--ud-accent);
  outline-offset: 1px;
}

.ux-date__chip.is-active {
  background: var(--blueMain);
  border-color: var(--blueMain);
  color: #ffffff;
}

.ux-date__chip:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ux-date__input {
  width: 100%;
  height: 34px;
  padding: 12px 12px;
  box-sizing: border-box;
  background-color: #ffffff;
  border: 1px solid var(--ud-border);
  border-radius: 10px;
  color: var(--ud-text);
  font: inherit;
  font-size: 12px;
  font-weight: 300;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.ux-date__input:hover:not(:disabled) {
  border-color: #b9c4d1;
}

.ux-date__input:focus-visible {
  outline: none;
  border-color: var(--ud-accent);
  box-shadow: 0 0 0 3px rgba(11, 134, 196, 0.2);
}

.ux-date__input:disabled {
  background-color: #f1f4f8;
  color: #9aa5b4;
  cursor: not-allowed;
}

.has-error .ux-date__input {
  border-color: var(--ud-error);
}

.ux-date__error {
  font-size: 11px;
  color: var(--ud-error);
}

.is-disabled {
  opacity: 0.7;
}
</style>