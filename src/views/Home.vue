<script setup>

  import { computed, onMounted, ref } from 'vue'
  import { useOrdersStore } from '@/stores/orders'
  import { useAuthStore } from '@/stores/auth'
  import { formatCurrency, formatDate, formatDateShort } from '../stores/mockUtils'

  function truncateText(value, maxLength = 40) {
    if (value === null || value === undefined) return ''
    const text = String(value)
    return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text
  }

  //tree
  import TreeExplorer         from '@/components/TreeExplorer.vue'
  import treeData             from '@/data/tree_data.json'
  import { resolveIcon }      from '@/components/icons.js'


  import HomeOrdercards         from '@/views/home/HomeOrdercards.vue'
  import HomeStats         from '@/views/home/HomeStats.vue'

  //import OrderFiles         from '@/views/orders/OrderFiles.vue'
  //import OrderHistory       from '@/views/orders/OrderHistory.vue'
  //import OrderMapping       from '@/views/orders/OrderMapping.vue'
  //import OrderStatus       from '@/views/orders/OrderStatus.vue'
  //import OrderPlanners       from '@/views/orders/OrderPlanners.vue'
  //import StatCard         from '../components/StatCard.vue'
  //import DataTable        from '../components/DataTable.vue'
  //import DataPager        from '../components/DataPager.vue'
  //import Badge            from '../components/Badge.vue'
  //import OrdersFilter     from '../views/OrdersFilter.vue'
  import UxButton         from '../components/UxButton.vue'
  import UxTabsPopup        from '../components/UxTabsPopup.vue'
  import { PackageSearch, DollarSign, Clock, Truck, FileSpreadsheet, RefreshCcw, Archive, CircleDot,TriangleAlert } from 'lucide-vue-next'

const store = useOrdersStore()
const auth = useAuthStore()
const selectedOrderIds = ref([])

onMounted(async () => {
  selectedOrderIds.value = []
  await Promise.all([
    //store.loadFiltersOptions(),
    //store.loadDoctorsList(),
    //store.loadOrders(),
  ])
})

const statusTone = {
  Pending: 'warning',
  Processing: 'accent',
  Shipped: 'neutral',
  Delivered: 'success',
  Cancelled: 'danger',
}

const statusColors = {
  Pending: '#F59E0B',
  Processing: '#3B82F6',
  Shipped: '#6B7280',
  Delivered: '#10B981',
  Cancelled: '#EF4444',
}

function getStatusStyle(status) {
  //backgroundColor: statusColors[status] || '#0076C0',
  var statVarName = '--status'+status;
  return {
    backgroundColor: 'var('+statVarName+')',//statusColors[status] || '#0076C0',
    color: '#fff',
    padding: '6px 10px',
    borderRadius: '20px',
    fontSize: '10px',
    display: 'inline-block',
  }
}
const selectedStatusIds = ref([]) // e.g. ['shipped', 'returned']



function onSelect({ level, item, path }) {
  console.log('selected', { level, item, path })
}
</script>

<template>
  <div class="stack">
    <div>
         <HomeOrdercards
            :selectable="false"
            v-model:selected-item-ids="selectedStatusIds"        
        ></HomeOrdercards> 
    </div>
    <div>
        <HomeStats></HomeStats>
    </div>    
    <div class="treeExpContainer">
      <div class="treeTitle">
        Orders explorer
      </div>
        <TreeExplorer :data="treeData" :slide-duration="1000" slide-easing="cubic-bezier(0.62, -0.02, 0.37, 1)"
          highlight-from="#38a2fd"
          highlight-to="#0066ff"
          :frame-radius="12"          
          >
          <template #icon="{ item, selected }">
            <component
              :is="resolveIcon(item.icon)"
              :size="18"
              :stroke-width="1.5"
              style="margin:auto"
              :class="['tx-icon-svg', { 'tx-icon-svg--selected': selected }]"
            />
          </template>

          </TreeExplorer>
        <!--
          Optional: plug in a real icon set instead of the default
          letter-badge fallback. `item.icon` holds the icon name from
          the JSON (e.g. "user", "file-check", "clipboard-list").
          Example with lucide-vue-next:
          <template #icon="{ item }">
            <component :is="iconMap[item.icon]" :size="16" />
          </template>
        -->
    </div>

  </div>
</template>


<style scoped>
.stack {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.treeExpContainer
{
  background: #202020;
  width: 100%;
  height: 34vw;
  border-radius: 20px;
  position: relative;
}
.treeExpContainer .treeTitle
{
  color: #fff;
  position: absolute;
  top: 25px;
  left: 25px;
}

@media (max-width: 1000px) {

}
</style>
