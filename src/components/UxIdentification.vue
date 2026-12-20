<!--
  UxIdentification.vue

  Patient identification field made of five boxes:
    F (first name initial) | L (last name initial) | DD | MM | YYYY

  v-model is ONE string: initials + day + month + year, e.g. "JD15031985".
  (J + D + 15 + 03 + 1985)

  Props:
    modelValue   string, e.g. "JD15031985" (partial values are allowed)
    label        field label (default 'Patient Identification')
    required     shows a * after the label
    disabled     disables all boxes
    error        error message shown under the field

  Events:
    update:modelValue (string)
    change            same payload

  Behavior:
    - initials accept letters only (any language), digits boxes accept digits only
    - focus jumps to the next box when a box is full
    - Backspace on an empty box jumps back and clears the previous box
    - Left/Right arrows move between boxes at the text edges
    - pasting "JD15031985" (or "JD 15/03/1985") fills all the boxes

  Usage:
    <UxIdentification v-model="orderData.Order.Order.PatientIdentification" required />
-->
<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: 'Patient Identification' },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  error: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue', 'change'])

/* ---------- field layout ---------- */
const fields = [
  { key: 'first', placeholder: 'F', max: 1, flex: 1, kind: 'alpha', aria: 'First name initial' },
  { key: 'last', placeholder: 'L', max: 1, flex: 1, kind: 'alpha', aria: 'Last name initial' },
  { key: 'day', placeholder: 'DD', max: 2, flex: 2, kind: 'digit', aria: 'Birth day' },
  { key: 'month', placeholder: 'MM', max: 2, flex: 2, kind: 'digit', aria: 'Birth month' },
  { key: 'year', placeholder: 'YYYY', max: 4, flex: 3, kind: 'digit', aria: 'Birth year' },
]
const LAST = fields.length - 1

/* ---------- helpers ---------- */
function sanitize(value, field) {
  const text = String(value ?? '')
  const clean =
    field.kind === 'alpha'
      ? text.replace(/[^\p{L}]/gu, '').toUpperCase()
      : text.replace(/\D/g, '')
  return clean.slice(0, field.max)
}

// "JD15031985" -> ['J', 'D', '15', '03', '1985']
function parse(str) {
  const s = String(str ?? '')
  let pos = 0
  return fields.map((f) => {
    const part = s.slice(pos, pos + f.max)
    pos += f.max
    return sanitize(part, f)
  })
}

/* ---------- state ---------- */
const segments = ref(parse(props.modelValue))
const inputs = ref([])

const joined = computed(() => segments.value.join(''))

// keep in sync when the parent changes the value (e.g. an order loads)
watch(
  () => props.modelValue,
  (val) => {
    if ((val ?? '') !== joined.value) segments.value = parse(val)
  }
)

function commit() {
  emit('update:modelValue', joined.value)
  emit('change', joined.value)
}

function focusBox(i, select = true) {
  const el = inputs.value[i]
  if (!el) return
  el.focus()
  if (select) el.select()
}

/* ---------- events ---------- */
function onInput(i, e) {
  const field = fields[i]
  const clean = sanitize(e.target.value, field)
  e.target.value = clean // drop rejected characters immediately
  segments.value[i] = clean
  commit()
  if (clean.length === field.max && i < LAST) focusBox(i + 1)
}

function onKeydown(i, e) {
  const el = e.target

  if (e.key === 'Backspace' && !el.value && i > 0) {
    e.preventDefault()
    segments.value[i - 1] = ''
    commit()
    focusBox(i - 1, false)
    return
  }
  if (e.key === 'ArrowLeft' && el.selectionStart === 0 && el.selectionEnd === 0 && i > 0) {
    e.preventDefault()
    focusBox(i - 1)
    return
  }
  if (
    e.key === 'ArrowRight' &&
    el.selectionStart === el.value.length &&
    el.selectionEnd === el.value.length &&
    i < LAST
  ) {
    e.preventDefault()
    focusBox(i + 1)
  }
}

function onPaste(i, e) {
  const text = (e.clipboardData?.getData('text') ?? '').replace(/[\s/\-.]/g, '')
  if (text.length <= fields[i].max) return // normal single-box paste

  e.preventDefault()
  let pos = 0
  let last = i
  for (let j = i; j < fields.length && pos < text.length; j++) {
    const f = fields[j]
    segments.value[j] = sanitize(text.slice(pos, pos + f.max), f)
    pos += f.max
    last = j
  }
  commit()
  focusBox(last, false)
}
</script>

<template>
  <div class="ux-id" :class="{ 'is-disabled': disabled, 'has-error': error }">
    <span v-if="label" class="ux-id__label">
      {{ label }}<span v-if="required" class="ux-id__req"> *</span>
    </span>

    <div class="ux-id__boxes" role="group" :aria-label="label || 'Patient identification'">
      <input
        v-for="(f, i) in fields"
        :key="f.key"
        :ref="(el) => (inputs[i] = el)"
        class="ux-id__box"
        :style="{ flex: `${f.flex} 1 0%` }"
        type="text"
        :inputmode="f.kind === 'digit' ? 'numeric' : 'text'"
        :maxlength="f.max"
        :placeholder="f.placeholder"
        :value="segments[i]"
        :disabled="disabled"
        :aria-label="f.aria"
        autocomplete="off"
        @input="onInput(i, $event)"
        @keydown="onKeydown(i, $event)"
        @paste="onPaste(i, $event)"
        @focus="$event.target.select()"
      />
    </div>

    <span v-if="error" class="ux-id__error">{{ error }}</span>
  </div>
</template>

<style scoped>
.ux-id {
  --ui-accent: #0b86c4;
  --ui-border: #d6dde6;
  --ui-input-text: #1b2430;
  --ui-error: #d33a3a;

  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.ux-id__label {
  font-size: 11px;
  font-weight: 500;
  color: var(--ui-text);
  opacity: 0.75;
}

.ux-id__req {
  color: var(--ui-error);
}

.ux-id__boxes {
  display: flex;
  gap: 0px; 
  min-width: 0;
}

.ux-id__box {
  min-width: 0;
  max-width: 55px;
  padding: 14 4px;
  box-sizing: border-box;
  background-color: #ffffff;
  border: 1px solid var(--ui-border);
  border-radius: 0px;
  color: var(--ui-input-text);
  font: inherit;
  font-size: 12px;
  font-weight: 400;
  text-align: center;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.ux-id__box:nth-child(1)
{
    border-top-left-radius: 10px;
    border-bottom-left-radius: 10px;
    max-width: 40px;
}
.ux-id__box:nth-child(2)
{
    max-width: 40px;
    border-right: 0px;
    border-left: 0px;
}
.ux-id__box:nth-child(3),
.ux-id__box:nth-child(4)
{
    max-width: 45px;
    border-right: 0px;
}
.ux-id__box:nth-child(5)
{
    border-top-right-radius: 10px;
    border-bottom-right-radius: 10px;
}
.ux-id__box::placeholder {
  color: #9aa5b4;
  font-weight: 300;
}

.ux-id__box:hover:not(:disabled) {
  border-color: #b9c4d1;
}

.ux-id__box:focus-visible {
  outline: none;
  border-color: var(--ui-accent);
  box-shadow: 0 0 0 3px rgba(11, 134, 196, 0.2);
}

.ux-id__box:disabled {
  background-color: #f1f4f8;
  color: #9aa5b4;
  cursor: not-allowed;
}

.has-error .ux-id__box {
  border-color: var(--ui-error);
}

.ux-id__error {
  font-size: 11px;
  color: var(--ui-error);
}

.is-disabled {
  opacity: 0.7;
}
</style>