<script setup>

import { ref, computed, onMounted, onUnmounted,watch } from 'vue'
import { storeToRefs }      from 'pinia'
import { useUsersStore }    from '@/stores/users'
import { useOptionsStore }  from '@/stores/options'
import { useStatsStore } from '@/stores/stats'
import { getYPosition,buildLinePath, buildAreaPath } from '@/utils/chartScale'

const containerRef = ref(null)
const containerWidth = ref(1)
const containerHeight = ref(1)
let resizeObserver

// Gray gridlines at 20%, 40%, 60%, 80% of chart height
// (0% and 100% are already covered by the white axis lines)
const gridLinePercents = computed(() => [20, 40, 60, 80])
const store = useStatsStore()

onMounted(async () => 
{
    // Get the real size immediately, so aspectRatio is correct on first paint
    const rect = containerRef.value.getBoundingClientRect()
    containerWidth.value = rect.width || 1
    containerHeight.value = rect.height || 1

    resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0]
        containerWidth.value = entry.contentRect.width
        containerHeight.value = entry.contentRect.height
    })
    resizeObserver.observe(containerRef.value)

    await Promise.all([
    //store.loadTempStats()
    ])
})

onUnmounted(() => {
  resizeObserver?.disconnect()
})

// Since the viewBox is a 100x100 square, this ratio tells us how much more
// the x-axis is being stretched relative to the y-axis.
const aspectRatio = computed(() => containerWidth.value / containerHeight.value)
//const dataPoints = computed(() => store.loadedStatsData?.Graphs?.[0]?.StatRecords)
const dataPoints = computed(() => store.loadedStatsData?.Graphs?.[0]?.StatRecords ?? [])



// points = [{ x, y }, ...] you already compute from store.graphDatesLinePoints + getYPosition
const dataPoints2 = [{x:0,y:50},{x:20,y:10},{x:40,y:80},{x:60,y:10},{x:80,y:30},{x:100,y:45}]

//const linePath = computed(() => buildLinePath(dataPoints2))
const linePath = computed(() => buildLinePath(store.graphDatesLinePoints))
const areaPath = computed(() => buildAreaPath(store.graphDatesLinePoints, 100))

const getAllGraphData = computed(() => {        
    //store.loadedApiStats.Segments.StatRecords
    //Graphs = {{ store.loadedApiStats.AllGraph }}
    return store?.loadedApiStats?.AllGraph
})

const getGraphDatesLinePoints = computed(() => {        
    return store?.graphDatesLinePoints ?? []
})

</script>



<template>

    <div style="font-size:11px;position: relative;" v-if="dataPoints?.length>0">

        <!-- <div style="position: absolute;top: -300px;left: 200px;background: #202020;border: solid 5px #ccc;padding: 20px;width: 600px;z-index: 10000;max-height: 300px;overflow: hidden;border-radius: 10px;min-height: 200px;"> -->
            <!-- {{ store.loadedApiStats.AllGraph.StatRecords[0] }} -->
            <!-- store.graphDatesLinePoints= {{ getGraphDatesLinePoints }} -->
             <!-- {{ store.loadedApiStats.AllGraph }} -->
        <!-- </div> -->


        <!-- store.loadedStatsData.Graphs[0] = {{ store.loadedStatsData.Graphs[0].StatRecords[0] }} -->
        <!-- ++++ getAllGraphData= {{ getAllGraphData.StatRecords[1] }} -->

        <!-- dataPoints = {{ dataPoints }}
        <br/>
        graphLinesMaxVal = {{ store.graphLinesMaxVal }}
        <br/><br/>
        store.graphDatesLinePoints= {{ store.graphDatesLinePoints }}
        <br/><br/> -->


        <!-- <br/>
        <br/>
        <br/>
        aspectRatio = {{ aspectRatio }}<br/>
        {{ containerWidth }}<br/>
        {{ containerHeight }}<br/>
        <br/>
        store.graphLinesMaxVal = {{ store.graphLinesMaxVal }}
        <br/><br/>
        store.graphLinesValues = {{ store.graphLinesValues }}
        <br/><br/>
        store.graphDatesLinePoints = {{ store.graphDatesLinePoints }}
        <br/><br/>
        Example of y location for a segment (count:250): {{ getYPosition(400,store.graphLinesMaxVal) }} -->
    </div>

    <div ref="containerRef" class="stats-graph-container">
    <svg
      class="stats-graph-svg"
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
    >
        <defs>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#0066ff" stop-opacity="0.4" />
                <stop offset="50%" stop-color="#0066ff" stop-opacity="0" />
            </linearGradient>
        </defs>

        <!-- gradient fill under the line -->
        <path :d="areaPath" fill="url(#areaGradient)" stroke="none" />
        <!-- the line itself, on top -->
        <path
        :d="linePath"
        fill="none"
        stroke="#0066ff"
        stroke-width="1"
        vector-effect="non-scaling-stroke"
        />


      <!-- Gray horizontal gridlines every 20% of height -->
      <line
        v-for="pct in gridLinePercents"
        :key="pct"
        :x1="0"
        :y1="pct"
        :x2="100"
        :y2="pct"
        class="grid-line"
      />

      <!-- Left vertical axis -->
      <!-- <line
        :x1="0"
        :y1="0"
        :x2="0"
        :y2="100"
        class="axis-line"
      /> -->

      <!-- Bottom horizontal axis -->
      <line
        :x1="0"
        :y1="100"
        :x2="100"
        :y2="100"
        class="axis-line"
      />

      <!-- Vertical lines -->
      <polyline v-for="xItem in getGraphDatesLinePoints" 
            stroke-dasharray="0.5,0.5" 
            :points="xItem.x+',0 '+xItem.x+',100'" 
            class="gridLine out">
        </polyline>

        <!-- <ellipse 
            v-for="(point,index) in getGraphDatesLinePoints"
            :cx="point.x"
            :cy="point.y"
            :rx="0.2"
            :ry="0.2 * aspectRatio"
            stroke="#fff"
            stroke-width="0"
            fill="var(--blueMain)"
            class="chart_dot"
        />       -->
    </svg>
  </div>


    <div class="stats-graph-labels">
        <!-- X-Axis lables -->
        <div class="xAxisLabel" v-for="xItem in getGraphDatesLinePoints" 
            :style="'--posX: '+xItem.x+'%;'">
            {{xItem.label}}
        </div>        
    </div>




</template>


<style scoped>
    .stats-graph-container {
        width: 100%;
        height: 100%;
        position: relative;
    }

    .stats-graph-svg {
        width: 100%;
        height: 100%;
        display: block;
    }
    .axis-line {
        stroke: #ffffff;
        stroke-width: 0.5;
        vector-effect: non-scaling-stroke;
    }
    .grid-line {
        stroke: #808080;
        stroke-width: 0.3;
        vector-effect: non-scaling-stroke;
    }


    .stats-graph-labels {
        position: relative;
    }        
    .xAxisLabel{
        float: left;
        display: inline;
        position: absolute;
        left: var(--posX);
        font-size: 10px;
        /* transform: translateX(-100%); */
        opacity: .4;
        width: 100px;
        text-align: left;
        /* border: solid 1px red; */
    }  
    .xAxisLabel:last-child
    {
        display: none;
    }
    .gridLine
    {
        fill: none;
        stroke: #fff;
        stroke-width: 0.05;
        opacity: 0.5;        
    }
    .chart_dot{
        opacity: 1;
        r: 1;
        transition: all .4s ease;
    }    
</style>