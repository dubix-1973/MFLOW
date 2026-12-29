<script setup>

  import { computed, onMounted, ref} from 'vue'
  import { RouterLink, useRoute, useRouter } from 'vue-router'
  import { useOrdersStore } from '@/stores/orders'
  import { useAuthStore } from '@/stores/auth'
  import { formatCurrency, formatDate, formatDateShort } from '../stores/mockUtils'

  const route = useRoute()
  const router = useRouter()


  function truncateText(value, maxLength = 40) {
    if (value === null || value === undefined) return ''
    const text = String(value)
    return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text
  }

  import HomeOrdercards         from '@/views/home/HomeOrdercards.vue'

  import OrderTooth       from '@/views/orders/OrderTooth.vue'
  import OrderFiles         from '@/views/orders/OrderFiles.vue'
  import OrderHistory       from '@/views/orders/OrderHistory.vue'
  import OrderMapping       from '@/views/orders/OrderMapping.vue'
  import OrderStatus       from '@/views/orders/OrderStatus.vue'
  import OrderPlanners       from '@/views/orders/OrderPlanners.vue'

  import StatCard         from '../components/StatCard.vue'
  import DataTable        from '../components/DataTable.vue'
  import DataPager        from '../components/DataPager.vue'
  import Badge            from '../components/Badge.vue'
  import OrdersFilter     from '../views/OrdersFilter.vue'
  import UxButton         from '../components/UxButton.vue'
  import UxTabsPopup        from '../components/UxTabsPopup.vue'
  import { PackageSearch, DollarSign, Clock, Truck, FileSpreadsheet, RefreshCcw, Archive, CircleDot,TriangleAlert } from 'lucide-vue-next'

  const selectedStatusIds = ref([]) // e.g. ['shipped', 'returned']
  // /    v-model:selected-item-ids="selectedStatusIds"
  const store = useOrdersStore()
  const auth = useAuthStore()
  const selectedOrderIds = ref([])

  const { viewMode = "admin" } = defineProps({
    viewMode: { type: String, default: "admin" } // 'admin' | 'client'
  });

  onMounted(async () => {
    selectedOrderIds.value = []
    await Promise.all([
      store.loadFiltersOptions(),
      store.loadDoctorsList(),
      store.loadOrders(),
    ])
  })

const columns = [
  { key: 'WO_ID',               label: 'No.'          ,maxWidth: '34px' },
  { key: 'StatusName',          label: 'Status'       ,maxWidth: '80px' },
  { key: 'DoctorName',          label: 'Doctor'       ,maxWidth: '200px' },
  { key: 'McenterName',         label: 'Mcenter'      ,maxWidth: '100px' },
  { key: 'Cust_name',           label: 'Patient ID'   ,maxWidth: '60px'},
  { key: 'Order_date',          label: 'Date Created' ,maxWidth: '100px' },
  { key: 'Actual_implant_date', label: 'Surgery Date' ,maxWidth: '60px' },
  { key: 'MSOFT_CASE_NO',       label: 'MSOFT Case'   ,maxWidth: '60px' },
  { key: 'PwsOrderID',          label: 'PWS ID'       ,maxWidth: '60px' },
  { key: 'Issues',              label: 'Issues'       ,maxWidth: '80px' },
]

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

const shippedToday = computed(() => store.items.filter((o) => o.status === 'Shipped').length)
const showStatsText = computed(() => String(store.showStats))

const pageIndex = computed({
  get: () => store.ordersRequestPayload.page_index,
  set: (val) => { store.ordersRequestPayload.page_index = val },
})
const pageSize = computed({
  get: () => store.ordersRequestPayload.page_size
})
const totalResults = computed({
  get:()=> store.items[0] ?  store.items[0].TotalResults : 0
})


function toggleOrderSelection(row) 
{
  const id = row.WO_ID ?? row.id
  const exists = selectedOrderIds.value.includes(id)
  selectedOrderIds.value = exists
    ? selectedOrderIds.value.filter((item) => item !== id)
    : [...selectedOrderIds.value, id]
}

