<template>
    <!-- {{ getPayload() }} -->
    <!-- {{ selectedItemIds }} -->    
    <!-- getPayload().StatMetricId == {{ getPayload().StatMetricId }} -->
    <!-- store.statsRequestPayload =     {{ store.statsRequestPayload }} -->

  <div class="home-stats">
    <div class="hs-controls">
        <div class="hsc-left">
            <UxDropdown
                v-model="StatMetricId"
                variant = "dark"
                label="Stats type:"
                mode="text"
                placeholder = "Select type"
                :options="[
                    { label: 'Orders', value: 1 }, 
                    { label: 'Users', value: 2 }
                    ]"
                @change="onFiltersChange()"
                size="md">      
            </UxDropdown>   
            <UxDropdown
                v-model="StatSegmentId"
                variant = "dark"
                label="Segment type:"
                mode="text"
                placeholder = "Select type"
                :options="[
                    { label: 'MCENTER', value: 1 }, 
                    { label: 'Country', value: 2 }
                    ]"
                @change="onFiltersChange()"
                size="md">      
            </UxDropdown>
            <UxDropdown
                v-model="StatTimePeriod"
                variant = "dark"
                label="Period:"
                mode="text"
                placeholder = "Select period"
                :options="[
                    { label: 'Last 30 days', value: 1 }, 
                    { label: 'Last 90 days', value: 2 }, 
                    { label: 'Last Year', value: 3 }, 
                    { label: 'All time', value: 5 }, 
                    { label: '2026', value: 2026 }, 
                    { label: '2025', value: 2025 }, 
                    { label: '2024', value: 2024 }, 
                    { label: '2023', value: 2023 }
                    ]"
                @change="onFiltersChange()"
                size="md">      
            </UxDropdown>
        </div>
        <div class="hsc-right">
            <!-- RIGHT TOP SECTION -->
        </div>
    </div>

    
    <!-- v-if="store.loadedStatsData?.Segments?.StatRecords?.length>0" -->

    <div class="hs-sections">
        <div class="hs-list">
            
            <!-- <UxButton @click="reloadStats()">Click to load</UxButton> -->
            

            <!-- <div v-if="store.loadedApiStats">
                name:{{ store.loadedApiStats.Segments.StatRecords[0].SegmentName }}<br/>
                count:{{ store.loadedApiStats.Segments.StatRecords[0].RecordCount }}<br/>
                %{{ store.loadedApiStats.Segments.StatRecords[0].PCT }}
                <br/>
                <br/>
                <UxButton @click="reloadStats()">Click to load</UxButton>
                <br/>
                <br/>
                <br/>
            </div> -->

            <!-- Segments[0] = {{ store.loadedStatsData.Segments.StatRecords[0] }} -->
            <!-- Graphs[0] = {{ store.loadedStatsData.Graphs[0] }} -->
            <HomeStatsList></HomeStatsList>
        </div>
        <div class="hs-graph">
            <!-- Graphs = {{ store.loadedApiStats.AllGraph }} -->
            <!-- Graphs = {{ store.loadedApiStats.Top3Graphs }} -->
            <HomeStatsGraph></HomeStatsGraph>
        </div>
    </div>
  </div>
</template>



<script setup>
import { computed, onMounted ,ref ,watch } from 'vue'
import { storeToRefs }      from 'pinia'
import { useUsersStore }    from '@/stores/users'
import { useOptionsStore }  from '@/stores/options'
import UxDropdown           from '@/components/UxDropdown.vue'
import UxAutocomplete       from '@/components/UxAutocomplete.vue'
import HomeStatsList        from '@/views/home/HomeStatsList.vue'
import HomeStatsGraph       from '@/views/home/HomeStatsGraph.vue'
import { useStatsStore } from '@/stores/stats'
import UxButton from '../../components/UxButton.vue'
import { ALargeSmall } from 'lucide-vue-next'
const store = useStatsStore()

const props = defineProps(
  {
  selectable: { type: Boolean, default: false },
})

onMounted(async () => {
    await Promise.all([
        await store.loadTempStats(),
        await store.loadStatsDataFromApi(1)//load segments list 
        //await reloadStats()
    ])
})

const DEF_STATS_PARAMS = 
{
  UiSection: 1, 
  StatMetricId : 1,   //1 ORDERS //2 USERS
  StatSegmentId : 1,  //1 MCENTER //2 Country
  TimePeriod: 4,      //1=30days/2=90days/3=last 35/5=all time/4= specific year
  Year:2026
}


const StatMetricId = computed({
  get: () => getPayload().StatMetricId,
  set: (val) => { getPayload().StatMetricId = val },
})
const StatSegmentId = computed({
  get: () => getPayload().StatSegmentId,
  set: (val) => { getPayload().StatSegmentId = val },
})
const StatTimePeriod = computed({
  get: () => getPayload().TimePeriod,
  set: (val) => { getPayload().TimePeriod = val },
})




function getPayload() {
  if (!store.statsRequestPayload) {
    store.statsRequestPayload = { ...DEF_STATS_PARAMS }
  }
  return store.statsRequestPayload
}

async function reloadStats()
{
    await store.loadStatsDataFromApi(1);//load segments list 
}

function onFiltersChange()
{
    //todo
    //bind the ui controls to the params object
    reloadStats();
}

</script>

<style scoped>
.home-stats {   
    background-color: #202020;
    display: flex;
    width: 100%;
    gap: 16px;
    min-height: 24vw;
    border-radius: 20px;
    color: #ccc;
    flex-direction: column;
    padding: 50px 50px;
}
.hs-controls
{
    display: flex;
    flex-direction: row;
    gap: 30px;
}
.hs-controls .hsc-left{
    flex: 1;
    flex-direction: row;
    display: flex;
    gap: 12px;
}
.hsc-right{
    flex: 2.5;
}


.hs-sections
{
    display: flex;
    flex-direction: row;
    gap: 30px;
    padding-top: 10px;
}
.hs-list
{
    flex:1;
}
.hs-graph
{
    flex: 2.5;
    height: 20vw;
    padding-bottom: 20px;
}

@media (max-width:1000px) {
    .hs-controls
    {
        flex-direction: column;
    }
.hs-controls .hsc-left{
    flex-direction: column;
    /* display: none; */
}    
.hs-sections {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding-top: 0px;
}
.hs-graph
{
    display: none;
}    


}
</style>