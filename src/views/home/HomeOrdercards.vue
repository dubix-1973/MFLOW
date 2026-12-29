<template>
  <!-- {{ selectedItemIds }} -->

  <!-- statusCards = {{ store.statusCards }} -->

   <!-- store.statusCardsData = {{store.statusCardsData}} -->
   <!-- //SegmentValue -->

  <div class="home-order-cards" v-if="store.statusCardsData && store.statusCardsData.length>0">
    <!-- <CardItem
      v-for="card in store.cardsList"
      :key="card.StatusID"
      :item-id="card.StatusID"
      :bg-color="card.bgColor"
      :title="card.StatusName"
      :number="card.Total"
      :percent="card.PCT"
      :icon="card.icon"
      :selectable="selectable"
      :selected="selectable ? (selectedItemIds || []).includes(card.itemId) : null"
      @select="onCardSelect"
    />      -->


      <!-- cards===={{ cards }} -->
    <CardItem
      v-for="card in cards"
      :key="card.itemId"
      :item-id="card.itemId"
      :bg-color="card.bgColor"
      :title="card.title"
      :icon="card.icon"
      :number="getCardTotal(card.itemId)"
      :percent="getCardPCT(card.itemId)"
      :selectable="selectable"
      :selected="selectable ? (selectedItemIds || []).includes(card.itemId) : null"
      @select="onCardSelect"
    /> 
    <!-- <div
      v-for="card in cards"
      :key="card.itemId"
      >{{ card.title }}</div> -->
    
  </div>
</template>

<script setup>

    import { computed, onMounted ,ref ,watch } from 'vue'   
    import { storeToRefs } from 'pinia'
    import { useStatsStore } from '@/stores/stats'

    const store = useStatsStore()
    import CardItem         from '@/components/CardItem.vue'
    import { Ship, PackageCheck, Clock, Hourglass, XCircle, Undo2, Wallet,PencilRuler,Paperclip ,Box} from 'lucide-vue-next'

    onMounted(async () => {
      await Promise.all([
        store.loadUserCardsStats()//from api
        //todo:
        //fill the cards array according to the status id 

        //store.loadStatusCards()  //from temp file
      ])
    })

const props = defineProps(
  {
  selectable: { type: Boolean, default: false },
  selectedItemIds: { type: Array, default: () => [] },
  cards: {
    type: Array,
    default: () => [
      { itemId: 1,title: 'Created',           bgColor: '#0066ff', icon: PackageCheck },
      { itemId: 12,title: 'Pending',          bgColor: '#0160ef', icon: Clock },
      { itemId: 2,title: 'Planned',           bgColor: '#015ce5', icon: Box},
      { itemId: 3,title: 'Approved',          bgColor: '#024dbd', icon: Paperclip},
      { itemId: 4,title: 'Designed',          bgColor: '#0249b3', icon: PencilRuler},
      { itemId: 22,title: 'In Production',    bgColor: '#0344a6', icon: Undo2},
      { itemId: 5,title: 'Shipped',           bgColor: '#003a92', icon: Ship }
    ]
  }
})

const emit = defineEmits(['update:selectedItemIds'])

// Controlled component pattern: read straight from the selectedItemIds
// prop (no local mirrored ref/watcher), and just emit the next array
// on click. Avoids an extra internal reactive effect that could fire
// a redundant re-render at an awkward moment (e.g. mid-unmount).
function onCardSelect({ itemId, selected }) {
  if (itemId === null || itemId === undefined) return
  const current = props.selectedItemIds || []
  const next = selected
    ? [...new Set([...current, itemId])]
    : current.filter(id => id !== itemId)
  emit('update:selectedItemIds', next)
}

function getCardTotal(id)
{
  //return store.cardsList.filter(card=>card.StatusID == id)[0].Total;

  return store.statusCardsData.filter(card=>card.SegmentValue == id)[0].RecordCount;
   //<!-- store.statusCardsData = {{store.statusCardsData}} -->
   //<!-- //SegmentValue -->


}
function getCardPCT(id)
{
  return 100
  //return store.cardsList.filter(card=>card.StatusID == id)[0].PCT;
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