function movePage(delta)
{
  const totalPages = Math.max(1, Math.ceil(totalResults.value / pageSize.value))
  const next = pageIndex.value + delta;
  pageIndex.value = Math.min(Math.max(next, 0), totalPages-1)
  store.loadOrders();
}

//open popup
const openOrderId = ref(null)
function dataClickedRow(row)
{  
  // alert("viewMode="+viewMode);
  // return ;
  if(viewMode=='client')
  {
    openOrderId.value = row.WO_ID
    //router.push({ name: 'order',params: { id: row.WO_ID } })
  }
  if(viewMode=='admin')
  {
    openOrderId.value = row.WO_ID
  }  
}

////////////////
////////////////
const allTabs = [
  { id: "chart",    label: "Order Chart"                      },
  { id: "files",    label: "Order Files"                      },
  { id: "history",  label: "Order History"                    },
  { id: "mapping",  label: "Case Mapping",  modes: ["admin"]  },
  { id: "status",   label: "Status",        modes: ["admin"]  },
  { id: "planners", label: "Planners",      modes: ["admin"]  }
];
const tabs = computed(() =>
  allTabs.filter(tab => !tab.modes || tab.modes.includes(viewMode))
);
////////////////
////////////////



///STATUS CARDS SELECTION CHANGES
function handleSelectionChange(ids) {
  //console.log('new selection:', ids)
  selectedStatusIds.value = ids
  store.ordersRequestPayload.status_options = selectedStatusIds.value 
  store.loadOrders()
}

function onReloadListAndShowOrder(newOrderID)
{
  store.loadOrders()
  openOrderId.value = newOrderID
}

</script>

<style lang="css" scoped>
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
          padding-top: 10px;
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
</style>

