<template>
  <label
    :for="`tooth-${id}`"
    :class="[
      'tooth',
      active ? 'tooth--active' : '',
      toothOption ? 'tooth--used' : '',
      displayMode ? 'display' : '',
      light ? 'light' : 'dark'
    ]"
  >
      <!-- {{ active }} -->
      <!-- {{ treatment }} -->
      <!-- {{ light }} -->
      <!-- {{ toothOption }} -->
    <div :class="['tooth--img', id < 17 ? 'pb-m' : 'pt-m']">
      <Toothshape 
        :light = "light"
        :variant="img[0]" 
        :variant-options="img[1]" 
        :active="treatment>-1"
        >
      </Toothshape>
    </div>
    <div :class="['tooth--options',light ? 'light' : 'dark']">
      <span>{{method === 1 ? ADA : FDI}}</span>
        <!-- <span>{{id}}</span> -->
        <!-- t={{ treatment }} -->
    </div>
    <!-- <div class="tooth--num" v-text="method === 1 ? ADA : FDI"></div> -->

    
    <div class="optbox">
      <span v-if="treatment>0 && displayMode">
          {{ toothOptions[treatment].label }} 
      </span>      
      <select
        class="tooth--options--select"
        @focus="toothFocus"
        @change="toothOptChange"
        @blur="active = false"
        :class="[toothOption !== 0 ? 'filled' : '']"
        :id="`tooth-${id}`"
        v-model="toothOption"
        :disabled="displayMode">
        <option
          v-for="opt in toothOptions"
          :key="opt.value"
          :value="opt.value"
          v-text="opt.label"
        ></option>
      </select>        

    </div>

    <!-- {{ toothOptions[3].label }} //1,2,3 options -->
    <!-- {{ treatment }} -->

    <!-- <div class="tooth--options">        
      <select
        class="tooth--options--select"
        @focus="toothFocus"
        @blur="active = false"
        :class="[toothOption !== 0 ? 'filled' : '']"
        :id="`tooth-${id}`"
        v-model="toothOption"
        :disabled="displayMode"
      >
        <option
          v-for="opt in toothOptions"
          :key="opt.value"
          :value="opt.value"
          v-text="opt.label"
        ></option>
      </select>
    </div>  -->

    
  </label>
</template>

<script setup>
/**
 * Tooth.vue — Vue 3.5 (Composition API, <script setup>)
 *
 * Notes on the conversion:
 * - Uses Vue 3.5's stable reactive props destructure, so `id`, `img`,
 *   `ADA`, `FDI`, `toothOptions`, `displayMode`, and `method` can be used
 *   bare in the template exactly as before.
 * - The child component import is `ToothImage.vue`, matching the
 *   `<Toothshape>` tag used in the template. This is the same shape
 *   component converted previously — if you saved it as `ToothShape.vue`,
 *   either rename that file to `ToothImage.vue` or update the import path
 *   below to match.
 * - `updateVal()` from the original was dead code — it referenced
 *   `this.$refs.field`, but no element in this template has `ref="field"`.
 *   I dropped it; let me know if it's wired up elsewhere and I'll restore
 *   it properly.
 * - The prop named `opt` (the incoming selected option) is watched with a
 *   getter (`() => opt`) since it's a destructured prop under 3.5's
 *   reactive-destructure transform, not a ref.
 * - `used` (an unused leftover in the original `data()`) was dropped since
 *   nothing in the template or logic ever read or wrote it.
 */
import { ref, watch, onMounted } from "vue";
import Toothshape from "./Toothshape.vue";

const {
  id,
  treatment = -1,
  opt = "",
  ADA,
  FDI,
  img,
  toothOptions,
  displayMode = false,
  method = 1,
  light = false
} = defineProps({
  value: {
    type: [String, Number, Object]
  },
  id: {
    type: [String, Number],
    required: true
  },
  treatment:{
    type: [String, Number],
    required: false
  },
  /*
    Selected option for tooth
  */
  opt: {
    type: [String, Number],
    default: ""
  },
  ADA: {
    type: [String, Number]
  },
  FDI: [String, Number],
  img: {
    type: [Object, Array]
  },
  toothOptions: {
    type: Array,
    required: true
  },
  displayMode: {
    type: Boolean,
    default: false
  },
  method: {
    type: [String, Number],
    default: 1
  },
  light:{
    type:Boolean,
    default:false
  }
});

const emit = defineEmits(["tooth-updated"]);

const active = ref(false);
const toothOption = ref(0);

onMounted(() => {
  toothOption.value = treatment;
  //toothOption.value = 1;//opt;
  // if (opt) {
  //   toothOption.value = opt;
  // }
});
// watch(
//   () => opt,
//   val => {
//     if (val) {
//       toothOption.value = val;
//     }
//   }
// );

