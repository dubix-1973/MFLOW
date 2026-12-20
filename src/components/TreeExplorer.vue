<template>
  <div class="tx-container" ref="containerRef">
    <div
      class="tx-canvas"
      :style="{
        left: canvasLeft + 'px',
        top: canvasTop + 'px',
        width: contentWidth + 'px',
        height: contentHeight + 'px',
        '--tx-slide-duration': props.slideDuration + 'ms',
        '--tx-slide-ease': props.slideEasing,
        '--tx-highlight-from': props.highlightFrom,
        '--tx-highlight-to': props.highlightTo,
        '--tx-frame-radius': props.frameRadius + 'px',
      }"
    >
      <!-- connector lines -->
      <svg class="tx-links" :width="contentWidth" :height="contentHeight">
        <defs>
          <linearGradient
            v-for="link in activeLinks"
            :key="'grad-' + link.id"
            :id="linkGradientId(link.id)"
            gradientUnits="userSpaceOnUse"
            :x1="link.x1" :y1="link.y1" :x2="link.x2" :y2="link.y2"
          >
            <stop offset="0%" :stop-color="props.highlightFrom" />
            <stop offset="100%" :stop-color="props.highlightTo" />
          </linearGradient>
        </defs>
        <transition-group name="tx-fade-link" tag="g">
          <path
            v-for="link in links"
            :key="link.id"
            :d="link.d"
            class="tx-link"
            :class="{ 'tx-link--active': link.active }"
            :style="link.active ? { stroke: 'url(#' + linkGradientId(link.id) + ')' } : null"
          />
        </transition-group>
      </svg>

      <!-- columns -->
      <transition-group name="tx-fade-col" tag="div" class="tx-columns">
        <div
          v-for="col in columns"
          :key="'col-' + col.level"
          class="tx-column"
          :style="{ left: col.x + 'px', width: props.colWidth + 'px', height: contentHeight + 'px' }"
        >
          <div class="tx-col-header" :style="{ top: col.headerTop + 'px', height: props.headerHeight + 'px' }">
            <slot name="column-header" :level="col.level" :title="col.title" :subtitle="col.subtitle">
              <div class="tx-col-title">{{ col.title }}</div>
              <div v-if="col.subtitle" class="tx-col-subtitle">{{ col.subtitle }}</div>
            </slot>
          </div>

          <transition-group name="tx-fade-item" tag="div" class="tx-column-inner">
            <div
              v-for="node in col.nodes"
              :key="node.item.node_id"
              class="tx-node"
              :class="{ 'tx-node--selected': node.selected }"
              :style="{ top: node.top + 'px', height: props.rowHeight + 'px' }"
              @click="selectNode(col.level, node.item)"
            >
              <span class="tx-node-icon">
                <slot name="icon" :item="node.item" :level="col.level" :selected="node.selected">
                  <span class="tx-icon-dot">{{ iconLetter(node.item.icon) }}</span>
                </slot>
              </span>
              <span class="tx-node-text">
                <span class="tx-node-name">{{ node.item.name }}</span>
                <span v-if="node.item.desc" class="tx-node-desc">{{ node.item.desc }}</span>
              </span>
            </div>
          </transition-group>
        </div>
      </transition-group>
    </div>
  </div>
</template>

