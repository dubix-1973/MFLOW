<!--
  UxCheck.vue

  A card-style option that works as a checkbox or a radio button.

  Props:
    modelValue  v-model value
                - checkbox: Boolean, or an Array (value is added/removed)
                - radio:    the currently selected value
    type        'checkbox' | 'radio'   (default 'checkbox')
    value       value used for radio, or for checkbox when v-model is an Array
    label       label text (or use the default slot)
    name        native input name (recommended for radio groups)
    trueValue / falseValue   checkbox values when v-model is not an Array
    disabled    Boolean
-->

    <!-- single checkbox (boolean) -->
    <!-- <UxCheck v-model="accepted" label="I agree" /> -->

    <!-- checkbox group (array) -->
    <!-- <UxCheck v-for="p in platforms" :key="p" v-model="selected" :value="p" :label="p" /> -->

    <!-- radio group -->
    <!-- <UxCheck v-for="p in platforms" :key="p" v-model="picked" type="radio" name="platform" :value="p" :label="p" /> -->


<script setup>
import { computed } from 'vue'

const props = defineProps({
  modelValue: { type: [Boolean, Array, String, Number, Object], default: false },
  type: {
    type: String,
    default: 'checkbox',
    validator: (v) => ['checkbox', 'radio'].includes(v),
  },
  value: { type: [String, Number, Boolean, Object], default: null },
  label: { type: String, default: '' },
  name: { type: String, default: undefined },
  trueValue: { type: [String, Number, Boolean], default: true },
  falseValue: { type: [String, Number, Boolean], default: false },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'change'])

const isRadio = computed(() => props.type === 'radio')

const checked = computed(() => {
  if (isRadio.value) return props.modelValue === props.value
  if (Array.isArray(props.modelValue)) return props.modelValue.includes(props.value)
  return props.modelValue === props.trueValue
})

function onChange(e) {
  if (props.disabled) return
  let next

  if (isRadio.value) {
    next = props.value
  } else if (Array.isArray(props.modelValue)) {
    next = e.target.checked
      ? [...props.modelValue, props.value]
      : props.modelValue.filter((v) => v !== props.value)
  } else {
    next = e.target.checked ? props.trueValue : props.falseValue
  }

  emit('update:modelValue', next)
  emit('change', next)
}
</script>

<template>
  <label
    class="ux-check"
    :class="{
      'is-checked': checked,
      'is-disabled': disabled,
      'is-radio': isRadio,
    }"
  >
    <input
      class="ux-check__input"
      :type="type"
      :name="name"
      :value="value"
      :checked="checked"
      :disabled="disabled"
      @change="onChange"
    />

    <span class="ux-check__box" aria-hidden="true">
      <svg v-if="!isRadio" class="ux-check__icon" viewBox="0 0 16 16" fill="none">
        <path
          d="M3.5 8.5l3 3 6-7"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span v-else class="ux-check__dot" />
    </span>

    <span class="ux-check__label">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>

<style scoped>
.ux-check {
  --uxc-accent: #0b8fd6;
  --uxc-accent-soft: #f4fbff;
  --uxc-border: #e3e8ee;
  --uxc-box-border: #c4ccd6;
  --uxc-text: #1b2430;

  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  box-sizing: border-box;
  min-height: 40px;
  background: #ffffff;
  border: 1px solid var(--uxc-border);
  border-radius: 10px;
  color: var(--uxc-text);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.ux-check:hover:not(.is-disabled) {
  border-color: var(--uxc-box-border);
}

/* selected state */
.ux-check.is-checked {
  background: var(--uxc-accent-soft);
  border-color: var(--uxc-accent);
}

/* visually hidden native input (still focusable and screen-reader friendly) */
.ux-check__input {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
  margin: 0;
  pointer-events: none;
}

.ux-check__box {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  box-sizing: border-box;
  background: #ffffff;
  border: 1.5px solid var(--uxc-box-border);
  border-radius: 6px;
  color: #ffffff;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.is-radio .ux-check__box {
  border-radius: 50%;
}

.is-checked .ux-check__box {
  background: var(--uxc-accent);
  border-color: var(--uxc-accent);
}

.ux-check__icon {
  width: 14px;
  height: 14px;
  opacity: 0;
  transform: scale(0.7);
  transition: opacity 0.12s ease, transform 0.12s ease;
}

.is-checked .ux-check__icon {
  opacity: 1;
  transform: scale(1);
}

.ux-check__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ffffff;
  opacity: 0;
  transform: scale(0.5);
  transition: opacity 0.12s ease, transform 0.12s ease;
}

.is-checked .ux-check__dot {
  opacity: 1;
  transform: scale(1);
}

.ux-check__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* keyboard focus */
.ux-check:has(.ux-check__input:focus-visible) {
  box-shadow: 0 0 0 3px rgba(11, 143, 214, 0.25);
}

/* disabled */
.ux-check.is-disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
</style>