// watch(toothOption, val => {
//   emit("tooth-updated", val);
// });


function toothOptChange()
{
  emit("tooth-updated", toothOption.value);
}


function toothFocus() {
  active.value = true;
}
</script>

<style scoped>
.tooth {
  flex: 1;
  cursor: pointer;
  height: 100%;
  --to-text:#ffffff;
}
.tooth.light
{
  --to-text:var(--uxAccentText);
}

.tooth .tooth--img svg {
  will-change: transform;
  transition: transform 0.2s ease-out;
}
.tooth .tooth--img svg .a {
  transition: fill 0.2s ease-out;
}

.tooth.display {
  pointer-events: none;
}

/* &--active / &:hover selector group, both excluding --used and .display */
.tooth--active:not(.tooth--used):not(.display) .tooth--img svg,
.tooth:hover:not(.tooth--used):not(.display) .tooth--img svg {
  transform: translateY(-5%);
}
.tooth--active:not(.tooth--used):not(.display) .tooth--img svg.y-flip,
.tooth:hover:not(.tooth--used):not(.display) .tooth--img svg.y-flip {
  transform: scale(1, -1) translateY(-5%);
}
.tooth--active:not(.tooth--used):not(.display) .tooth--img svg.x-flip,
.tooth:hover:not(.tooth--used):not(.display) .tooth--img svg.x-flip {
  transform: scale(-1, 1) translateY(5%);
}
.tooth--active:not(.tooth--used):not(.display) .tooth--img svg.x-flip.y-flip,
.tooth:hover:not(.tooth--used):not(.display) .tooth--img svg.x-flip.y-flip {
  transform: scale(-1, -1) translateY(-5%);
}
.tooth--active:not(.tooth--used):not(.display) .tooth--img svg .a,
.tooth--active:not(.tooth--used):not(.display) .tooth--img svg.tooth-5 .b,
.tooth:hover:not(.tooth--used):not(.display) .tooth--img svg .a,
.tooth:hover:not(.tooth--used):not(.display) .tooth--img svg.tooth-5 .b {
  fill: #a8ddff !important;
}

.tooth--used .tooth--img svg .a,
.tooth--used .tooth--img svg.tooth-5 .b {
  fill: color-mix(in srgb, var(--blue-brand) 50%, var(--blue-1) 50%) !important;
}

.tooth--img img,
.tooth--img svg {
  max-width: 28px;
  margin: 0 auto;
  display: block;
}
@media (max-width: 1200px) {
  .tooth--img img,
  .tooth--img svg {
    max-width: 20px;
  }
}

.tooth--num {
  text-align: center;
  background: rgba(var(--blue-brand-rgb), 0.2);
  color: var(--blue-brand);
  line-height: 30px;
  font-weight: 700;
  font-size: 14px;  
}

.tooth--options {
  position: relative;
  margin: 10px 0;
  text-align: center;
}
.tooth--options
{
  color: var(--to-text);
}

.optbox
{
  width:100%;
  height: 1.4vw;
  border: solid 1px var(--to-text);
  border-radius:0px ; 
  text-align: center;
  display: flex;
  align-items: center;
  align-content: center;
  margin: auto;
  position: relative;  
}
.optbox span
{
  margin:auto;
  font-size: 8px;
}


/* DROPDOWN FOR THE OPTIONS */
.tooth--options--select {
  cursor: pointer;
  position: absolute;
  /* top: 50%;left: 50%;
  transform: translate(-50%, -50%); */
  background: transparent;
  /* background: #ff0000; */
  border: 1px solid var(--gray-5);
  padding: 4px;
  border-radius: 2px;
  line-height: 1;
  appearance: none;
  text-align: justify;
  text-align-last: center;
  z-index: 999999999;
  transition: border 0.2s ease-out, box-shadow 0.2s ease-out;
  font-size: clamp(11px, 1vw + 8px, 14px);
  text-align: center;
  width: 1.25vw;
  left: 1px;
}


@media (max-width: 1200px) {
  .tooth--options--select {
    font-size: 11px;
    padding: 2px;
    line-height: 0.8;
  }
}


.tooth--options--select:focus {
  border: 1px solid var(--blue-brand);
  box-shadow: 0 0 6px rgba(var(--green-7-rgb), 0.5);
  outline: none;
}
.tooth--options--select.filled {
  background: var(--blue-brand-8);
  opacity: 1;
  color: var(--to-text);
  outline: none;
  font-weight: 600;
}
.tooth--options--select.multiselect--active {
  top: 100%;
  left: 0;
  transform: translate(0, 0);
  z-index: 98;
}
</style>