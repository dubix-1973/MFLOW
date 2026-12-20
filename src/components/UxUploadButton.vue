<template>
  <button
    class="action-btn"
    :class="[`action-btn--${theme}`, {uploading}]"
    :disabled="disabled"
    @click="triggerFileDialog">
    <!-- {{ uploading }} -->
    <slot name="icon" />
    <span><slot /></span>
    <!-- <span>{{ uploading }}</span> -->
    <!-- <span>{{ progress }}%</span> -->
    <div class="btn-progress" v-if="progress > 0">
        <div class="btn-prog-bar" 
            :style="{ '--prog': progress + '%' }">
        </div>
    </div>       
  </button>
  <input
    ref="fileInput"
    type="file"
    :accept="accept"
    style="display: none"
    @change="onFileSelected" />
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  disabled: { type: Boolean, default: false },
  theme: { type: String, default: 'light' }, // 'light' | 'blue' | 'navy' | hollow
  accept: { type: String, default: '' }, // e.g. '.pdf', 'image/*', '.pdf,.jpg,.png'
  uploadFn: { type: Function, required: true } // (file, onProgress) => Promise
})

const emit = defineEmits(['click', 'uploaded', 'error'])

const fileInput = ref(null)
const uploading = ref(false)
const progress = ref(0)

function triggerFileDialog(event) {
  if (props.disabled || uploading.value) return
  emit('click', event)
  fileInput.value?.click()
}

async function onFileSelected(event) 
{
  const file = event.target.files?.[0]
  // reset the input so selecting the same file again still fires @change
  event.target.value = ''
  if (!file) return

  uploading.value = true
  progress.value = 0


  try {
    const result = await props.uploadFn(file, (pct) => 
    {
      progress.value = pct
      console.log("++++ prog:"+progress.value);
    })
    emit('uploaded', result)
  } catch (err) {
    emit('error', err)
  } finally {
    uploading.value = false
    progress.value = 0
  }
}
</script>

<style scoped>
.action-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border-radius: var(--uxBorderRadius);
  transition: background-color 0.25s ease, color 0.25s ease, border-color 0.25s ease;
    position: relative;
    /* background: linear-gradient(to right, #ff0000 5%, #0000ff 95%); */

}
.action-btn :deep(svg) {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
}
.action-btn span {
  line-height: 1;
  font-size: 12px;
  font-weight: 400;
}
.action-btn.uploading
{
    pointer-events: none;
    opacity: 0.5;
}
.action-btn:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

.action-btn .btn-progress
{
    position: absolute;
    width: 100%;
    left: 0px;
    bottom: -10px;
    border-radius: 3px;
    height: 3px;
    background-color: rgb(190, 189, 189);
    display: block;
}
.action-btn .btn-progress .btn-prog-bar
{
    height: 3px;
    background-color:var(--uxBlueNavyBg);
    display: block;
    width: var(--prog);
    transition: all ease 0.3s;
}
</style>