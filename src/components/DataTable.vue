<script setup>
const props = defineProps({
  columns: { type: Array, required: true }, // [{ key, label, align }]
  rows: { type: Array, required: true },
  rowKey: { type: String, default: 'id' },
  selectable: { type: Boolean, default: false },
  selectedIds: { type: Array, default: () => [] },
})

const emit = defineEmits(['click-row', 'toggle-select'])

function getRowIdentifier(row) {
  return row?.[props.rowKey] ?? row?.id ?? row?.WO_ID ?? null
}

function isSelected(row) {
  return props.selectedIds.includes(getRowIdentifier(row))
}

function toggleSelection(row, event) {
  event.stopPropagation()
  emit('toggle-select', row)
}
</script>

<template>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th v-if="selectable" class="select-col">Select</th>
          <th
            v-for="col in columns"
            :key="col.key"
            :style="{
              textAlign: col.align || 'left',
              maxWidth: col.maxWidth || undefined,
              width: col.maxWidth || undefined,
            }"
          >
            {{ col.label }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="getRowIdentifier(row)" class="clickable-row" @click="emit('click-row', row)">
          <td v-if="selectable" class="select-col">
            <span
              class="selection-box"
              :class="{ selected: isSelected(row) }"
              @click="toggleSelection(row, $event)"
              role="button"
              tabindex="0"
              @keydown.enter.prevent="toggleSelection(row, $event)"
              @keydown.space.prevent="toggleSelection(row, $event)"
            />
          </td>
          <td
            v-for="col in columns"
            :key="col.key"
            :style="{
              textAlign: col.align || 'left',
              maxWidth: col.maxWidth || undefined,
              width: col.maxWidth || undefined,
              fontWeight: col.fontWeight || undefined,
            }"
          >
            <slot :name="`cell-${col.key}`" :row="row">{{ row[col.key] }}</slot>
          </td>
        </tr>
        <tr v-if="rows.length === 0">
          <td :colspan="columns.length" class="empty-cell">
            <slot name="empty">Nothing here yet.</slot>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-wrap {
  /* background: var(--surface); */
  border: 1px solid transparent;
  border-radius: var(--radius-md);
  overflow: hidden;
  overflow-x: auto;
}
table {
  font-size: 13.5px;
}
thead th {
  text-align: left;
  font-size: 11.5px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color:#fff;
  /* color: #20202; var(--text-tertiary); */
  font-weight: 600;
  padding: 12px 12px;
  border-bottom: 1px solid var(--border);
  white-space: normal;
  word-break: break-word;
  background: var(--blueMain);
}

tbody td {
  padding: 10px 12px;
  border-bottom: 1px solid #ccc;  /* var(--border) */
  /* color: var(--text-primary); */
  color:#202020;
  white-space: normal;
  word-break: break-word;
  font-size: 11px;
  height: 10px;
  box-sizing: border-box;
  vertical-align: middle;
}
tbody td:hover {
  background-color: var(--uxBlueHover);
}


tbody tr:last-child td {
  border-bottom: none;
}

tbody tr {
  background: #fff;
}
tbody tr:hover {
  
  background: var(--accent);
}
tbody  tr:hover td {
    color:#fff;
}

.clickable-row {
  cursor: pointer;
}

.empty-cell {
  text-align: center;
  color: var(--text-tertiary);
  padding: 32px 18px;
}

.select-col {
  width: 42px;
  text-align: center;
  vertical-align: middle;
}

.selection-box {
  display: inline-block;
  width: 16px;
  height: 16px;
  border: 2px solid #4b5563;
  border-radius: 3px;
  background: #fff;
  cursor: pointer;
  transition: all 0.2s ease;
}

.selection-box.selected {
  background: #0076C0;
  border-color: #0076C0;
  box-shadow: inset 0 0 0 2px #fff;
}

@media (max-width: 1000px) {
  .table-wrap
  {
      overflow-x: scroll;
  }
  .table-wrap table
  {
      min-width: 600px; /* forces scroll if content needs it */
      table-layout: fixed;
  }  

  .table-wrap table th:nth-child(1),
  .table-wrap table td:nth-child(1) 
  {
    max-width: 60px !important;
  }

  .table-wrap table th,
  .table-wrap table td {
    max-width: auto;
    width: 150px !important; /* set per-column via nth-child or a class */
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }  
}

</style>
