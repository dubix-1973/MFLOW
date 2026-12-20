<!--
  WizardProgress.vue

  Vertical step tracker for multi-step forms.

  Props:
    steps       Array of { title, subtitle?, complete?, disabled? }
    stepIndex   Index of the active step (0-based). Use v-model:step-index
    title       Panel heading (default 'Order Progress')
    subtitle    Text under the heading
    activeLabel Small label above the active step title (default 'Active')

  A step can be opened by click when it is the first step, or when the step
  before it has `complete: true`. The active step is always reachable.

  Events:
    update:stepIndex (index)   emitted when the user clicks an available step
    change (index, step)

  Slots (all optional):
    #title, #subtitle   override the heading texts
    #support            box under the steps (e.g. "Planning Support")
    #footer             small text at the very bottom (e.g. "Draft autosaved")

  Usage:
    <WizardProgress
      v-model:step-index="current"
      title="Order Progress"
      subtitle="Complete all required fields to submit case planning"
      :steps="[
        { title: 'Information',        subtitle: 'Clinician & Practice',      complete: true  },
        { title: 'Clinical Indications', subtitle: 'Arch & Teeth',            complete: false },
        { title: 'Upload Data',        subtitle: 'DICOM & STL' },
        { title: 'Additional Info',    subtitle: 'Guide Preferences & Kits' },
        { title: 'Case Review',        subtitle: 'Final Verification' },
      ]"
    >
      <template #support>
        <strong>Planning Support</strong>
        <p>Need guidance? Reach us at <a href="mailto:x@y.com">x@y.com</a></p>
      </template>
      <template #footer>Draft autosaved</template>
    </WizardProgress>
-->
<script setup>
const props = defineProps({
  steps: { type: Array, default: () => [] },
  stepIndex: { type: Number, default: 0 },
  title: { type: String, default: 'Order Progress' },
  subtitle: { type: String, default: '' },
  activeLabel: { type: String, default: 'Active' },
})

const emit = defineEmits(['update:stepIndex', 'change'])

function isActive(i) {
  return i === props.stepIndex
}

function isAccessible(i) {
  const step = props.steps[i]
  if (!step || step.disabled) return false
  if (isActive(i)) return true
  if (i === 0) return true
  return !!props.steps[i - 1]?.complete
}

function go(i) {
  if (isActive(i) || !isAccessible(i)) return
  emit('update:stepIndex', i)
  emit('change', i, props.steps[i])
}
</script>

<template>
  <aside class="wizard-progress">
    <!-- <span class="wp__dot" aria-hidden="true" /> -->

    <header class="wp__header">
      <h2 class="wp__title"><slot name="title">{{ title }}</slot></h2>
      <p v-if="$slots.subtitle || subtitle" class="wp__subtitle">
        <slot name="subtitle">{{ subtitle }}</slot>
      </p>
    </header>

    <ol class="wp__steps">
      <li
        v-for="(step, i) in steps"
        :key="step.id ?? i"
        class="wp__item"
        :class="{
          'is-active': isActive(i),
          'is-complete': step.complete,
          'is-locked': !isAccessible(i),
        }"
      >
        <button
          type="button"
          class="wp__step"
          :disabled="!isAccessible(i)"
          :aria-current="isActive(i) ? 'step' : undefined"
          @click="go(i)"
        >
          <span class="wp__circle">
            <svg
              v-if="step.complete && !isActive(i)"
              class="wp__check"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M3.5 8.5l3 3 6-7"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            <template v-else>{{ i + 1 }}</template>
          </span>

          <span class="wp__text">
            <span v-if="isActive(i)" class="wp__badge">{{ activeLabel }}</span>
            <span class="wp__step-title">{{ step.title }}</span>
            <span v-if="step.subtitle" class="wp__step-subtitle">{{ step.subtitle }}</span>
          </span>
        </button>
      </li>
    </ol>

    <div v-if="$slots.support" class="wp__support">
      <slot name="support" />
    </div>

    <footer v-if="$slots.footer" class="wp__footer">
      <slot name="footer" />
    </footer>
  </aside>
</template>

