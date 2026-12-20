<!--
  ImplantProps.vue

  One row per tooth: tooth number + Implant type / Diameter / Length dropdowns
  and a copy button.

  Props:
    toothNumber   number shown in the blue circle
    modelValue    { type, diameter, length }   (use v-model)
    options       array of implant types, see "Options format" below
    disabled      disables all dropdowns and the copy button
    showCopy      show the copy button (default true)
    typeLabel / diameterLabel / lengthLabel   field labels

  Events:
    update:modelValue ({ type, diameter, length })
    change            same payload as update:modelValue
    copy              { toothNumber, type, diameter, length }
                      -> the parent applies these values to all other rows

  Options format
  Each implant type owns its diameters and lengths. A diameter may optionally
  have its own `lengths`, which then override the type's lengths.
  Any list item can be a primitive (e.g. 10) or { value, label }.

    const implantOptions = [
      {
        value: 'V3',
        label: 'V3',
        diameters: [
          { value: 3.3,  label: 'Ø 3.30 mm' },
          { value: 3.9,  label: 'Ø 3.90 mm' },
          { value: 4.5,  label: 'Ø 4.50 mm' },
        ],
        lengths: [
          { value: 10,   label: '10 mm' },
          { value: 11.5, label: '11.5 mm' },
          { value: 13,   label: '13 mm' },
        ],
      },
      {
        value: 'SEVEN',
        label: 'SEVEN',
        diameters: [
          { value: 3.75, label: 'Ø 3.75 mm' },
          { value: 4.2,  label: 'Ø 4.20 mm' },
        ],
        lengths: [
          { value: 8,  label: '8 mm' },
          { value: 10, label: '10 mm' },
          { value: 12, label: '12 mm' },
        ],
      },
    ]

  Usage:
    <ImplantProps
      v-for="t in teeth"
      :key="t.tooth"
      v-model="t.implant"
      :tooth-number="t.tooth"
      :options="implantOptions"
      @copy="copyToAll"
    />

    function copyToAll({ toothNumber, type, diameter, length }) {
      teeth.value.forEach((t) => {
        if (t.tooth !== toothNumber) Object.assign(t.implant, { type, diameter, length })
      })
    }
-->
<script setup>
import { computed } from 'vue'

const props = defineProps({
  toothNumber: { type: [Number, String], required: true },
  modelValue: {
    type: Object,
    default: () => ({ type: null, diameter: null, length: null }),
  },
  options: { type: Array, default: () => [] },
  disabled: { type: Boolean, default: false },
  showCopy: { type: Boolean, default: true },
  typeLabel: { type: String, default: 'Implant Type' },
  diameterLabel: { type: String, default: 'Diameter' },
  lengthLabel: { type: String, default: 'Length' },
  placeholder: { type: String, default: 'Select' },
})

const emit = defineEmits(['update:modelValue', 'change', 'copy'])

/* ---------- helpers ---------- */
function normalize(item) {
  if (item !== null && typeof item === 'object') {
    return { ...item, label: item.label ?? String(item.value) }
  }
  return { value: item, label: String(item) }
}

// compare loosely so numbers and select strings match ("3.9" vs 3.9)
function same(a, b) {
  return a !== null && a !== undefined && b !== null && b !== undefined && String(a) === String(b)
}

function findIn(list, value) {
  return list.find((o) => same(o.value, value))
}

function diametersOf(type) {
  return (type?.diameters ?? []).map(normalize)
}

function lengthsOf(type, diameter) {
  return (diameter?.lengths ?? type?.lengths ?? []).map(normalize)
}

/* ---------- current values & option lists ---------- */
const current = computed(() => props.modelValue ?? {})

const typeOptions = computed(() => props.options.map(normalize))
const currentType = computed(() => findIn(typeOptions.value, current.value.type))

const diameterOptions = computed(() => diametersOf(currentType.value))
const currentDiameter = computed(() => findIn(diameterOptions.value, current.value.diameter))

const lengthOptions = computed(() => lengthsOf(currentType.value, currentDiameter.value))

const hasType = computed(() => !!currentType.value)

/* ---------- changes ---------- */
// Builds a valid { type, diameter, length }: anything that doesn't exist for
// the chosen type/diameter is cleared.
function resolve(type, diameter, length) {
  const t = findIn(typeOptions.value, type)
  const d = findIn(diametersOf(t), diameter)
  const l = findIn(lengthsOf(t, d), length)
  return {
    type: t?.value ?? null,
    diameter: d?.value ?? null,
    length: l?.value ?? null,
  }
}

function update(next) {
  emit('update:modelValue', next)
  emit('change', next)
}

function onType(e) {
  update(resolve(e.target.value, current.value.diameter, current.value.length))
}

function onDiameter(e) {
  update(resolve(current.value.type, e.target.value, current.value.length))
}

function onLength(e) {
  update(resolve(current.value.type, current.value.diameter, e.target.value))
}

