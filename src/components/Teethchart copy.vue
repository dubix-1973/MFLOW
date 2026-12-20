<template>
    <!-- {{ tableData }} -->
    <!-- implantLocations======= {{ implantLocations[0].ThoothID}} -->
    

  <div :class="['teeth-chart', locale === 'HE' ? 'rtl' : '']">
    <label v-if="!displayMode" class="mb-xl" for="chooseMethod">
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
    </label>
    <div
      class="teeth-chart--form"
      @mouseenter="teethDataMethod < 1 ? (chartHoveredNoMethod = true) : null"
      @mouseleave="chartHoveredNoMethod = false"
      :class="[teethDataMethod < 1 ? 'disabled' : '', locale]"
    >
      <div
        v-for="(group, i) in tableData"
        class="tooth-group py-s"
        :class="{ disabled: disabledToothGroup.indexOf(i) > -1 }"
        :key="i"
      >
        <tooth
          v-for="item in group.toothGroup"
          :key="item.id"
          v-bind="item"
          :treatment = "getTratmentType(item.id)"
          :method="teethDataMethod"
          :tooth-options="toothOptions"
          @tooth-updated="updateTeeth($event, item)"
          :display-mode="displayMode"
        ></tooth>
      </div>

      <div class="teeth-chart--legend">
        <div v-for="t in toothOptions" :key="t.value" class="tooth-legend">
          <div class="leg-mark" >
            <span v-text="t.label"></span>
          </div>
          <div class="leg-desc" v-text="t.desc"></div>
        </div>
      </div>
      
    </div>
  </div>
</template>

<script setup>
/**
 * TeethChart.vue — Vue 3.5 (Composition API, <script setup>)
 *
 * Notes on the conversion from the Vue 2 Options API version:
 * - Uses Vue 3.5's stable "reactive props destructure" so props like
 *   `displayMode`, `method`, `selectedData` can be used bare in the template,
 *   just like the original Options API version.
 * - `mapState(["locale"])` (Vuex) is replaced with `useStore()` + a computed.
 *   If your project uses Pinia instead of Vuex, swap this for your store's
 *   composable (e.g. `const { locale } = useSomeStore()`).
 * - `localize` was previously available as `this.localize()` (likely from a
 *   Vue 2 mixin/plugin). Here it's pulled via `inject('localize')` — provide
 *   it from a parent/app-level `app.provide('localize', fn)`, or replace this
 *   line with however your i18n solution is wired up in Vue 3.
 * - Lodash's global `_.find` / `_.filter` are replaced with explicit imports
 *   from `lodash-es` (swap for `lodash` if you don't use ESM builds).
 * - `$set` is gone in Vue 3 (not needed — plain reactive assignment works).
 */
import { ref, reactive, computed, watch, onMounted, nextTick, inject } from "vue";
import Tooth from '@/components/Tooth.vue'

const {
        value,
        fieldType = "text",
        fullWidth = false,
        method,
        displayMode = true,
        selectedData = () => [],
        implantLocations = () => []
    } = 
    defineProps({
        value: { type: Array },
        fieldType: { type: String, default: "text" },
        fullWidth: { type: Boolean, default: false },
        method: { type: [String, Number] },
        displayMode: { type: Boolean, default: false },
        /*
            Initial data from saved draft
            and for display mode
        */
        selectedData: {
            type: Array,
            default() {
            return [];
            }
        },
        implantLocations:{
            type: Array,
            default() {
            return [];
            }

        }
});

const emit = defineEmits(["method-updated", "tooth-update", "validate-chart", "input"]);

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

const toothTableItems = [
  { ToothID: 1, ToothNumberADA: 1, ToothImage: [1], ToothNumberFDI: 18 },
  { ToothID: 2, ToothNumberADA: 2, ToothImage: [1], ToothNumberFDI: 17 },
  { ToothID: 3, ToothNumberADA: 3, ToothImage: [1], ToothNumberFDI: 16 },
  { ToothID: 4, ToothNumberADA: 4, ToothImage: [2], ToothNumberFDI: 15 },
  { ToothID: 5, ToothNumberADA: 5, ToothImage: [2], ToothNumberFDI: 14 },
  { ToothID: 6, ToothNumberADA: 6, ToothImage: [3], ToothNumberFDI: 13 },
  { ToothID: 7, ToothNumberADA: 7, ToothImage: [4], ToothNumberFDI: 12 },
  { ToothID: 8, ToothNumberADA: 8, ToothImage: [4], ToothNumberFDI: 11 },
  { ToothID: 9, ToothNumberADA: 9, ToothImage: [4], ToothNumberFDI: 21 },
  { ToothID: 10, ToothNumberADA: 10, ToothImage: [4], ToothNumberFDI: 22 },
  { ToothID: 11, ToothNumberADA: 11, ToothImage: [3], ToothNumberFDI: 23 },
  { ToothID: 12, ToothNumberADA: 12, ToothImage: [4], ToothNumberFDI: 24 },
  { ToothID: 13, ToothNumberADA: 13, ToothImage: [4], ToothNumberFDI: 25 },
  { ToothID: 14, ToothNumberADA: 14, ToothImage: [1], ToothNumberFDI: 26 },
  { ToothID: 15, ToothNumberADA: 15, ToothImage: [1], ToothNumberFDI: 27 },
  { ToothID: 16, ToothNumberADA: 16, ToothImage: [1], ToothNumberFDI: 28 },

  { ToothID: 32, ToothNumberADA: 32, ToothImage: [5], ToothNumberFDI: 48 },
  { ToothID: 31, ToothNumberADA: 31, ToothImage: [5], ToothNumberFDI: 47 },
  { ToothID: 30, ToothNumberADA: 30, ToothImage: [5], ToothNumberFDI: 46 },
  { ToothID: 29, ToothNumberADA: 29, ToothImage: [2, "y"], ToothNumberFDI: 45 },
  { ToothID: 28, ToothNumberADA: 28, ToothImage: [2, "y"], ToothNumberFDI: 44 },
  { ToothID: 27, ToothNumberADA: 27, ToothImage: [3, "y"], ToothNumberFDI: 43 },
  { ToothID: 26, ToothNumberADA: 26, ToothImage: [4, "y"], ToothNumberFDI: 42 },
  { ToothID: 25, ToothNumberADA: 25, ToothImage: [4, "y"], ToothNumberFDI: 41 },
  { ToothID: 24, ToothNumberADA: 24, ToothImage: [4, "y"], ToothNumberFDI: 31 },
  { ToothID: 23, ToothNumberADA: 23, ToothImage: [4, "y"], ToothNumberFDI: 32 },
  { ToothID: 22, ToothNumberADA: 22, ToothImage: [3, "y"], ToothNumberFDI: 33 },
  { ToothID: 21, ToothNumberADA: 21, ToothImage: [2, "y"], ToothNumberFDI: 34 },
  { ToothID: 20, ToothNumberADA: 20, ToothImage: [2, "y"], ToothNumberFDI: 35 },
  { ToothID: 19, ToothNumberADA: 19, ToothImage: [5, "x"], ToothNumberFDI: 36 },

  { ToothID: 18, ToothNumberADA: 18, ToothImage: [5, "x"], ToothNumberFDI: 37 },
  { ToothID: 17, ToothNumberADA: 17, ToothImage: [5, "x"], ToothNumberFDI: 38 }
];

