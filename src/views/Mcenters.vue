<script setup>
import { computed, onMounted, ref } from 'vue'
import { useMcentersStore } from '../stores/mcenters'
import StatCard from '../components/StatCard.vue'
import DataTable from '../components/DataTable.vue'
import Badge from '../components/Badge.vue'
import { FileSpreadsheet, SquarePlus , RefreshCcw, Check } from 'lucide-vue-next'
import UxTabsPopup        from '../components/UxTabsPopup.vue'
import MCenterInfo         from '@/views/mcenters/MCenterInfo.vue'
  import UxButton         from '../components/UxButton.vue'

const store = useMcentersStore()
const selectedMcenterID = ref(null);

onMounted(() => {
  store.loadItems()
})

function openAddModal() {
  store.openAddModal()
}

function addNewMcenter()
{
  selectedMcenterID.value = -1;
}
function openEditModal(row) {

  selectedMcenterID.value = row.id;
}

const statusTone = { Operational: 'success', 'Under Maintenance': 'warning', Offline: 'danger' }
function utilTone(v) {
  if (v > 85) return 'danger'
  if (v > 60) return 'warning'
  return 'success'
}

////////////////////////////////////////////////////////////
//  IMPORTANT Tabs usage: 
//  The tab item id param must match the slot 
//  e.g. <template #info="{ itemId }"> => the id: 'info'
const tabs = [
  { id: 'info', label: 'MCenter Information' }
]
</script>
////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////

<template>
  <div class="stack">

    <section class="action-bar" aria-label="Orders actions">


          <UxButton theme="blue" @click="addNewMcenter">
            <template #icon><FileSpreadsheet :size="16"  /></template>
            Add MCenter
          </UxButton>   

          <UxButton @click="store.loadItems()" theme="navy">
            <template #icon><RefreshCcw :size="16"  /></template>
            Reload
          </UxButton>          

    </section>

    <br/>
    <!-- selectedMcenterID==={{ selectedMcenterID }} -->

    <!-- <div class="stat-grid">
      <StatCard label="Total centers" :value="String(store.items.length)" :icon="Building2" />
      <StatCard label="Operational" :value="String(store.operationalCount)" delta="Healthy" trend="up" :icon="Activity" />
      <StatCard
        label="Avg. utilization"
        :value="`${Math.round(store.items.reduce((s, m) => s + m.utilization, 0) / store.items.length)}%`"
        :icon="Gauge"
      />
    </div> -->

    <DataTable
      :columns="[
        { key: 'id', label: 'ID' },
        { key: 'McenterName', label: 'MCenter Name' , fontWeight:'bold' },
        { key: 'McenterCountry', label: 'MCenter Country' },
        { key: 'McenterContactPerson', label: 'Contact' },
        { key: 'isActive', label: 'Active' },
        { key: 'HasPWSIntegration', label: 'PWS Integration' },
      ]"
      :rows="store.items"
      @click-row="(row) => openEditModal(row)"
    >
      <template #cell-isActive="{ row }">
        <span v-if="row.isActive==1" class="check-cell">
          <Check color="#3e9392" :size="16" />
        </span>
        <span v-else></span>
      </template>
      <template #cell-HasPWSIntegration="{ row }">
        <span v-if="row.HasPWSIntegration" class="check-cell">
          <Check color="#3e9392" :size="16" />
        </span>
        <span v-else></span>
      </template>
    </DataTable>

    <UxTabsPopup
      :item-id="selectedMcenterID"
      :title="selectedMcenterID>-1 ? 'MCenter '+selectedMcenterID : 'Add MCenter' "
      :tabs="tabs"
      @close="selectedMcenterID = null" >
      <template #info="{ itemId }">
        <MCenterInfo @itemUpdated="selectedMcenterID=null;store.loadItems()" :itemId="selectedMcenterID"></MCenterInfo>
      </template>
    </UxTabsPopup>    

  </div>
</template>

<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 8, 23, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  padding: 20px;
}

.modal-card {
  width: min(100%, 480px);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: 0 20px 45px rgba(0, 0, 0, 0.32);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.modal-close {
  border: none;
  background: transparent;
  color: var(--text-primary);
  font-size: 22px;
  cursor: pointer;
}

.modal-copy {
  color: var(--text-secondary);
  margin-bottom: 12px;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--text-primary);
  font-size: 13px;
}

.field input {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 8px 10px;
  background: var(--surface-2);
  color: var(--text-primary);
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-primary);
  font-size: 13px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 6px;
}

.secondary {
  background: transparent;
  border-color: var(--border-strong);
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: var(--text-primary);
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.util-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 140px;
}

.util-bar {
  flex: 1;
  height: 6px;
  border-radius: 3px;
  background: var(--surface-3);
  overflow: hidden;
}

.util-fill {
  height: 100%;
  border-radius: 3px;
}

.util-fill.success { background: var(--success); }
.util-fill.warning { background: var(--accent); }
.util-fill.danger { background: var(--danger); }

.util-pct {
  font-size: 12px;
  color: var(--text-secondary);
  width: 34px;
  text-align: right;
}

@media (max-width: 1000px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
