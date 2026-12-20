<script setup>
defineProps({
  variant: { type: String, default: 'primary' }, // primary | ghost | danger
  type: { type: String, default: 'button' },
  disabled: { type: Boolean, default: false },
})
</script>

<template>
  <button class="btn" :class="variant" :type="type" :disabled="disabled">
    <slot />
  </button>
</template>

<style scoped>
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 9px 16px;
  border-radius: var(--radius-sm);
  font-size: 13.5px;
  font-weight: 600;
  border: 1px solid transparent;
  transition: background 0.14s ease, border-color 0.14s ease, color 0.14s ease;
}

.btn.primary {
  /* background: var(--accent); */
  background: transparent ;
  background: linear-gradient(90deg,#003a92 0%, #0160ef 50%, #2d81ff 100%);
  color: #fff;
  border: none;
}
.btn.primary:hover {
  /* background: var(--accent-strong); */
}

.btn.ghost {
  background: transparent;
  border-color: var(--border-strong);
  color: var(--text-primary);
}
.btn.ghost:hover {
  background: var(--surface-3);
}

.btn.danger {
  background: transparent;
  border-color: var(--border-strong);
  color: var(--danger);
}
.btn.danger:hover {
  background: var(--danger-dim);
  border-color: var(--danger);
}
</style>
