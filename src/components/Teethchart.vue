<template>
  <div :class="['teeth-chart',locale === 'HE' ? 'rtl' : '',light ? 'teeth-chart--light' : '']" >

    <!-- method = {{ method }} -->

    <!-- ---light=== {{ light }} -->
    <!-- {{ tableData }} -->
    <!-- implantLocations = {{ implantLocations }}  -->

    <!-- <label v-if="!displayMode" class="mb-xl" for="chooseMethod">
      <form-field
        :class="['single', 'my-m', chartHoveredNoMethod ? 'border-red-5' : '']"
        :locale="locale"
        field-type="select"
        :select-options="[
          { value: 1, label: 'ADA' },
          { value: 2, label: 'FDI' }
        ]"
        :select-placeholder="localize('Choose method')"
        v-model.number="teethDataMethod"
        multi
        wide
        rounded
      ></form-field>
    </label> -->
    
    <!-- <div class="teeth-chart--form" :class="[teethDataMethod < 1 ? 'disabled' : '', locale]" -->
    <!-- @mouseenter="teethDataMethod < 1 ? (chartHoveredNoMethod = true) : null" -->
    <!-- @mouseleave="chartHoveredNoMethod = false" -->
    <div class="teeth-chart--form" :class="[method < 1 ? 'disabled' : '', locale]"
    >
      <div
        v-for="(group, i) in tableData"
        class="tooth-group py-s"
        :class="{ disabled: disabledToothGroup.indexOf(i) > -1 }"
        :key="i"
      >
      <!-- {{ implantLocations }} -->
      <!-- {{ group.toothGroup }} -->
      <!-- {{ getTratmentType(item.id) }} -->
        <tooth          
          v-for="item in group.toothGroup"
          :light = light
          :key="item.id"
          v-bind="item"
          :treatment="getTratmentType(item.id)"
          :method="method"
          :tooth-options="toothOptions"
          @tooth-updated="updateTeeth($event, item)"
          :display-mode="displayMode"
        ></tooth>
      </div>

      <!-- <div class="teeth-chart--legend">
        <div v-for="t in toothOptions" :key="t.value" class="tooth-legend">
          <div class="leg-mark">
            <span v-text="t.label"></span>
          </div>
          <div class="leg-desc" v-text="t.desc"></div>
        </div>
      </div> -->



    </div>
  </div>
</template>

<script setup>
/**
 * TeethChart.vue — Vue 3.5 (Composition API, <script setup>)
 *
 * Props use Vue 3.5 reactive props destructure. Defaults are declared ONCE,
 * in the destructure. (Declaring a default both in the destructure and in
 * defineProps makes the destructure one win silently.)
 *
 * New prop:
 *   light   Boolean — use on a bright background. Chart outlines, borders and
 *           legend text switch from white to grey. Implemented with the CSS
 *           variables --tc-line / --tc-line-soft / --tc-text, which child
 *           components (Tooth, Toothshape) can read too.
 */
import { ref, reactive, computed, watch, onMounted, nextTick, inject } from "vue";
import Tooth from '@/components/Tooth.vue'

import { useTeethStore } from '@/stores/teeth'
const teethStore = useTeethStore()


const {
  value,
  fieldType = "text",
  fullWidth = false,
  method,
  displayMode = false,
  selectedData = () => [],
  implantLocations = () => [],
  light = false
} = defineProps({
  value: { type: Array },
  fieldType: { type: String },
  fullWidth: { type: Boolean },
  method: { type: [String, Number] },
  displayMode: { type: Boolean },
  /*
    Initial data from saved draft
    and for display mode
  */
  selectedData: { type: Array },
  implantLocations: { type: Array },
  /* Bright background: grey outlines instead of white */
  light: { type: Boolean }
});

const emit = defineEmits(
    [
      "method-updated", 
      "tooth-update", 
      "validate-chart", 
      "input"]);

//const store = useStore();
const locale = 'EN';//computed(() => store.state.locale);
const localize = inject("localize", key => key);
const chartHoveredNoMethod = ref(false);
const teethData = reactive([]);
const tableData = ref([]);
const teethDataMethod = ref(-1);

const toothOptions = reactive([
  { value: 0, label: " ", desc: "None", inMlab: true },
  { value: 1, label: "X", desc: "Tooth Extraction Site", inMlab: true },
  { value: 2, label: "O", desc: "Implant Site", inMlab: false },
  { value: 3, label: "B", desc: "Both", inMlab: false }
]);

//GET THE TOOTH TABLE FROM THE STORE
const toothTableItems = teethStore.toothTableItems

function getTratmentType(toothID)
{
    //look for an item in implantLocations array
    if (implantLocations && implantLocations.length) {
        const impIndex = implantLocations.findIndex(item => item.ThoothID === toothID);
        
        if(impIndex>-1){
            // alert("found index="+impIndex);
            // alert("treatment="+implantLocations[impIndex].TreatTypeID);
            return implantLocations[impIndex].TreatTypeID;
        }
    }
    return -1;
}

function initTableData() {
  const _data = [];
  const table = toothTableItems.map(item => {
    const id = item.ToothID;
    const ADA = item.ToothNumberADA;
    const img = item.ToothImage;
    const FDI = item.ToothNumberFDI;
    const obj = { id, ADA, img, FDI };

    if (selectedData && selectedData.length) {
      // was lodash find(selectedData, { id }) — lodash was never imported
      const selectedItem = selectedData.find(s => s.id === id);
      if (selectedItem) {
        return { opt: selectedItem.opt, ...obj };
      }
    }
    return obj;
  });

  for (let i = 0; i < 4; i++) {
    const v = i * 8;
    _data.push({
      toothGroup: table.slice(v, v + 8)
    });
  }
  tableData.value = _data;
  return _data;
}

