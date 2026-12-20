<template>
  <div
    class="card-item"
    :class="{ 'card-item--selectable': selectable, 'card-item--selected': selectable && isSelected }"
    :style="cardStyle"
    @click="handleClick"
  >
    <div class="card-item__header">
      <span class="card-item__icon">
        <slot name="icon">
          <component :is="icon || Package" v-if="icon || Package" 
            :strokeWidth="1"
            :size="64"
            class="card-item__icon-svg" />
        </slot>
      </span>
      <span class="card-item__title">{{ title }}</span>
    </div>

    <div class="card-item__value">
      <span class="card-item__number">{{ formattedNumber }}</span>
      <span v-if="percent !== null && percent !== ''" class="card-item__percent">{{ formattedPercent }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { Package } from 'lucide-vue-next'

const props = defineProps({
  // Unique identifier for this card, used by HomeOrdercards to track
  // which items are selected. Any string or number works, e.g. 'shipped'
  // or a database id.
  itemId: { type: [String, Number], default: null },
  // Solid background color for the card, e.g. '#155CFF' or 'var(--brand-blue)'
  bgColor: { type: String, default: '#155CFF' },
  // Label shown next to the icon, e.g. 'Shipped'
  title: { type: String, required: true },
  // Main stat, e.g. 1299 or '1,299'. Numbers are auto-formatted with
  // thousands separators; pass a string if you want full control.
  number: { type: [Number, String], required: true },
  // Percent shown faded next to the number, e.g. 15 or '15%'.
  // Pass null or '' to hide it entirely.
  percent: { type: [Number, String], default: null },
  // A Vue icon component, e.g. from lucide-vue-next:
  //   import { PackageSearch } from 'lucide-vue-next'
  //   <CardItem :icon="PackageSearch" ... />
  // Falls back to lucide's Package icon if omitted. You can also use
  // the #icon slot instead if you'd rather pass raw markup.
  icon: { type: [Object, Function], default: null },
  // When true, the card becomes clickable: it starts as an outlined
  // "unselected" look (no fill, dark text/border) and toggles to the
  // filled bgColor look on click. When false (default), the card is
  // always shown filled with bgColor and isn't interactive.
  selectable: { type: Boolean, default: false },
  // Dark color used for text/border/icon while unselected.
  outlineColor: { type: String, default: '#b3becb' },
  textColor: { type: String, default: '#2c2c2c' },
  // Optional controlled mode: pass a Boolean to drive selection from
  // the parent (e.g. for single-select behavior across a row) and
  // listen for @update:selected. Leave unset (null) to let the card
  // manage its own selected state internally.
  selected: { type: Boolean, default: null }
})

const emit = defineEmits(['update:selected', 'select'])

// Internal state used only when `selected` isn't externally controlled
// (i.e. props.selected === null). When controlled, isSelected reads
// props.selected directly below and this ref is never touched - so
// there's no need to keep it "in sync" via a watcher.
const internalSelected = ref(false)
const isSelected = computed(() =>
  props.selected !== null ? props.selected : internalSelected.value
)

function handleClick() {
  if (!props.selectable) return
  const next = !isSelected.value
  if (props.selected === null) internalSelected.value = next
  emit('update:selected', next)
  emit('select', { itemId: props.itemId, title: props.title, selected: next })
}

const cardStyle = computed(() => {
  const filled = !props.selectable || isSelected.value
  if (filled) {
    return {
      background: props.bgColor,
      color: '#ffffff',
      borderColor: 'transparent'
    }
  }
  return {
    background: 'transparent',
    color: props.textColor,
    borderColor: props.outlineColor
  }
})

const formattedNumber = computed(() => {
  if (typeof props.number === 'number') {
    return props.number.toLocaleString('en-US')
  }
  return props.number
})

const formattedPercent = computed(() => {
  if (props.percent === null || props.percent === '') return ''
  const str = String(props.percent)
  return str.endsWith('%') ? str : `${str}%`
})
</script>

<style scoped>
.card-item {
  --card-fg: #ffffff;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 10px;
  min-width: 0;
  height: 132px;
  padding: 18px 30px;
  border-radius: 20px;
  border: 1px solid transparent;
  color: var(--card-fg);
  font-family: 'Google Sans Flex', -apple-system, sans-serif;
  /* box-shadow: 0 8px 20px -10px rgba(0, 0, 0, 0.35); */
  overflow: hidden;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}

.card-item--selectable {
  cursor: pointer;
  box-shadow: none;
}
.card-item--selectable:not(.card-item--selected):hover {
  border-color: currentColor;
  background: rgba(15, 23, 42, 0.04);
}
.card-item--selectable.card-item--selected {
  /* box-shadow: 0 8px 20px -10px rgba(0, 0, 0, 0.35); */
}

.card-item__header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-item__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  flex-shrink: 0;
  opacity: 0.95;
}
.card-item__icon :deep(.card-item__icon-svg),
.card-item__icon :deep(svg) {
  width: 100%;
  height: 100%;
  stroke: currentColor;
}

.card-item__title {
  font-size: 14px;
  font-weight: 400;
  letter-spacing: 0.01em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-item__value {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
}

.card-item__number {
  font-size: 28px;
  font-weight: 500;
  /* letter-spacing: -0.01em; */
  line-height: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-item__percent {
  font-size: 13px;
  font-weight: 600;
  opacity: 0.55;
  white-space: nowrap;
}

@media (max-width: 480px) {
  .card-item {
    height: 118px;
    padding: 16px 16px 14px;
    border-radius: 16px;
  }
  .card-item__number { font-size: 24px; }
}
</style>