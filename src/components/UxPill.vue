<script setup>
const { variant = "gray", label = "" } = defineProps({
  // green | blue | gray | purple
  variant: { type: String, default: "gray" },
  // optional shortcut; you can also pass the text in the default slot
  label: { type: String, default: "" }
});
</script>

<template>
  <span :class="['pill', `pill--${variant}`]">
    <slot name="icon"></slot>
    <slot>{{ label }}</slot>
  </span>
</template>

<style scoped>
.pill {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 3px 8px;
        border: 1px solid;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 600;
        /* line-height: 1; */
        white-space: nowrap;
}

.pill--green  { background: #ecfaf3; border-color: #bfe9d3; color: #1f8a5b; }
.pill--blue   { background: #eef7fd; border-color: #bfe0f3; color: #55bef4; }
.pill--gray   { background: #f3f5f8; border-color: #dde2e8; color: #475467; }
.pill--purple { background: #f6effe; border-color: #dcc4f7; color: #8a3fd1; }
</style>