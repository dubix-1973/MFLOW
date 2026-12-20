<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: String, required: true },
  delta: { type: String, default: '' },
  trend: { type: String, default: 'up' }, // 'up' | 'down'
  icon: { type: Object, default: null },
})
</script>

<template>
  <div class="stat-card">
    <div class="stat-top">
      <span class="stat-label">{{ label }}</span>
      <component :is="icon" v-if="icon" :size="16" :stroke-width="1.75" class="stat-icon" />
    </div>
    <div class="stat-value mono">{{ value }}</div>
    <div v-if="delta" class="stat-delta" :class="trend">
      <span>{{ delta }}</span>
    </div>
  </div>
</template>

<style scoped>
.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stat-label {
  font-size: 12.5px;
  color: var(--text-secondary);
  font-weight: 500;
}

.stat-icon {
  color: var(--accent);
  opacity: 0.85;
}

.stat-value {
  font-size: 26px;
  font-weight: 500;
  color: var(--text-primary);
  letter-spacing: -0.01em;
}

.stat-delta {
  font-size: 12px;
  font-weight: 500;
  width: fit-content;
  padding: 2px 8px;
  border-radius: 999px;
}

.stat-delta.up {
  color: var(--success);
  background: var(--success-dim);
}

.stat-delta.down {
  color: var(--danger);
  background: var(--danger-dim);
}
</style>