<script setup>
/**
 * TreeExplorer.vue
 * ------------------------------------------------------------------
 * Renders a "cascading columns" tree (mcenters -> users -> orders -> files,
 * or any number of levels you configure in the data's `levels` array).
 *
 * Data shape expected (see tree_data.json):
 * {
 *   settings: { title: "" },
 *   levels: [{ index: 0, title: "..." }, ...],   // any number of levels
 *   items: [
 *     { node_id, parent_id, item_id, name, desc, icon },
 *     ...
 *   ]
 * }
 *
 * - Level 0 = items whose parent_id === -1 (always shown).
 * - Selecting an item at level N reveals its children (items whose
 *   parent_id === selected.node_id) as level N+1, and so on.
 * - Re-selecting a different item at level N clears any deeper selection.
 * - Clicking the currently-selected item again collapses everything after it.
 * - Every sub-list is vertically centered on the y-position of the parent
 *   node that produced it (matching the reference cascading-tree layout).
 * - The whole diagram is centered (both axes) inside this component's box,
 *   so just give the component a sized parent (width/height, or flex-grow).
 * - When the tree's total width/height changes (a column appears,
 *   disappears, or gets taller/shorter), the canvas eases into its new
 *   centered position instead of snapping - a horizontal/vertical "slide".
 *   Tune the feel with the `slide-duration` (ms) and `slide-easing`
 *   (any CSS easing/cubic-bezier) props.
 * - The active connector line and the selected node's frame both use the
 *   same 2-color gradient, set via `highlight-from` / `highlight-to`.
 *   The selected node renders as a rectangular frame (small corner
 *   radius via `frame-radius`), not a circular ring.
 * - Each column shows a title + subtitle above its item list (the level's
 *   title, plus an item count for the root column or the parent node's
 *   name for deeper columns). Override via the `#column-header` slot.
 */
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  data: { type: Object, required: true }, // { settings, levels, items }
  rowHeight: { type: Number, default: 60 },
  rowGap: { type: Number, default: 16 },
  colWidth: { type: Number, default: 230 },
  colGap: { type: Number, default: 90 },
  padding: { type: Number, default: 56 },
  // How the canvas eases into its new centered position whenever the
  // total tree width/height changes (columns added/removed).
  slideDuration: { type: Number, default: 450 }, // ms
  slideEasing: { type: String, default: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  // 2-color gradient used for the active connector line and the
  // selected node's frame border.
  highlightFrom: { type: String, default: '#7c9bff' },
  highlightTo: { type: String, default: '#c66cff' },
  // Corner radius of the selected node's frame box.
  frameRadius: { type: Number, default: 6 },
  // Header block (title + subtitle) shown above each column's list.
  headerHeight: { type: Number, default: 46 },
  headerGap: { type: Number, default: 14 },
})

// Unique id so multiple instances of this component on one page don't
// clash over the same <linearGradient> id.
const gradientId = `tx-grad-${Math.random().toString(36).slice(2, 9)}`

const emit = defineEmits(['select'])

// selectedPath[i] = node_id selected at level i (undefined = not yet selected)
const selectedPath = ref([])

// --- container size tracking, so we can center + slide the canvas ---
const containerRef = ref(null)
const containerW = ref(0)
const containerH = ref(0)
let resizeObserver = null

onMounted(() => {
  if (!containerRef.value) return
  const measure = () => {
    containerW.value = containerRef.value.clientWidth
    containerH.value = containerRef.value.clientHeight
  }
  measure()
  resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(containerRef.value)
})

onBeforeUnmount(() => {
  if (resizeObserver) resizeObserver.disconnect()
})

// Reset the walked path if the dataset itself changes.
watch(() => props.data, () => { selectedPath.value = [] })

const itemsByParent = computed(() => {
  const map = new Map()
  for (const it of props.data.items) {
    if (!map.has(it.parent_id)) map.set(it.parent_id, [])
    map.get(it.parent_id).push(it)
  }
  return map
})

function childrenOf(parentId) {
  return itemsByParent.value.get(parentId) || []
}

function iconLetter(name) {
  return (name || '?').charAt(0).toUpperCase()
}

const totalLevels = computed(() => props.data.levels.length)

// How many columns are currently visible: level 0, plus one more
// column for every contiguous selection made from the start.
const visibleLevelCount = computed(() => {
  let count = 1
  for (let i = 0; i < selectedPath.value.length; i++) {
    if (selectedPath.value[i] != null) count = i + 2
    else break
  }
  return Math.min(count, totalLevels.value)
})

// Layout pass 1: compute each column's items with a *relative* y
// (center-of-node coordinate), anchored to the y of the selected
// parent node from the previous column (column 0 anchors to 0).
const rawLayout = computed(() => {
  const cols = []
  const step = props.rowHeight + props.rowGap
  let prevSelectedY = 0

  for (let level = 0; level < visibleLevelCount.value; level++) {
    const items = level === 0
      ? childrenOf(-1)
      : childrenOf(selectedPath.value[level - 1])

    const n = items.length
    const anchor = level === 0 ? 0 : prevSelectedY

    const nodes = items.map((item, i) => {
      const y = anchor + (i - (n - 1) / 2) * step
      const selected = selectedPath.value[level] === item.node_id
      if (selected) prevSelectedY = y
      return { item, y, selected }
    })

    // Header (title/subtitle) sits just above this column's own topmost
    // item, so it stays anchored to that column even though columns are
    // vertically staggered relative to one another.
    const colTopY = n
      ? Math.min(...nodes.map(nd => nd.y)) - props.rowHeight / 2
      : anchor - props.rowHeight / 2
    const headerTopY = colTopY - props.headerGap - props.headerHeight

    cols.push({ level, nodes, headerTopY })
  }
  return cols
})

