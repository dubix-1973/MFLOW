<script setup>
import { computed, watch } from 'vue'

const props = defineProps({
  password: { type: String, default: '' },
  minLength: { type: Number, default: 8 },
  needUppercase: { type: Boolean, default: true },
  needLowercase: { type: Boolean, default: false },
  needNumbers: { type: Boolean, default: true },
  needSymbols: { type: Boolean, default: true },
  label: { type: String, default: 'Password strength' },
})

const emit = defineEmits(['change']) // { score, valid }

const rules = computed(() => {
  const p = props.password
  return [
    { text: `${props.minLength}+ chars`, on: true, ok: p.length >= props.minLength },
    { text: 'Uppercase', on: props.needUppercase, ok: /\p{Lu}/u.test(p) },
    { text: 'Lowercase', on: props.needLowercase, ok: /\p{Ll}/u.test(p) },
    { text: 'Number', on: props.needNumbers, ok: /\d/.test(p) },
    { text: 'Symbol', on: props.needSymbols, ok: /[^\p{L}\p{N}\s]/u.test(p) },
  ].filter(r => r.on)
})

// 0-100: the share of active rules that pass
const score = computed(() => {
  if (!props.password) return 0
  const passed = rules.value.filter(r => r.ok).length
  const result = Math.round((passed / rules.value.length) * 100)
  // too short is always Weak, whatever other rules pass
  if (props.password.length < props.minLength) return Math.min(Math.max(result, 1), 25)
  return result
})

const levels = [
  { name: 'Not set', color: '#94a3b8' },
  { name: 'Weak', color: '#ef4444' },   // 1-25
  { name: 'Fair', color: '#f97316' },   // 26-50
  { name: 'Good', color: '#22c55e' },   // 51-75
  { name: 'Strong', color: '#2563eb' }, // 76-100
]

const step = computed(() => Math.ceil(score.value / 25))
const level = computed(() => levels[step.value])

watch(
  [score, rules],
  () => emit('change', { score: score.value, valid: rules.value.every(r => r.ok) }),
  { immediate: true }
)
</script>

<template>
  <div class="ux-meter" :style="{ '--level': level.color }">
    <div class="ux-meter__head">
      <span>{{ label }}</span>
      <strong class="ux-meter__level" aria-live="polite">{{ level.name }}</strong>
    </div>

    <div class="ux-meter__bars" role="meter" :aria-label="label"
         aria-valuemin="0" aria-valuemax="100" :aria-valuenow="score">
      <span v-for="n in 4" :key="n" class="ux-meter__bar" :class="{ 'is-on': n <= step }" />
    </div>

    <ul class="ux-meter__rules">
      <li v-for="rule in rules" :key="rule.text" :class="{ 'is-ok': rule.ok }">
        <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true">
          <path d="M3 8.5l3.5 3.5L13 4.5" fill="none" stroke="currentColor" stroke-width="1.8"
                stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        {{ rule.text }}
      </li>
    </ul>
  </div>
</template>

<style scoped>
.ux-meter { width: 100%; font-size: 11px; color: #64748b; }
.ux-meter__head { display: flex; justify-content: space-between; margin-bottom: 8px; }
.ux-meter__level { color: var(--level); font-weight: 600; }

.ux-meter__bars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.ux-meter__bar { height: 5px; border-radius: 999px; background: #e2e8f0; transition: background-color 0.25s; }
.ux-meter__bar.is-on { background: var(--level); }

.ux-meter__rules { display: flex; flex-wrap: wrap; gap: 6px 12px; margin: 8px 0 0; padding: 0; list-style: none; }
.ux-meter__rules li { display: flex; align-items: center; gap: 4px; color: #94a3b8; transition: color 0.2s; }
.ux-meter__rules li.is-ok { color: #16a34a; }
</style>