function getTratmentType(toothID)
{
    //look for an item in implantLocations array
    if (implantLocations && implantLocations.length) {
        const impIndex = implantLocations.findIndex(item => item.ThoothID === toothID);
        if(impIndex>-1){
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
      const selectedItem = find(selectedData, { id });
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

function updateTeeth(e, tooth) {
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
  const teeth = teethData;
  if (teeth.length) {
    return !!filter(teeth, t => t.opt !== 1).length;
  }
  return false;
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
}

/* .teeth-chart .tooth-group:nth-child(1) {
    width: 100%;
    border-left: 0px;
    border-right: 1px solid #fff;
}

.teeth-chart .tooth-group:nth-child(3) {
  border-right: 0px;
  border-left: 1px solid #fff;
}
 */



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
  color: var(--blue-7);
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
  border-bottom: 1px solid #fff;
  border-right: 1px solid #fff;
}

.teeth-chart .tooth-group:nth-child(2) {
  border-bottom: 1px solid #fff;
}

.teeth-chart .tooth-group:nth-child(3) {
  display: flex;
  flex-flow: row wrap;
  justify-content: flex-start;
  align-items: flex-start;
  border-right: 1px solid #fff;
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


/* .teeth-chart--legend .tooth-legend span:first-child {
  display: inline-block;
  border: 1px solid var(--gray-4);
  background: var(--light-blue-1);
  width: 16px;
  height: 16px;
  line-height: 13px;
  text-align: center;
  font-size: 14px;
  pointer-events: none;
} */


.teeth-chart--legend .tooth-legend .leg-mark
{
    height: 20px;
    width: 20px;
    border: solid 1px rgba(255,255,255,0.5) !important;
    color:#fff;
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
    /* border: solid 1px rgba(255,255,255,0.5) !important; */
    color:#fff;

}
</style>


<!-- 

<style lang="stylus" scoped>
.teeth-chart
  &.rtl
    .tooth-group
      &:nth-child(1)
        border-right 0px
        border-left 1px solid mix(blue_brand, blue_1)
      &:nth-child(3)
        border-right 0px
        border-left 1px solid mix(blue_brand, blue_1)

  &--form
    _flex(row, wrap, center, center)
    width 100%
    &:after
      content 'Please Choose method'
      color #fff
      text-align center
      font-size 20px
      line-height 45vh
      position absolute
      top 0
      left 0
      right 0
      bottom 0
      background #fff
      opacity 0
      z-index -1
      transition opacity 0.8s ease-out-cubic, color 0.5s ease-out
    position relative
    &.disabled
      &:after
        z-index 999999999
        opacity 0.7
        color blue_7

  .tooth-group
    _flex(row, wrap, flex-end, flex-end, true)
    flex 0 0 50%
    min-height 140px
    &.disabled
      pointer-events none
      opacity 0.8
      position relative
      &:after
        content ''
        position absolute
        top 0
        left 0
        width 100%
        height 100%
        background rgba(168,221,255,0.3)
        //background rgba(gray_4, 0.6)
    .tooth
      display flex
      flex-direction column
      & > *
        flex none
    &:nth-child(1)
      border-bottom 1px solid mix(blue_brand, blue_1)
      border-right 1px solid mix(blue_brand, blue_1)
    &:nth-child(2)
      border-bottom 1px solid mix(blue_brand, blue_1)
    &:nth-child(3)
      _flex(row, wrap, flex-start, flex-end, true)
      border-right 1px solid mix(blue_brand, blue_1)

      .tooth
        flex-direction column-reverse
    &:nth-child(4)
      _flex(row, wrap, flex-start, flex-end, true)
      .tooth
        flex-direction column-reverse
  &--legend
    width 100%
    _flex(row, wrap, center, flex-start)
    .tooth-legend
      _flex(row, wrap, center, flex-start)
      span:first-child
        display inline-block
        border 1px solid gray_4
        background lighten(blue_1, 17)
        width 16px
        height 16px
        line-height 13px
        text-align center
        font-size 14px
        pointer-events none
</style> -->