// Bounding box across every visible node, so we can size the canvas
// and shift everything into positive coordinates.
const bounds = computed(() => {
  let minY = Infinity
  let maxY = -Infinity
  rawLayout.value.forEach(col => {
    col.nodes.forEach(n => {
      minY = Math.min(minY, n.y - props.rowHeight / 2)
      maxY = Math.max(maxY, n.y + props.rowHeight / 2)
    })
    minY = Math.min(minY, col.headerTopY)
  })
  if (!isFinite(minY)) {
    minY = -props.rowHeight / 2
    maxY = props.rowHeight / 2
  }
  return { minY, maxY }
})

const contentHeight = computed(() => bounds.value.maxY - bounds.value.minY + props.padding * 2)
const contentWidth = computed(() => {
  const n = visibleLevelCount.value
  return n * props.colWidth + Math.max(0, n - 1) * props.colGap + props.padding * 2
})
const shiftY = computed(() => props.padding - bounds.value.minY)

// Centered position of the canvas within the (measured) container.
// Only left/top are transitioned in CSS, so this is what actually
// produces the sliding animation when contentWidth/contentHeight change.
const canvasLeft = computed(() => Math.round((containerW.value - contentWidth.value) / 2))
const canvasTop = computed(() => Math.round((containerH.value - contentHeight.value) / 2))

// Layout pass 2: absolute pixel positions ready for the template.
const columns = computed(() => rawLayout.value.map(col => {
  const title = props.data.levels.find(l => l.index === col.level)?.title || ''

  // Default subtitle: item count for the root column, otherwise the
  // name of the parent node whose children this column is showing.
  // Override with the `#column-header` slot for custom copy.
  let subtitle = ''
  if (col.level === 0) {
    const n = col.nodes.length
    subtitle = `${n} ${n === 1 ? 'option' : 'options'}`
  } else {
    const parentId = selectedPath.value[col.level - 1]
    const parentItem = props.data.items.find(it => it.node_id === parentId)
    subtitle = parentItem ? parentItem.name : ''
  }

  return {
    level: col.level,
    x: props.padding + col.level * (props.colWidth + props.colGap),
    title,
    subtitle,
    headerTop: col.headerTopY + shiftY.value,
    nodes: col.nodes.map(n => ({
      ...n,
      top: n.y + shiftY.value - props.rowHeight / 2,
    })),
  }
}))

// One curved link per (parent -> child) pair between adjacent visible
// columns. Only the *selected* node of a column has an expanded next
// column, so it's the sole source of links into that next column.
const links = computed(() => {
  const result = []
  for (let level = 0; level < columns.value.length - 1; level++) {
    const col = columns.value[level]
    const nextCol = columns.value[level + 1]
    const parent = col.nodes.find(n => n.selected)
    if (!parent) continue

    const x1 = col.x + props.colWidth
    const y1 = parent.top + props.rowHeight / 2
    const x2 = nextCol.x

    for (const child of nextCol.nodes) {
      const y2 = child.top + props.rowHeight / 2
      const midX = (x1 + x2) / 2
      result.push({
        id: `${col.level}-${child.item.node_id}`,
        d: `M ${x1},${y1} C ${midX},${y1} ${midX},${y2} ${x2},${y2}`,
        active: selectedPath.value[level + 1] === child.item.node_id,
        x1, y1, x2, y2,
      })
    }
  }
  return result
})

// Only active links need their own gradient definition (the rest use a
// plain dim stroke via CSS), so keep the <defs> list small.
const activeLinks = computed(() => links.value.filter(l => l.active))

function linkGradientId(linkId) {
  return `${gradientId}-${linkId}`
}