<template>
  <div class="stack">
    <!-- <p class="store-state">showStats: {{ showStatsText }}</p> -->
    <!-- {{ store.filtersOptions }} -->
      <!-- {{ auth.user }} -->
    <!-- {{ store.doctorsList[0] }}
    { "ID": 1429, "Name": "Jose Navarro" } -->
    
    <!-- {{ auth.user.data.userID }} -->
    <HomeOrdercards 
      :selectable="true"
      v-model:selected-item-ids="selectedStatusIds"
      @update:selected-item-ids="handleSelectionChange"
      ></HomeOrdercards>

      <!-- viewMode===={{ viewMode }} -->

    <div class="toolbar">
      <div class="toolbar__left ordersFilter">
        <!-- left-aligned components -->
         <OrdersFilter :viewMode="viewMode"></OrdersFilter>
      </div>

      <div class="toolbar__right">
        <!-- right-aligned buttons, sized to their content -->
          <UxButton @click="store.loadOrders()" theme="navy">
            <template #icon><RefreshCcw :size="16"  /></template>
            Reload
          </UxButton>          
          <UxButton theme="blue" @click="store.loadOrders(true)">
            <template #icon><FileSpreadsheet :size="16"  /></template>
            Export
          </UxButton>          
          <!-- <UxButton theme="blue">
            <template #icon><CircleDot :size="16" /></template>
            Change Status
          </UxButton>    -->
      </div>
    </div>


    <!-- <div style="color:#000">
      {{ selectedOrderIds }}
    </div> -->

    <!-- <div class="stat-grid" v-if="store.showStats">
      <StatCard label="Total revenue" :value="formatCurrency(store.revenue)" delta="+12.4% vs last month" trend="up" :icon="DollarSign" />
      <StatCard label="Orders" :value="String(store.items.length)" delta="+8 this week" trend="up" :icon="PackageSearch" />
      <StatCard label="Pending" :value="String(store.pendingCount)" delta="Needs review" trend="down" :icon="Clock" />
      <StatCard label="Shipped" :value="String(shippedToday)" delta="On schedule" trend="up" :icon="Truck" />
    </div> -->

    <!-- <br/>
    
   <div style="color:#000">
      Is store loading: {{ store.loading }}
      <br/>
      store.ordersRequestPayload={{ store.ordersRequestPayload }}
      <br/>
      store.items = {{ store.items.length }}
    </div>  -->



    <div class="datatable-wrapper" :class="{ loading: store.loading }">
      
      <DataTable
        :columns="columns"
        :rows="store.items"
        :selectable="false"
        :selected-ids="selectedOrderIds"
        row-key="WO_ID"
        @click-row="dataClickedRow"
        @toggle-select="toggleOrderSelection">

        <template #cell-id="{ row }">
          <span :class="['mono',viewMode=='client' ? 'link':'']">#{{ row.id }}</span>
        </template>
        
        <template #cell-total="{ row }">
          <span class="mono">{{ formatCurrency(row.total) }}</span>
        </template>
        <template #cell-StatusName="{ row }">
          <span class="cellStatus" :style="getStatusStyle(row.StatusName)">
            {{ row.StatusName }}
          </span>
        </template>
        <!-- <template #cell-StatusName="{ row }">
          <Badge :text="row.status" :tone="statusTone[row.status]" />
        </template> -->
        <template #cell-DoctorName="{ row }">
          {{ truncateText(row.DoctorName) }}
        </template>
        <template #cell-Order_date="{ row }">
          {{ formatDateShort(row.Order_date) }}
        </template>
        <template #cell-Actual_implant_date="{ row }">
          {{ formatDateShort(row.Actual_implant_date) }}
        </template>
        <template #cell-PwsOrderID="{ row }">
          {{ truncateText(row.PwsOrderID,8) }}
        </template>
        <template #cell-Issues="{ row }">
          <TriangleAlert :size="14" color="red" v-if="row.Issues && row.Issues.length>0"></TriangleAlert>
          {{row.Issues}}
        </template>


      </DataTable>
    </div>

    <div>
      <!-- todo: 
        1)take the pagIndex from the store (reset it when loading new data list )
        2)take the total results from the store (list size)
        3)take the page size from the store payload -->
      <DataPager 
        @movePage = "movePage"
        :currentPageIndex="pageIndex" 
        :totalResults="totalResults" 
        :pageSize="pageSize">
      </DataPager>
    </div>

    <UxTabsPopup
      :item-id="openOrderId"
      :title="'Order '+openOrderId"
      :tabs="tabs"
      @close="openOrderId = null" >
      <template #chart="{ itemId }">
        <OrderTooth :viewMode="viewMode" :itemId="openOrderId"></OrderTooth>
      </template>
      <template #files="{ itemId }">
        <OrderFiles :viewMode="viewMode" :itemId="openOrderId"></OrderFiles>
      </template>
      <template #history="{ itemId }">
        <OrderHistory :viewMode="viewMode" :itemId="openOrderId" @reloadListAndShowOrder="onReloadListAndShowOrder"></OrderHistory>
      </template>
      <template #mapping="{ itemId }">
        <OrderMapping :itemId="openOrderId"></OrderMapping>
      </template>
      <template #status="{ itemId }">
        <OrderStatus :itemId="openOrderId" @status_changed="store.loadOrders()"></OrderStatus>
      </template>
      <template #planners="{ itemId }">
        <OrderPlanners :itemId="openOrderId"></OrderPlanners>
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


.store-state {
  margin: 0;
  color: var(--text-secondary);
  font-size: 13px;
}
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

/* .cellStatus
{
  background-color: #0076C0;
  color:#fff;
  padding:6px 10px; 
  border-radius: 20px;
  font-size: 10px;
} */

.datatable-wrapper
{
  opacity: 1;
  transition: all ease 0.3s;
}
.datatable-wrapper.loading
{
  opacity: 0.2;
}

.mono.link
{
  text-decoration: underline !important;
}

@media (max-width: 1000px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .toolbar
  {
    display: block;
  }
  .filter-comps{
    grid-template-columns:1fr;    
  }  
  .toolbar__right
  {
    padding-top: 20px;
  }  
}
</style>
