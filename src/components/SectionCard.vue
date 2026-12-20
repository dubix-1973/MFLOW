<!--
  SectionCard.vue

  Props:
    iconColor  CSS color for the icon; the square behind it is tinted to match
               (default '#1c7c6c')

  Slots:
    #icon     (optional) icon shown in the tinted square left of the title
    #title    the card heading
    #subtitle (optional) smaller text shown under the title
    #action   top-right content (badge, button, link...)
    default   main body content

  Usage:
    <SectionCard>
      <template #icon><PlusIcon /></template>
      <template #title>Primary Surgical Center & Practice</template>
      <template #action><span class="badge">Active Center</span></template>

      <div class="field">
        <label>Practice / Facility Name</label>
        <input value="Dental Excellence Center - Main Surgical Suite" />
      </div>
    </SectionCard>
-->
<script setup>
const props = defineProps({
  // Any valid CSS color: '#1c7c6c', 'rgb(...)', 'tomato', etc.
  iconColor: {
    type: String,
    default: '#55bef4',
  },
})
</script>

<template>
  <section class="section-card" :style="{ '--card-icon-color': props.iconColor }">
    <header class="section-card__header">
      <div class="section-card__heading">
        <div v-if="$slots.icon" class="section-card__icon">
          <slot name="icon" />
        </div>
        <div class="section-card__text">
          <h2 class="section-card__title">
            <slot name="title" />
          </h2>
          <p v-if="$slots.subtitle" class="section-card__subtitle">
            <slot name="subtitle" />
          </p>
        </div>
      </div>

      <div v-if="$slots.action" class="section-card__action">
        <slot name="action" />
      </div>
    </header>

    <div class="section-card__body">
      <slot />
    </div>
  </section>
</template>


<style scoped>

.section-card {
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: var(--card-radius);
  padding: var(--card-padding);
  box-shadow: 0 1px 2px rgba(16, 24, 40, 0.04);
  box-sizing: border-box;
  width: 100%;
  --card-icon-bg: color-mix(in srgb, var(--card-icon-color) 12%, white);  
}

.section-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.section-card__heading {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.section-card__icon {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--card-icon-bg);
  color: var(--card-icon-color);
}

.section-card__icon :deep(svg) {
  width: 18px;
  height: 18px;
}

.section-card__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.section-card__subtitle {
  margin: 0;
  font-size: 12px;
  font-weight: 400;
  line-height: 1.4;
  color: #6b7686;
}

.section-card__title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--card-title-color);
  overflow: hidden;
  text-overflow: ellipsis;
}

.section-card__action {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.section-card__body {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

@media (max-width: 520px) {
  .section-card {
    --card-padding: 16px;
  }

  .section-card__header {
    align-items: flex-start;
  }
}
</style>