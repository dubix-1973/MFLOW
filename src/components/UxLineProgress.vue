<script setup>
const props = defineProps({
  // [{ no: 1, title: 'Personal Information', isCompleted: false }, ...]
  items: { type: Array, required: true },
  // index (0-based) of the current step
  currentIndex: { type: Number, default: 0 },
  disabled: { type: Boolean, default: false},
})

// 'select' -> index of the clicked step
// 'update:currentIndex' -> lets the parent use v-model:currentIndex
const emit = defineEmits(['select', 'update:currentIndex'])

function stateOf(item, index) {
  if (index === props.currentIndex) return 'current'
  return item.isCompleted ? 'completed' : 'pending'
}

function select(index) {
  emit('select', index)
  emit('update:currentIndex', index)
}
</script>

<template>
  <ol class="ux-progress" :class="[disabled ? 'disabled':'']">
    <li
      v-for="(item, index) in items"
      :key="item.no"
      class="ux-step"
      :class="`is-${stateOf(item, index)}`"
    >
      <div class="ux-track">
        <button
          type="button"
          class="ux-circle"
          :aria-current="index === currentIndex ? 'step' : undefined"
          :aria-label="`Step ${item.no}: ${item.title}`"
          @click="select(index)"
        >
          {{ item.no }}
        </button>
        <span v-if="index < items.length - 1" class="ux-line" aria-hidden="true"></span>
      </div>

      <div class="ux-info" @click="select(index)">
        <span class="ux-title">{{ item.title }}</span>

        <!-- small status label: one div per status, put an icon or text in the slots -->
        <div class="ux-status">
          <div v-if="item.isCompleted" class="ux-status-completed">
            <slot name="completed" :item="item" :index="index" />
          </div>
          <div v-else class="ux-status-pending">
            <slot name="pending" :item="item" :index="index" />
          </div>
        </div>
      </div>
    </li>
  </ol>
</template>

<style scoped>
.ux-progress {
  /* --ux-color: #0072c6; */
  --ux-color: var(--blueMain);
  --ux-text: #1a1a1a;
  --ux-size: 4.5rem;
  --ux-line: 2px;

  display: flex;
  margin: 0;
  padding: 0 1rem;
  list-style: none;
}
.ux-progress.disabled
{
  pointer-events: none;
}

/* every step stretches to fill the line, the last one only takes its circle */
.ux-step {
  flex: 1 1 0;
  min-width: 0;
}
.ux-step:last-child {
  flex: 0 0 auto;
}

.ux-track {
  display: flex;
  align-items: center;
}

.ux-circle {
  flex: none;
  box-sizing: border-box;
  display: grid;
  place-items: center;
  width: var(--ux-size);
  height: var(--ux-size);
  padding: 0;
  border: 2px solid var(--ux-color);
  border-radius: 50%;
  background: #fff;
  color: var(--ux-color);
  font: inherit;
  font-size: calc(var(--ux-size) * 0.45);
  font-weight: 300;
  cursor: pointer;
}
.ux-circle:focus-visible {
  outline: 3px solid var(--ux-color);
  outline-offset: 3px;
}

.ux-line {
  flex: 1 1 auto;
  height: var(--ux-line);
  background: var(--ux-color);
}

/* title + status sit under the circle, centered on it, and may be wider than it */
.ux-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: var(--ux-size);
  margin-top: 0.5rem;
  white-space: nowrap;
  cursor: pointer;
}

.ux-title {
  font-size: 0.8125rem;
  color: var(--ux-text);
}

.ux-status {
  margin-top: 0.25rem;
  min-height: 1.25rem; /* keeps the layout stable while the slots are empty */
  font-size: 0.75rem;
}

/* states */
.is-current .ux-circle,
.is-completed .ux-circle {
  background: var(--ux-color);
  color: #fff;
}
.is-current .ux-title {
  color: var(--ux-color);
}
.is-current .ux-circle {
  box-shadow: 0 0 0 4px rgb(0 114 198 / 0.18);
}
</style>