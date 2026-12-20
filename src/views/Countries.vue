<script setup>
import { computed, onMounted, ref } from 'vue'
import { useCountriesStore } from '../stores/countries'

// import StatCard from '../components/StatCard.vue'
//import Badge from '../components/Badge.vue'

import DataTable from '../components/DataTable.vue'
import { FileSpreadsheet, SquarePlus , RefreshCcw, Check, Weight } from 'lucide-vue-next'
import UxTabsPopup        from '../components/UxTabsPopup.vue'
import CountriesFilter     from '../views/CountriesFilter.vue'
import CountryInfo         from '@/views/countries/CountryInfo.vue'

const store = useCountriesStore()
const selectedItemID = ref(null);
const selctedCountryName = ref(null);

onMounted(() => {
  loadItems()
})

const loadedItems = ref([])
const normalItems = ref([])

async function loadItems(id) 
{
  await store.loadItems();
  loadedItems.value = [];
  loadedItems.value = store.filteredItems;//items;
  
  //move the items here:
  normalItems.value= [];
  normalItems.value = loadedItems.value
    .map((item) => ({
        ...item
      }));     
  }


////////////////////////////////////////////////////////////
//  IMPORTANT Tabs usage: 
//  The tab item id param must match the slot 
//  e.g. <template #info="{ itemId }"> => the id: 'info'
const tabs = [
  { id: 'info', label: 'Country Information' }
]

function openEditModal(row) {  
  selctedCountryName.value = row.Country1;
  selectedItemID.value = row.CountryID;
}
</script>
////////////////////////////////////////////////////////////
////////////////////////////////////////////////////////////

<template>
  <div class="stack">

    <div class="toolbar">
      <div class="toolbar__left">
          <CountriesFilter></CountriesFilter>
      </div>

      <!-- <div class="toolbar__right">
        <section class="action-bar" aria-label="Orders actions">
          <button class="action-btn" @click="loadItems()">
            <RefreshCcw :size="16" />
            <span>Reload</span>
          </button>
        </section>
      </div> -->


    </div>

    <!-- {{ store.filterProps }} -->

    <DataTable 
      :columns="[
        { key: 'CountryID', label: 'ID',maxWidth: '60px' },
        { key: 'Country1', label: 'Country' ,fontWeight:'bold' },
        { key: 'Iso2', label: 'Iso2',maxWidth: '60px' },
        { key: 'isActive', label: 'Active',maxWidth: '100px' },
        { key: 'mcenter_id', label: 'MCenter',maxWidth: '220px' },
        { key: 'distributer_id', label: 'Distributer' },
      ]"
      :rows="store.filteredItems"
      @click-row="(row) => openEditModal(row)"
    >
      <template #cell-isActive="{ row }">
        <span v-if="row.isActive==1" class="check-cell">
          <Check color="#3e9392" :size="16" />
        </span>
        <span v-else></span>
      </template>

      <template #cell-mcenter_id="{ row }">
        <span>{{ store.getMcenterName(row.mcenter_id) }}</span>
      </template>
      <template #cell-distributer_id="{ row }">
        <span>{{ store.getDistributerName(row.distributer_id) }}</span>
      </template>

      
    </DataTable>

    <!-- 
      IMPORTANT !!!! THE #info slot should include the component prop name (e.g. itemId) 
      so it will be defined like this: 
      <template #info="{ itemId  }"> 
    -->
    <UxTabsPopup
      :item-id="selectedItemID"
      :title="selctedCountryName"
      :tabs="tabs"
      @close="selectedItemID = null" >
      <template #info="{ itemId  }">
        <CountryInfo 
          @itemUpdated="selectedItemID=null;store.loadItems()" 
          :itemId="selectedItemID">
        </CountryInfo>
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


.toolbar {
  width: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: space-between; /* pushes left group and right group apart */
  gap: 12px;
  /* padding: 10px 16px; */
  box-sizing: border-box;
  /* background: #f5f5f5; */
  /* border: 1px solid #d1d5db; */
  padding-bottom: 10px;
}

.toolbar__left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 auto; /* takes up remaining space */
  min-width: 0;   /* allows children to shrink/truncate instead of overflowing */
}

.toolbar__right {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto; /* sizes strictly to its content, no growing/shrinking */
  margin-left: auto; /* extra safety net to hug the right edge */
}


@media (max-width: 1000px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
