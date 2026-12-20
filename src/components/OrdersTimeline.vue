<template>
  <div class="otg">
    <!-- legend: shows which color maps to which stage label -->
    <div class="otg__legend">
      <span v-for="label in masterLabels" :key="label" class="otg__legend-item">
        <span class="otg__legend-swatch" :style="{ backgroundColor: colorForLabel(label) }"></span>
        {{ label }}
      </span>
    </div>

    <div class="otg__scroll">
      <div class="otg__inner" :style="{ width: totalWidth + 'px' }">
        <!-- header: date ticks -->
        <div class="otg__row otg__row--header">
          <div class="otg__label-col otg__label-col--header">Order</div>
          <div class="otg__track" :style="trackBgStyle">
            <div
              v-for="tick in dateTicks"
              :key="tick.dayIndex"
              class="otg__tick"
              :style="{ left: tick.offset + 'px' }"
            >
              {{ tick.label }}
            </div>
          </div>
        </div>

        <!-- one row per order -->
        <div v-for="row in rows" :key="row.order" class="otg__row">
          <div class="otg__label-col">
            <div class="otg__label-order">#{{ row.order }}</div>
            <div class="otg__label-doctor">{{ row.doctor }}</div>
          </div>

          <div class="otg__track" :style="trackBgStyle">
            <div
              v-for="(seg, i) in row.segments"
              :key="i"
              class="otg__segment"
              :style="{
                left: seg.offset + 'px',
                width: dayWidth - 2 + 'px',
                backgroundColor: seg.color,
              }"
              :title="seg.tooltip"
            >
              {{ seg.label }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  orders: { type: Array, required: true }, // [{ order, doctor, timeline: [{label, date, time}] }]
  dayWidth: { type: Number, default: 28 }, // px per day column
  tickIntervalDays: { type: Number, default: 7 }, // show a date label every N days
  colors: {
    type: Array,
    default: () => ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#0891b2', '#ef4444', '#64748b'],
  },
})

// --- date helpers (no external deps) ---
function parseDateOnly(dateStr) {
  const [m, d, y] = dateStr.split('/').map(Number)
  return new Date(y, m - 1, d) // local midnight, avoids DST/time drift
}

function parseDateTime(dateStr, timeStr) {
  return new Date(`${dateStr} ${timeStr}`)
}

function daysBetween(a, b) {
  return Math.round((b - a) / 86400000)
}

// --- master label order + color mapping (consistent across all rows) ---
const masterLabels = computed(() => {
  const seen = []
  for (const order of props.orders) {
    for (const item of order.timeline) {
      if (!seen.includes(item.label)) seen.push(item.label)
    }
  }
  return seen
})

function colorForLabel(label) {
  const idx = masterLabels.value.indexOf(label)
  return props.colors[idx % props.colors.length]
}

// --- overall date range: oldest date in the dataset -> +1 year ---
const startDate = computed(() => {
  let min = null
  for (const order of props.orders) {
    for (const item of order.timeline) {
      const d = parseDateOnly(item.date)
      if (!min || d < min) min = d
    }
  }
  return min || new Date()
})

const endDate = computed(() => {
  const d = new Date(startDate.value)
  d.setFullYear(d.getFullYear() + 1)
  return d
})

const totalDays = computed(() => daysBetween(startDate.value, endDate.value) + 1)
const timelineWidth = computed(() => totalDays.value * props.dayWidth)
const totalWidth = computed(() => timelineWidth.value + 160) // + label column width

const trackBgStyle = computed(() => ({
  width: timelineWidth.value + 'px',
  backgroundImage: `repeating-linear-gradient(to right, #e5e7eb 0, #e5e7eb 1px, transparent 1px, transparent ${props.dayWidth}px)`,
}))

const dateTicks = computed(() => {
  const ticks = []
  for (let day = 0; day < totalDays.value; day += props.tickIntervalDays) {
    const d = new Date(startDate.value)
    d.setDate(d.getDate() + day)
    ticks.push({
      dayIndex: day,
      offset: day * props.dayWidth,
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    })
  }
  return ticks
})

// --- per-order: group same-day timeline events into single segments ---
const rows = computed(() =>
  props.orders.map((order) => {
    const sorted = [...order.timeline].sort(
      (a, b) => parseDateTime(a.date, a.time) - parseDateTime(b.date, b.time)
    )

    const groups = []
    for (const item of sorted) {
      const last = groups[groups.length - 1]
      if (last && last.date === item.date) {
        last.items.push(item)
      } else {
        groups.push({ date: item.date, items: [item] })
      }
    }

    const segments = groups.map((group) => {
      const dayIndex = daysBetween(startDate.value, parseDateOnly(group.date))
      const labels = group.items.map((i) => i.label)
      const lastLabel = labels[labels.length - 1]
      return {
        offset: dayIndex * props.dayWidth,
        label: labels.join(', '),
        color: colorForLabel(lastLabel),
        tooltip: group.items.map((i) => `${i.label} — ${i.date} ${i.time}`).join('\n'),
      }
    })

    return { order: order.order, doctor: order.doctor, segments }
  })
)
</script>

<style scoped>
.otg {
  font-family: inherit;
  width: 100%;
}

.otg__legend {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  padding: 8px 4px 14px;
  font-size: 13px;
  color: #202020;
}

.otg__legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.otg__legend-swatch {
  width: 12px;
  height: 12px;
  border-radius: 3px;
  flex-shrink: 0;
}

.otg__scroll {
  width: 100%;
  overflow-x: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.otg__inner {
  display: flex;
  flex-direction: column;
}

.otg__row {
  display: flex;
  align-items: stretch;
  border-bottom: 1px solid #eef0f3;
}

.otg__row:last-child {
  border-bottom: none;
}

.otg__row--header {
  border-bottom: 1px solid #d1d5db;
}

.otg__label-col {
  position: sticky;
  left: 0;
  z-index: 2;
  width: 160px;
  min-width: 160px;
  padding: 8px 12px;
  background: #ffffff;
  border-right: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.otg__label-col--header {
  font-size: 13px;
  font-weight: 600;
  color: #202020;
  background: #f9fafb;
}

.otg__label-order {
  font-size: 13px;
  font-weight: 600;
  color: #202020;
}

.otg__label-doctor {
  font-size: 12px;
  color: #6b7280;
}

.otg__track {
  position: relative;
  min-height: 48px;
  background-repeat: repeat-x;
  background-position: -1px 0;
}

.otg__row--header .otg__track {
  min-height: 32px;
  background: none;
}

.otg__tick {
  position: absolute;
  top: 8px;
  font-size: 11px;
  color: #6b7280;
  white-space: nowrap;
  transform: translateX(2px);
}

.otg__segment {
  position: absolute;
  top: 8px;
  height: 32px;
  display: flex;
  align-items: center;
  padding: 0 6px;
  border-radius: 6px;
  color: #ffffff;
  font-size: 11px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: default;
}
</style>