<style scoped>
.wizard-progress 
{  
  --wp-bg-from: #0a4468;
  --wp-bg-to: #0b66a0;
  --wp-accent: #5ee6f2;
  --wp-text: #ffffff;
  --wp-muted: rgba(255, 255, 255, 0.62);
  --wp-line: rgba(255, 255, 255, 0.16);
  --wp-circle-bg: #0b4a73;
  --wp-circle-border: rgba(140, 205, 240, 0.4);
  --wp-circle-size: 40px;

  position: relative;
  box-sizing: border-box;
  width: 100%;
  padding: 28px 22px 22px;
  /* border-radius: 22px; */
  border-radius: var(--card-radius);
  background: linear-gradient(165deg, var(--wp-bg-from) 0%, var(--wp-bg-to) 100%);
  color: var(--wp-text);
  box-shadow: 0 10px 30px rgba(7, 55, 90, 0.25);
}

.wp__dot {
  position: absolute;
  top: 12px;
  left: 14px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--wp-accent);
  box-shadow: 0 0 8px var(--wp-accent);
}

/* header */
.wp__header {
  margin-bottom: 26px;
}

.wp__title {
  margin: 0 0 6px;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.wp__subtitle {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--wp-muted);
}

/* steps */
.wp__steps {
  list-style: none;
  margin: 0;
  padding: 0;
}

.wp__item {
  position: relative;
  padding-bottom: 34px;
}

.wp__item:last-child {
  padding-bottom: 0;
}

/* connector line to the next step */
.wp__item:not(:last-child)::before {
  content: '';
  position: absolute;
  left: calc(var(--wp-circle-size) / 2 - 1px);
  top: calc(var(--wp-circle-size) + 4px);
  bottom: 4px;
  width: 2px;
  border-radius: 2px;
  background: var(--wp-line);
  transition: background-color 0.2s ease;
}

.wp__item.is-complete:not(:last-child)::before {
  background: rgba(94, 230, 242, 0.55);
}

.wp__step {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.wp__step:disabled {
  cursor: not-allowed;
}

.wp__step:focus-visible {
  outline: 2px solid var(--wp-accent);
  outline-offset: 4px;
  border-radius: 12px;
}

.wp__circle {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: var(--wp-circle-size);
  height: var(--wp-circle-size);
  box-sizing: border-box;
  border-radius: 50%;
  background: var(--wp-circle-bg);
  border: 2px solid var(--wp-circle-border);
  color: rgba(255, 255, 255, 0.85);
  font-size: 14px;
  font-weight: 700;
  transition: background-color 0.2s ease, border-color 0.2s ease,
    box-shadow 0.2s ease, color 0.2s ease;
}

.wp__check {
  width: 16px;
  height: 16px;
  color: var(--wp-accent);
}

.wp__item.is-complete .wp__circle {
  border-color: rgba(94, 230, 242, 0.6);
}

.wp__item.is-active .wp__circle {
  background: #ffffff;
  border-color: #ffffff;
  color: #0a4468;
  box-shadow: 0 0 0 5px rgba(255, 255, 255, 0.18);
}

.wp__item:not(.is-active):not(.is-locked) .wp__step:hover .wp__circle {
  border-color: rgba(255, 255, 255, 0.75);
}

.wp__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding-top: 1px;
}

.wp__badge {
  margin-bottom: 2px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--wp-accent);
}

.wp__step-title {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.25;
  color: rgba(255, 255, 255, 0.88);
}

.wp__item.is-active .wp__step-title {
  color: #ffffff;
}

.wp__step-subtitle {
  margin-top: 2px;
  font-size: 12.5px;
  color: var(--wp-muted);
}

/* locked steps */
.wp__item.is-locked .wp__circle {
  opacity: 0.7;
}

.wp__item.is-locked .wp__text {
  opacity: 0.6;
}

/* support box */
.wp__support {
  margin-top: 28px;
  padding: 14px 14px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: rgba(4, 38, 66, 0.35);
  font-size: 12px;
  line-height: 1.5;
  color: var(--wp-muted);
}

.wp__support :deep(strong) {
  color: #ffffff;
}

.wp__support :deep(p) {
  margin: 6px 0 0;
}

.wp__support :deep(a) {
  color: var(--wp-accent);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.wp__footer {
  margin-top: 14px;
  padding-left: 2px;
  font-size: 11.5px;
  color: var(--wp-muted);
}
</style>