function updateTeeth(e, tooth) 
{
  const td = teethData;
  const i = td.findIndex(item => item.id === tooth.id);
  const obj = Object.assign(tooth, { opt: e });
  let updatedTooth = {};

  if (td.length && i > -1) {
    if (e === 0) {
      // REMOVE
      td.splice(i, 1);
      updatedTooth = { id: obj.id, opt: null };
    } else {
      td[i] = obj;
      updatedTooth = { id: obj.id, opt: obj.opt };
    }
  } else {
    updatedTooth = obj;
    td.push(obj);
  }

  emit("tooth-update", updatedTooth);
  emit("validate-chart", "teethChart", hasImplantSite.value);
}

const hasImplantSite = computed(() => {
  // was lodash filter(...).length — lodash was never imported
  return teethData.some(t => t.opt !== 1);
});

const disabledToothGroup = computed(() => {
  // Will disable either top or bottom jaw, according to teeth selected...
  const teeth = teethData;
  if (teeth.length) {
    const id = teeth[0].id;
    if (id < 17) {
      return [2, 3];
    } else {
      return [0, 1];
    }
  }
  return [];
});

watch(teethDataMethod, val => {
  emit("method-updated", val);
});

watch(
  () => selectedData,
  () => {
    initTableData();
  }
);

onMounted(() => {
  teethDataMethod.value = method;
  initTableData();

  // Translate options
  toothOptions[0].desc = "None";
  toothOptions[1].desc = "Tooth ex site";
  toothOptions[2].desc = "Implant site";
  toothOptions[3].desc = "Both";

  nextTick(() => {
    emit("validate-chart", "teethChart", hasImplantSite.value);
  });
});
</script>



<style lang="css" scoped>
/* Standard CSS Equivalent */
:root {
    --groupBorderColor:#ffffff;

  --blue-brand: #000; /* Define your brand colors */
  --blue-1: #ffffff;
  --blue-7: #00008b;
  --gray-4: #ccc;
  --mixed-blue: color-mix(in srgb, var(--blue-brand), var(--blue-1));
  --light-blue-1: color-mix(in srgb, var(--blue-1) 83%, white);
}

.teeth-chart
{
    width: 100%;
    /* outline / text colors (dark background = white lines) */
    --tc-line: #ffffff;
    --tc-line-soft: rgba(255, 255, 255, 0.5);
    --tc-text: #ffffff;
}
/* bright background: grey outlines */
.teeth-chart--light
{
    --tc-line: #9adefb;
    --tc-line-soft: #9adefb;
    --tc-text: #4b5563;
}

.teeth-chart--form {
  display: flex;
  flex-flow: row wrap;
  justify-content: center;
  align-items: center;
  width: 100%;
  position: relative;
}

.teeth-chart--form::after {
  content: 'Please Choose method';
  color: #fff;
  text-align: center;
  font-size: 20px;
  line-height: 45vh;
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: #fff;
  opacity: 0;
  z-index: -1;
  transition: opacity 0.8s cubic-bezier(0.215, 0.61, 0.355, 1), color 0.5s ease-out;
}

.teeth-chart--form.disabled::after {
  z-index: 999999999;
  opacity: 0.7;
  /* fallback: --blue-7 is not defined by the (non-applying) :root block above */
  color: var(--blue-7, #00008b);
}

.teeth-chart .tooth-group {
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-end;
  align-items: flex-end;
  flex: 0 0 50%;
  min-height: 140px;
  gap: 8px;
  padding: 10px;
}



.teeth-chart .tooth-group.disabled {
  pointer-events: none;
  opacity: 0.8;
  position: relative;
}

.teeth-chart .tooth-group.disabled::after {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(168, 221, 255, 0.3);
}

.teeth-chart .tooth-group .tooth {
  display: flex;
  flex-direction: column;
}

.teeth-chart .tooth-group .tooth > * {
  flex: none;
}

.teeth-chart .tooth-group:nth-child(1) {
  border-bottom: 1px solid var(--tc-line);
  border-right: 1px solid var(--tc-line);
}

.teeth-chart .tooth-group:nth-child(2) {
  border-bottom: 1px solid var(--tc-line);
}

.teeth-chart .tooth-group:nth-child(3) {
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-start;
  align-items: flex-start;
  border-right: 1px solid var(--tc-line);
}

.teeth-chart .tooth-group:nth-child(3) .tooth {
  flex-direction: column-reverse;
}

.teeth-chart .tooth-group:nth-child(4) {
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-start;
  align-items: flex-start;
}

.teeth-chart .tooth-group:nth-child(4) .tooth {
  flex-direction: column-reverse;
}

.teeth-chart--legend {
  width: 100%;
  display: flex;
  flex-flow: row wrap;
  justify-content: center;
  align-items: flex-start;
  padding-top: 15px;
  gap: 20px;
}

.teeth-chart--legend .tooth-legend {
  display: flex;
  flex-flow: row wrap;
  justify-content: center;
  align-items: center;
  gap: 2px;
}

.teeth-chart--legend .tooth-legend .leg-mark
{
    height: 20px;
    width: 20px;
    border: solid 1px var(--tc-line-soft) !important;
    color: var(--tc-text);
    display: flex;
    align-items: center;
    align-content: center;
    margin: 0px 5px;
}
.teeth-chart--legend .tooth-legend .leg-mark span
{
    display: block;
    margin: auto;
}
.teeth-chart--legend .tooth-legend .leg-desc
{
    color: var(--tc-text);
}
</style>