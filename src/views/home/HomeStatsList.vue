<template>
    <div class="stats-list">

        <!-- {{ optionsStore.storeMcenters }} -->
        <!-- name == {{ getMcenterName(8) }}
        {{ optionsStore.storeMcenters }}
        <br/> -->
        
        <!-- {{ store.loadedSegementsData.StatRecords}} -->
        <!-- {{ store.loadedSegementsData.StatRecords[0] }} -->
        <!-- {{ optionsStore.storeCountries[0] }} -->

        <!-- store.loadingSegments = {{ store.loadingSegments }}
        getSegmentsList ===>  {{ getSegmentsList }} -->



        <div v-for="item in getSegmentsList" :key="item.SegmentValue" class="st-list-item">
            <div>
                <span>
                    {{ item.SegmentName }}
                </span> %{{ item.PCT }}
            </div>
            <div>
                <div class="bar-pct" :style="`max-width: ${item.PCT}%`"></div>
            </div>            
        </div>


        <!-- TEST DATA:
        <div v-for="item in store.loadedStatsData.Segments.StatRecords" :key="item.SegmentValue" class="st-list-item">
            <div>
                <span>
                    {{ getSegmentName(item.SegmentValue) }} 
                </span> %{{ item.PCT }}
            </div>
            <div>
                <div class="bar-pct" :style="`max-width: ${item.PCT}%`"></div>
            </div>            
        </div> -->

        
    </div>
</template>

<script setup>
import { computed, onMounted ,ref ,watch } from 'vue'
import { storeToRefs }      from 'pinia'
import { useUsersStore }    from '@/stores/users'

import { useOptionsStore } from '@/stores/options'
const optionsStore = useOptionsStore()

const props = defineProps(
  {
  selectable: { type: Boolean, default: false },
  items:{type:Array,default:[
    {name:"Desntsply Hasselt",pct:62,count:1629},
    {name:"MCENTER USA",pct:30,count:800},
    {name:"MCENTER Brazil",pct:20,count:524},
    {name:"MCENTER MIS HQ",pct:15,count:450},
    {name:"Mcenter Israel Dvdent",pct:12,count:360},
    {name:"MCENTER Belgium",pct:10,count:140},
    {name:"MCENTER Poland DSP STUDIO",pct:6,count:68}
  ]}
})

    import { useStatsStore } from '@/stores/stats'
    const store = useStatsStore()

    // onMounted(async () => {
    //   await Promise.all([
    //     optionsStore.loadOptions(),
    //     store.loadTempStats()
    //   ])
    // })

    const getSegmentsList = computed(() => {        
        //store.loadedApiStats.Segments.StatRecords
        return store?.loadedApiStats?.Segments?.StatRecords
    })


    const getSegmentName = computed(() => {        
        //return (id) => ''
        return (id) =>  optionsStore?.storeCountries?.find(x => x.CountryID === id)?.Nicename
    })

</script>

<style scoped>
.stats-list {   
    display: flex;
    gap: 18px;
    flex-direction: column;
    font-size: 11px;
}
.st-list-item
{
    display: flex;
    width: 100%;
    flex-direction: column;
    gap: 5px;
}
.st-list-item > div:nth-child(1)
{
    color: #ccc;
    align-content: center;
}
.st-list-item > div:nth-child(2)
{
    flex: auto;
    align-items: center;
    align-content: center;
    background-color: #2b2b2b;
    height: 5px;
    border-radius: 3px;

    /* border: solid 1px #ccc; */
}
.st-list-item > div:nth-child(3)
{
    width: 50px;
}
.bar-pct
{
    background-color: var(--blueMain);
    height: 5px;
    border-radius: 3px;
    transition: all ease-in-out 0.7s;

}

</style>