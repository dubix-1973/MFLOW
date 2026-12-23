<script setup>
defineProps({
  state: { type: String, default: 'stop', validator: v => ['start', 'stop'].includes(v) },
  // color theme used when the pill is not moving
  theme: { type: String, default: 'neutral', validator: v => ['neutral', 'success', 'error'].includes(v) },
  label: { type: String, default: '' },
  icon: { type: [Object, Function], default: null }, // an icon component
  colorStart: { type: String, default: '#0872ce' },
  colorEnd: { type: String, default: '#22d3ee' },
})
</script>

<template>
  <span
    class="ux-pill"
    :class="state === 'start' ? 'is-moving' : `is-${theme}`"
    :style="{ '--c1': colorStart, '--c2': colorEnd }"
    role="status"
    :aria-busy="state === 'start'"
  >
    <slot>{{ label }}</slot>
    <span v-if="icon || $slots.icon" class="ux-pill__icon" aria-hidden="true">
      <slot name="icon" :state="state" :theme="theme">
        <component :is="icon" />
      </slot>
    </span>
  </span>
</template>

<style scoped>
/* registering the angle lets CSS animate it inside the gradient */
@property --ux-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}

.ux-pill {
  --fill: #f8fafc;
  --line: #cbd5e1;
  --text: #334155;

  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border: 2px solid var(--line);
  border-radius: 999px;
  background: var(--fill);
  color: var(--text);
  font-size: 10px;
  font-weight: 500;
  white-space: nowrap;
}

.ux-pill.is-success { --fill: #ecfdf3; --line: #22a35a; --text: #146c3c; }
.ux-pill.is-error   { --fill: #fef2f2; --line: #dc3b3b; --text: #a61b1b; }

.ux-pill.is-moving {
  border-color: transparent;
  background:
    linear-gradient(var(--fill), var(--fill)) padding-box,
    conic-gradient(from var(--ux-angle), var(--c1), var(--c2), var(--c1)) border-box;
  animation: ux-spin 2s linear infinite;
}

@keyframes ux-spin {
  to { --ux-angle: 360deg; }
}

@media (prefers-reduced-motion: reduce) {
  .ux-pill.is-moving { animation: none; }
}

.ux-pill__icon { display: inline-flex; }
.ux-pill__icon :deep(svg) { width: 16px; height: 16px; }
</style>