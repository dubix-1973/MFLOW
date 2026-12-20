<script setup>
defineProps({
  label: { type: String, required: true },
  modelValue: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
})
defineEmits(['update:modelValue'])
</script>

<template>
  <label class="field">
    <span class="field-label">{{ label }}</span>
    <input
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </label>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 14px;
  width: 100%;
}

.field-label {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text-secondary);
}

.field input {
  background-color:transparent !important;
  backdrop-filter: blur(10px) saturate(180%);    /* Blurs the content behind the input */
  -webkit-backdrop-filter: blur(10px) saturate(180%); /* Safari support */

    /* background: transparent !important; */
    border: 2px solid rgba(255,255,255,0.5);
    border-radius: 10px;
    padding: 12px 15px;
    color: #ccc;
    font-size: 12px;
    outline: none;
    width: 100%;  
  /* background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 9px 12px;
  color: var(--text-primary);
  font-size: 13.5px;
  outline: none;
  width: 100%; */
}

input:focus {
  border-color: var(--accent);
}

input::placeholder {
  color: var(--text-tertiary);
}
</style>