function onCopy() {
  emit('copy', {
    toothNumber: props.toothNumber,
    type: current.value.type ?? null,
    diameter: current.value.diameter ?? null,
    length: current.value.length ?? null,
  })
}
</script>

<template>
  <div class="implant-props" :class="{ 'is-disabled': disabled }">
    <span class="ip__tooth" aria-label="Tooth number">{{ toothNumber }}</span>

    <div class="ip__fields">
      <label class="ip__field">
        <span class="ip__label">{{ typeLabel }}</span>
        <select class="ip__select" :disabled="disabled" @change="onType">
          <option value="" disabled :selected="!currentType">{{ placeholder }}</option>
          <option
            v-for="o in typeOptions"
            :key="o.value"
            :value="o.value"
            :selected="same(o.value, current.type)"
          >
            {{ o.label }}
          </option>
        </select>
      </label>

      <label class="ip__field">
        <span class="ip__label">{{ diameterLabel }}</span>
        <select class="ip__select" :disabled="disabled || !hasType" @change="onDiameter">
          <option value="" disabled :selected="!currentDiameter">{{ placeholder }}</option>
          <option
            v-for="o in diameterOptions"
            :key="o.value"
            :value="o.value"
            :selected="same(o.value, current.diameter)"
          >
            {{ o.label }}
          </option>
        </select>
      </label>

      <label class="ip__field">
        <span class="ip__label">{{ lengthLabel }}</span>
        <select class="ip__select" :disabled="disabled || !hasType" @change="onLength">
          <option
            value=""
            disabled
            :selected="!lengthOptions.some((o) => same(o.value, current.length))"
          >
            {{ placeholder }}
          </option>
          <option
            v-for="o in lengthOptions"
            :key="o.value"
            :value="o.value"
            :selected="same(o.value, current.length)"
          >
            {{ o.label }}
          </option>
        </select>
      </label>
    </div>

    <button
      v-if="showCopy"
      type="button"
      class="ip__copy"
      title="Copy these values to all other teeth"
      aria-label="Copy these values to all other teeth"
      :disabled="disabled || !hasType"
      @click="onCopy"
    >
      <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
        <rect x="7" y="7" width="9" height="9" rx="2" stroke="currentColor" stroke-width="1.6" />
        <path
          d="M13 7V5.5A1.5 1.5 0 0011.5 4h-6A1.5 1.5 0 004 5.5v6A1.5 1.5 0 005.5 13H7"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
        />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.implant-props {
  --ip-accent: #0b86c4;
  --ip-bg: #f8fafc;
  --ip-border: #e5eaf0;
  --ip-field-border: #d6dde6;
  --ip-text: #1b2430;
  --ip-muted: #5b6676;

  display: flex;
  align-items: center;
  gap: 16px;
  box-sizing: border-box;
  width: 100%;
  padding: 14px 16px;
  background: var(--ip-bg);
  border: 1px solid var(--ip-border);
  border-radius: 16px;
}

.ip__tooth {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--ip-accent);
  color: #ffffff;
  font-size: 14px;
  font-weight: 700;
}

.ip__fields {
  display: flex;
  flex: 1;
  gap: 10px;
  min-width: 0;
}

.ip__field {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.ip__label {
    /* color: var(--ip-muted); */
    font-size: 11px;
    font-weight: 500;
    color: var(--ui-text);
    opacity: 0.75;  
}

.ip__select {
  width: 100%;
  height: 30px;
  padding: 0 32px 0 12px;
  box-sizing: border-box;
  appearance: none;
  -webkit-appearance: none;
  background-color: #ffffff;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12' fill='none'%3E%3Cpath d='M2.5 4.5l3.5 3.5 3.5-3.5' stroke='%231b2430' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 11px center;
  border: 1px solid var(--ip-field-border);
  border-radius: 10px;
  color: var(--ip-text);
  font: inherit;
  font-size: 12px;
  font-weight: 300;
  text-overflow: ellipsis;
  cursor: pointer;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.ip__select:hover:not(:disabled) {
  border-color: #b9c4d1;
}

.ip__select:focus-visible {
  outline: none;
  border-color: var(--ip-accent);
  box-shadow: 0 0 0 3px rgba(11, 134, 196, 0.2);
}

.ip__select:disabled {
  background-color: #f1f4f8;
  color: #9aa5b4;
  cursor: not-allowed;
}

.ip__copy {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: #8793a3;
  cursor: pointer;  
  transition: background-color 0.15s ease, color 0.15s ease;
}

.ip__copy svg {
  width: 18px;
  height: 18px;
}

.ip__copy:hover:not(:disabled) {
  background: #e8eef5;
  color: var(--ip-accent);
}

.ip__copy:focus-visible {
  outline: 2px solid var(--ip-accent);
  outline-offset: 2px;
}

.ip__copy:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.is-disabled {
  opacity: 0.7;
}

@media (max-width: 560px) {
  .ip__fields {
    flex-wrap: wrap;
  }

  .ip__field {
    flex: 1 1 40%;
  }
}
</style>