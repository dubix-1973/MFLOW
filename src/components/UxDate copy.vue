<!--
  UxDate.vue

  Date input with label. Clicking anywhere in the field opens the calendar.

  Props:
    modelValue   'YYYY-MM-DD' string (or Date, or ISO timestamp, which is trimmed for display)
    label        field label
    min / max    'YYYY-MM-DD' limits
    disabled     disables the input
    required     shows a * and sets the native required attribute
    error        error message shown under the field

  Events:
    update:modelValue (string | null)   'YYYY-MM-DD', or null when cleared
    change            same payload

  Usage:
    <UxDate v-model="orderData.Order.Order.DeliveryDate" label="Delivery date" />
-->
<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Date], default: null },
  label: { type: String, default: '' },
  min: { type: String, default: undefined },
  max: { type: String, default: undefined },
  disabled: { type: Boolean, default: false },
  required: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])

// <input type="date"> only accepts 'YYYY-MM-DD'. APIs often return
// '2026-11-30T00:00:00', so normalize whatever comes in.
function toInputValue(v) {
  if (!v) return ''
  if (v instanceof Date) {
    if (isNaN(v)) return ''
    const y = v.getFullYear()
    const m = String(v.getMonth() + 1).padStart(2, '0')
    const d = String(v.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }
  return String(v).slice(0, 10)
}

const inputValue = computed(() => toInputValue(props.modelValue))

function onInput(e) {
  const val = e.target.value || null // empty string -> null when cleared
  emit('update:modelValue', val)
  emit('change', val)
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
  <label class="ux-date" :class="{ 'is-disabled': disabled, 'has-error': error }">
    <span v-if="label" class="ux-date__label">
      {{ label }}<span v-if="required" class="ux-date__req"> *</span>
    </span>
    <input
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
  </label>
</template>

<style scoped>
.ux-date {
  --ud-accent: #0b86c4;
  --ud-border: #d6dde6;
  --ud-text: #1b2430;
  --ud-error: #d33a3a;

  display: flex;
  flex-direction: column;
  gap: 4px;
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