<script setup>
const props = defineProps({
  text: { type: String, required: true },
  tone: { type: String, default: 'neutral' }, // success | warning | danger | neutral | accent
})
</script>

<template>
  <span class="badge" :class="tone">{{ text }}</span>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1.4;
  white-space: nowrap;
}

.badge.success {
  color: var(--success);
  background: var(--success-dim);
}

.badge.danger {
  color: var(--danger);
  background: var(--danger-dim);
}

.badge.warning {
  color: var(--accent-strong);
  background: var(--accent-dim);
}

.badge.accent {
  color: var(--accent-strong);
  background: var(--accent-dim);
}

.badge.neutral {
  color: var(--text-secondary);
  background: var(--surface-3);
}
</style>
