<script setup>

  import { computed, onMounted, ref } from 'vue'
  import { useUsersStore } from '@/stores/users'
  import { useAuthStore } from '@/stores/auth'
  import { formatCurrency, formatDate, formatDateShort } from '../stores/mockUtils'

  function truncateText(value, maxLength = 40) {
    if (value === null || value === undefined) return ''
    const text = String(value)
    return text.length > maxLength ? `${text.slice(0, maxLength)}...` : text
  }

  import UserInfo         from '@/views/users/UserInfo.vue'
  import UserClinicSurgeons         from '@/views/users/UserClinicSurgeons.vue'
  import UserSecurity         from '@/views/users/UserSecurity.vue'
   
  import DataTable        from '../components/DataTable.vue'
  import DataPager        from '../components/DataPager.vue'
  import UsersFilter     from '../views/UsersFilter.vue'
  import UxButton         from '../components/UxButton.vue'
  import UxTabsPopup        from '../components/UxTabsPopup.vue'
  import { ShieldUser,PackageSearch,Check, FileSpreadsheet, RefreshCcw, CircleDot,TriangleAlert, User,Users } from 'lucide-vue-next'


const store = useUsersStore()
const auth = useAuthStore()

onMounted(async () => {
  await Promise.all(
  [
    store.loadUsers(),
    store.loadFiltersOptions(),
    //store.loadDoctorsList(),
    //store.loadOrders(),
  ])
})

const columns = [
  { key: 'userID', label: 'ID.' ,maxWidth: '30px' },
  { key: 'name', label: 'Doctor/Clinic name' ,maxWidth: '180px' },
  { key: 'xCountryName', label: 'Country' ,maxWidth: '120px' },  
  { key: 'xMcenterName', label: 'MCenter' ,maxWidth: '150px' },
  { key: 'xDistributerName', label: 'Distributer' ,maxWidth: '150px' },
  { key: 'IsProUser', label: 'Pro user' ,maxWidth: '50px' },
  { key: 'PwsID', label: 'GDP ID' ,maxWidth: '150px' },
  { key: 'MovexID', label: 'M3 ID' ,maxWidth: '100px' }
]

const pageIndex = computed({
  get: () => store.usersRequestPayload.page_index,
  set: (val) => { store.usersRequestPayload.page_index = val },
})
const pageSize = computed({
  get: () => store.usersRequestPayload.page_size
})
const totalResults = computed({
  get:()=> store.queryCount ?  store.queryCount : 0
})

function movePage(delta)
{
  const totalPages = Math.max(1, Math.ceil(totalResults.value / pageSize.value))
  const next = pageIndex.value + delta;
  pageIndex.value = Math.min(Math.max(next, 0), totalPages-1)
  store.loadUsers();
}

//open popup
const openUserId = ref(null)
function dataClickedRow(row)
{
  openUserId.value = row.userID
}
const tabs = [
  { id: 'info', label: 'User Information' },
  { id: 'surgeons', label: 'Clinic Surgeons' },
  { id: 'security', label: 'Security' }
]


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
    
    <div class="toolbar">
      <div class="toolbar__left">
        <!-- left-aligned components -->
         <UsersFilter></UsersFilter>
      </div>

      <div class="toolbar__right">
        <!-- right-aligned buttons, sized to their content -->
          <UxButton @click="store.loadUsers()" theme="navy">
            <template #icon><RefreshCcw :size="16"  /></template>
            Reload
          </UxButton>          
          <UxButton theme="blue" @click="store.loadUsers(true)">
            <template #icon><FileSpreadsheet :size="16"  /></template>
            Export
          </UxButton>          
          <!-- <UxButton theme="blue">
            <template #icon><CircleDot :size="16" /></template>
            Change Status
          </UxButton>    -->
      </div>
    </div>
    
    <div class="datatable-wrapper" :class="{ loading: store.loading }">
      <!-- {{ store.items[0] }} -->
      <!-- store.items = {{ store.items.length }} -->
      <!-- filtersOptions = {{ store.filtersOptions }} -->
      <!-- total_reults = {{ store.filtersOptions.total_reults }} -->
      <!-- queryCount == {{store.items.length}} - {{ store.queryCount }} -->


      <DataTable
        :columns="columns"
        :rows="store.items"
        :selectable="false"
        :selected-ids="selectedOrderIds"
        row-key="WO_ID"
        @click-row="dataClickedRow"
        @toggle-select="toggleOrderSelection">

        <template #cell-id="{ row }">
          <span class="mono">#{{ row.id }}</span>
        </template>
        

        <template #cell-name="{ row }">
          <Users :size="14" color="var(--uxBlueBg)" v-if="row.IsClinic"></Users>
          <User :size="14" color="var(--uxBlueBg)" v-else></User>
          <b style="padding-left: 7px;">
          {{row.FirstName}}{{row.ClinicName}} 
          {{row.LastName}}{{row.ClinicBranch}}
          </b>
        </template>
        <template #cell-IsProUser="{ row }">
          <span v-if="row.IsProUser" class="check-cell" title="Pro User">
            <ShieldUser color="var(--uxBlueBg)" :size="16"  />
          </span>
          <span v-else></span>
        </template>

      </DataTable>              
    </div>

    <div>

    <DataPager 
      @movePage = "movePage"
      :currentPageIndex="pageIndex" 
      :totalResults="store.queryCount" 
      :pageSize="pageSize">
    </DataPager>
    </div>

    <UxTabsPopup
      :item-id="openUserId"
      :title="'User '+openUserId"
      :tabs="tabs"
      @close="openUserId = null" >
        <template #info="{ itemId }">
          <UserInfo :itemId="openUserId"></UserInfo>
        </template>
        <template #surgeons="{ itemId }">
          <UserClinicSurgeons :itemId="openUserId"></UserClinicSurgeons>
        </template>
        <template #security="{ itemId }">
          <div v-if="auth.isUserMasterAdmin">
            <UserSecurity :itemId="openUserId"></UserSecurity>
          </div>
          <div v-else>
          </div>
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

@media (max-width: 1000px) {
  .toolbar{
    display: block;
  }
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .toolbar__right
  {
    padding-top: 20px;
  }
}
</style>
