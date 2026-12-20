<template>
  <div class="uxList" :style="cssVars" v-if="normalizedOptions?.length>0">
      {{listTitle}}
      <!-- selected.value= {{ selected.value }} -->

      <ul class="uxListList">
        <li
          v-for="(option, i) in normalizedOptions"
          :key="option.value"
          class="uxList__option"
          :class="{'uxList__option--selected': selected && selected.value === option.value}"
          @click="!option.disabled && selectOption(option)"
        >
          <div class="optLeft">
            
            <UserRound :size="14" color="var(--uxBlueNavyBg)"></UserRound>
            
            <slot name="option" :option="option">{{ option.label }}</slot>
          </div>
          
          <Check v-if="selected && selected.value === option.value" 
                :size="14" 
                color="#3eb095" 
                class="itemChecked"></Check>
          
        </li>
        <!-- <li v-if="!normalizedOptions.length" class="uxList__empty">{{ emptyText }}</li> -->
    </ul>

</div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { Check,UserRound} from 'lucide-vue-next'

const props = defineProps({

  //data props
  listTitle: { type: String, default: 'Select item:' },
  options: { type: Array, default: () => [] }, // [{ label, value, disabled }] or raw objects
  labelKey: { type: String, default: 'label' }, // field to read as display text
  valueKey: { type: String, default: 'value' }, // field to read as the option's value
  disabledKey: { type: String, default: 'disabled' },
  modelValue: { type: [String, Number, null], default: null },

  // --- look & feel configuration ---
  variant: { type: String, default: 'outline' }, // 'outline' | 'filled' | 'underline'
  size: { type: String, default: 'md' }, // 'sm' | 'md' | 'lg'
  rounded: { type: String, default: 'md' }, // 'none' | 'sm' | 'md' | 'full'
  placement: { type: String, default: 'bottom' }, // 'bottom' | 'top'
  accentColor: { type: String, default: null },
  bgColor: { type: String, default: null },
  textColor: { type: String, default: null },
  borderColor: { type: String, default: null },
  maxHeight: { type: String, default: '1240px' },
})

const emit = defineEmits(['update:modelValue', 'change'])
const rootEl = ref(null)
const listEl = ref(null)
const open = ref(false)
const activeIndex = ref(-1)

const normalizedOptions = computed(() => 
{
  const mapped = props.options
  .filter((o) => o[props.labelKey]?.trim() !== '' && o[props.labelKey] != null)
  .map((o) => ({
    label: o[props.labelKey],
    value: o[props.valueKey],
    disabled: o[props.disabledKey] || false,
    raw: o,
  }))

  // if (props.showFirstOption) {
  //   return [
  //     { label: props.firstOptionLabel, value: props.firstOptionValue, disabled: false, raw: null },
  //     ...mapped,
  //   ]
  //}

  return mapped
})

const selected = computed(() =>
  normalizedOptions.value.find((o) => o.value === props.modelValue) || null
)

const cssVars = computed(() => {
  const vars = { '--ui-max-height': props.maxHeight }
  if (props.accentColor) vars['--ui-accent'] = props.accentColor
  if (props.bgColor) vars['--ui-bg'] = props.bgColor
  if (props.textColor) vars['--ui-text'] = props.textColor
  if (props.borderColor) vars['--ui-border'] = props.borderColor
  return vars
})

function selectOption(option) {
  emit('update:modelValue', option.value)
  emit('change', option)
}

</script>




<style scoped>
.uxList {
  display: inline-flex;
  flex-direction: column;
  gap: 6px;
  font-family: inherit;
  width: 100%;
  max-width: 500px;
}

/* --- size variants --- */
.uxList--sm .uxList__trigger { padding: 6px 10px; font-size: 12px; }
.uxList--md .uxList__trigger { padding: 9px 12px; font-size: 12px; }
.uxList--lg .uxList__trigger { padding: 12px 16px; font-size: 16px; }

/* --- rounded variants --- */
.uxList--rounded-none .uxList__trigger, .uxList--rounded-none .uxListlist { border-radius: 0; }
.uxList--rounded-sm .uxList__trigger, .uxList--rounded-sm .uxListlist { border-radius: 6px; }
.uxList--rounded-md .uxList__trigger, .uxList--rounded-md .uxListlist { border-radius: 10px; }
.uxList--rounded-full .uxList__trigger { border-radius: 999px; }
.uxList--rounded-full .uxList__list { border-radius: 16px; }

/* --- style variants --- */
.uxList--filled .uxList__trigger {
  background: color-mix(in srgb, var(--ui-border) 25%, var(--ui-bg));
  border-color: transparent;
}

.uxList--outline .uxList__trigger {
  background: var(--ui-bg);
  border-color: var(--ui-border);
}

.uxList--underline .uxList__trigger {
  /* border: none; */
  border: solid 1px var(--uxBorderColor);
  /* border-bottom: 2px solid var(--ui-border); */
  border-radius: var(--uxBorderRadius);
  padding-left: 12px;
  padding-right: 12px;
}
.uxList--underline .uxList__trigger:focus-visible {
  box-shadow: none;
  border-color: var(--ui-accent);
}

.uxList__value--placeholder {
  opacity: 0.5;
}

.uxList__chevron {
  flex-shrink: 0;
  color: var(--ui-text);
  opacity: 0.6;
  transition: transform 0.15s ease;
}
.uxList__chevron--open {
  transform: rotate(180deg);
}



.uxListList {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  margin: 0px;
  padding: 0px;
  padding-top: 4px;
}

.uxListList li {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;

  gap: 8px;
  padding: 12px 16px;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border:solid 1px var(--uxBorderColor);
  border-radius: var(--uxBorderRadius);
  transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}
.uxListList li .optLeft
{
  display: flex;
  align-items: center;
  gap: 8px; /* adjust spacing between icon and label */
}

.uxList__option--selected {
  background-color: var(--uxListSelectedItemBg);
  font-weight: 600;
}

/*
.uxList__option--selected {
  color: var(--uxAccentText);
  font-weight: 600;
}

.uxList__check {
  color: var(--ui-accent);
  flex-shrink: 0;
}

.uxList__empty {
  padding: 10px;
  font-size: 13px;
  opacity: 0.6;
  text-align: center;
}
*/
</style>