<template>
  <div class="home-order-cards">
    <CardItem
      v-for="(card, i) in cards"
      :key="card.title + i"
      :bg-color="card.bgColor"
      :title="card.title"
      :number="card.number"
      :percent="card.percent"
    >
      <template #icon>        
        <span class="hoc-icon" v-html="ICONS[card.icon] || ICONS.box"></span>
      </template>
    </CardItem>
  </div>
</template>

<script setup>
import CardItem         from '@/components/CardItem.vue'
import { PackageSearch } from 'lucide-vue-next'

/**
 * HomeOrdercards.vue
 *
 * A single full-width row of 7 order-status stat cards for the home
 * dashboard. Pass a `cards` array to fully control content, or use
 * the built-in defaults out of the box.
 *
 * Usage:
 *   <HomeOrdercards />
 *
 *   <HomeOrdercards :cards="[
 *     { title: 'Shipped', number: 1299, percent: 15, bgColor: '#155CFF', icon: 'ship' },
 *     ...
 *   ]" />
 */
const props = defineProps({
  cards: {
    type: Array,
    default: () => [
      { itemId: 1,title: 'Created',         number: 1299, percent: 15, bgColor: '#0066ff', icon: Ship },
      { itemId: 2,title: 'Pending',         number: 3042, percent: 22, bgColor: '#0160ef', icon: Ship },
      { itemId: 3,title: 'Planned',         number: 3210,  percent: 4,  bgColor: '#015ce5', icon: Ship},
      { itemId: 4,title: 'Approved',        number: 1520,  percent: -3, bgColor: '#024dbd', icon: Ship},
      { itemId: 5,title: 'Designed',        number: 870,   percent: -8, bgColor: '#0249b3', icon: Ship},
      { itemId: 6,title: 'In Production',   number: 611,   percent: 2,  bgColor: '#0344a6', icon: Ship},
      { itemId: 7,title: 'Shipped',         number: 4520,   percent: 1,  bgColor: '#003a92', icon: Ship }

    ]
  }
})

// Small inline icon set (stroke-based, currentColor) so cards don't
// need an external icon library. Swap/extend freely, or pass your
// own markup through the CardItem's #icon slot directly if you'd
// rather not use the `icon` key at all.
const ICONS = {
  ship: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15l1.5 3.5a2 2 0 0 0 1.9 1.3h11.2a2 2 0 0 0 1.9-1.3L21 15"/><path d="M5 15V9a2 2 0 0 1 2-2h1"/><path d="M17 15V7a2 2 0 0 0-2-2h-3v10"/><path d="M9 15V11"/></svg>`,
  check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3L16 10"/></svg>`,
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/></svg>`,
  hourglass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12M6 21h12"/><path d="M7 3c0 4.5 4 6 5 7 1-1 5-2.5 5-7"/><path d="M7 21c0-4.5 4-6 5-7 1 1 5 2.5 5 7"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5l5 5M14.5 9.5l-5 5"/></svg>`,
  undo: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10h9a5 5 0 0 1 0 10H8"/><path d="M8 5.5L4 10l4 4.5"/></svg>`,
  wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18"/><path d="M15 14.5h3"/></svg>`,
  box: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8L12 3 3 8l9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>`
}
</script>

<style scoped>
.home-order-cards {
  display: flex;
  width: 100%;
  gap: 16px;
}

/* Each CardItem instance becomes a flex child that shares the row
   evenly; min-width:0 lets long titles/numbers ellipsis instead of
   forcing the row to overflow. */
.home-order-cards > :deep(.card-item) {
  flex: 1 1 0;
  min-width: 0;
}

.hoc-icon {
  display: block;
  width: 100%;
  height: 100%;
}
.hoc-icon :deep(svg) {
  width: 100%;
  height: 100%;
}

/* Below ~1100px, 7 equal-width cards get cramped - switch to a
   horizontally scrollable row so content stays readable rather than
   squeezing numbers/icons past legibility. */
@media (max-width: 1100px) {
  .home-order-cards {
    overflow-x: auto;
    padding-bottom: 4px;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
  }
  .home-order-cards > :deep(.card-item) {
    flex: 0 0 200px;
  }
}
</style>