function selectNode(level, item) {
  if (selectedPath.value[level] === item.node_id) {
    // clicking the already-selected node collapses everything after it
    selectedPath.value = selectedPath.value.slice(0, level)
  } else {
    selectedPath.value = [...selectedPath.value.slice(0, level), item.node_id]
  }
  emit('select', { level, item, path: [...selectedPath.value] })
}
</script>

<style scoped>
.tx-container {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: auto;
  box-sizing: border-box;
}

.tx-canvas {
  position: absolute;
  /* left/top ease into their new centered position whenever the tree's
     total width/height changes (columns added/removed). Width/height
     themselves are left to update instantly, since everything drawn
     inside the canvas already uses fixed pixel coordinates for that
     target size - only the canvas's centered offset needs to slide. */
  transition:
    left var(--tx-slide-duration, 450ms) var(--tx-slide-ease, cubic-bezier(0.22, 1, 0.36, 1)),
    top var(--tx-slide-duration, 450ms) var(--tx-slide-ease, cubic-bezier(0.22, 1, 0.36, 1));
}

.tx-links {
  position: absolute;
  top: 0;
  left: 0;
  overflow: visible;
  pointer-events: none;
}

.tx-link {
  fill: none;
  stroke: #434343;
  stroke-width: 1.5;
  transition: stroke 0.25s ease, stroke-width 0.25s ease, opacity 0.25s ease;
}

.tx-link--active {
  stroke: #7c9bff;
  stroke-width: 2;
}

.tx-columns {
  position: absolute;
  inset: 0;
}

.tx-column {
  position: absolute;
  top: 0;
}

.tx-column-inner {
  position: relative;
  width: 100%;
  height: 100%;
}

.tx-col-header {
  position: absolute;
  left: 0;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  padding: 0 14px;
}

.tx-col-title {
  font-size: 14px;
  font-weight: 600;
  color: #eef0f4;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tx-col-subtitle {
  font-size: 12px;
  color: #7d8290;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tx-node {
  position: absolute;
  left: 0;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border-radius: 10px;
  border: 2px solid transparent;
  background:
    linear-gradient(#1c1c1c, #1c1c1c) padding-box,
    linear-gradient(#1c1c1c, #1c1c1c) border-box;
  color: #b7bcc7;
  cursor: pointer;
  user-select: none;
  transition: background 0.18s ease, color 0.18s ease, border-radius 0.18s ease;
}

.tx-node:hover {
  background:
    linear-gradient(#151515, #151515) padding-box,
    linear-gradient(#151515, #151515) border-box;
}

.tx-node--selected {
  border-radius: var(--tx-frame-radius, 6px);
  color: #f2f3f6;
  background:
    linear-gradient(#151515, #151515) padding-box,
    linear-gradient(90deg, var(--tx-highlight-from, #7c9bff), var(--tx-highlight-to, #c66cff)) border-box;
}

.tx-icon-dot {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #363c48;
  color: #e7e9ee;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  font-weight: 600;
}

.tx-node--selected .tx-icon-dot {
  background: #454c5c;
}

.tx-node-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.tx-node-name {
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tx-node-desc {
  font-size: 11px;
  line-height: 1.3;
  color: #6a6a6a;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.tx-node-icon
{
    border: solid 1px #404040;
    border-radius: 6px;
    width: 30px;
    height: 30px;
    display: flex;
    align-items: center;
    align-content: center;
}
.tx-icon-svg
{
  margin: auto;
}

/* --- fade transitions --- */
.tx-fade-item-enter-active,
.tx-fade-item-leave-active,
.tx-fade-col-enter-active,
.tx-fade-col-leave-active,
.tx-fade-link-enter-active,
.tx-fade-link-leave-active {
  transition: opacity 0.22s ease;
}

.tx-fade-item-enter-from,
.tx-fade-item-leave-to,
.tx-fade-col-enter-from,
.tx-fade-col-leave-to,
.tx-fade-link-enter-from,
.tx-fade-link-leave-to {
  opacity: 0;
}

/* keep leaving nodes from affecting layout flow while they fade out */
.tx-fade-item-leave-active,
.tx-fade-col-leave-active {
  position: absolute;
}
</style>