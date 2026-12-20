<!--
  UxUploadBar.vue

  A drop zone card (title, accepted formats, Upload button, max size) and, under
  it, one progress card per file that is uploading.

  Props:
    uploadFn     required. (file, onProgress, ctx) => Promise
                   onProgress(pct)   report 0-100
                   ctx.signal        AbortSignal, aborted when the user clicks X
                   ctx.isPaused()    true while the user has paused (see `pausable`)
    accept       e.g. '.stl,.ply,.obj'. Also checked on drag & drop, not only in the dialog
    title        text in the drop zone
    hint         text under the title. Default is built from `accept`
    buttonLabel  default 'Upload'
    maxSize      bytes, default 2GB. 0 = no limit
    multiple     allow several files at once (default false = one at a time)
    pausable     show the pause button. Your uploadFn must check ctx.isPaused()
                 between chunks, a plain single request cannot be paused
    disabled

  Slots:
    icon         icon inside the round bubble of the drop zone (default: Upload)

  Events:
    uploaded (result, file)
    error    (err, file)
    rejected ({ file, reason })      reason: 'type' | 'size'
    cancel   (file)                  user clicked X while uploading
    pause / resume (file)
    click    (event)                 Upload button clicked

  Usage:
    <UxUploadBar
      accept=".stl,.ply,.obj"
      :upload-fn="(file, onProgress, { signal }) => myUpload(file, onProgress, signal)"
      @uploaded="onUploaded"
    />
-->
<script setup>
import { computed, reactive, ref } from 'vue'
import { ChevronRight, File, FileArchive, Pause, Play, Upload, X } from 'lucide-vue-next'

const props = defineProps({
  uploadFn: { type: Function, required: true },
  accept: { type: String, default: '' },
  title: { type: String, default: 'Drop your files or click the upload button' },
  hint: { type: String, default: '' },
  buttonLabel: { type: String, default: 'Upload' },
  maxSize: { type: Number, default: 2 * 1024 ** 3 },
  multiple: { type: Boolean, default: false },
  pausable: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['click', 'uploaded', 'error', 'rejected', 'cancel', 'pause', 'resume'])

const fileInput = ref(null)
const items = ref([])
const dragging = ref(false)
const notice = ref('')
const controllers = new Map()
let seq = 0

/* ---------- helpers ---------- */
function formatSize(bytes) {
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let n = Number(bytes) || 0
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  const shown = i === 0 || n >= 100 ? Math.round(n) : Number(n.toFixed(1))
  return `${shown} ${units[i]}`
}

const maxSizeLabel = computed(() => formatSize(props.maxSize).replace(' ', ''))

const hintText = computed(() => {
  if (props.hint) return props.hint
  if (!props.accept) return ''
  const list = props.accept
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean)
    .join(', ')
  return `Accepted formats: ${list}`
})

function iconFor(file) {
  return /\.(zip|rar|7z|tar|gz)$/i.test(file.name) ? FileArchive : File
}

function metaText(item) {
  const total = item.file.size
  if (item.status === 'error') return 'Upload failed'
  if (item.status === 'done') return `${formatSize(total)} • Uploaded`
  const text = `${formatSize((total * item.pct) / 100)} of ${formatSize(total)} • ${Math.round(item.pct)}%`
  return item.paused ? `${text} • Paused` : text
}

function accepts(file) {
  if (!props.accept) return true
  const name = file.name.toLowerCase()
  return props.accept
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) => {
      if (rule.startsWith('.')) return name.endsWith(rule)
      if (rule.endsWith('/*')) return file.type.startsWith(rule.slice(0, -1))
      return file.type === rule
    })
}

const busy = computed(() => items.value.some((i) => i.status === 'uploading'))
const locked = computed(() => props.disabled || (!props.multiple && busy.value))

/* ---------- choosing files ---------- */
function openDialog(event) {
  if (locked.value) return
  emit('click', event)
  fileInput.value?.click()
}

function onFileSelected(event) {
  const files = Array.from(event.target.files ?? [])
  // reset so selecting the same file again still fires @change
  event.target.value = ''
  handleFiles(files)
}

function onDragOver() {
  if (!locked.value) dragging.value = true
}

function onDragLeave(event) {
  if (!event.currentTarget.contains(event.relatedTarget)) dragging.value = false
}

function onDrop(event) {
  dragging.value = false
  if (locked.value) return
  handleFiles(Array.from(event.dataTransfer?.files ?? []))
}

function reject(file, reason) {
  notice.value =
    reason === 'type'
      ? `${file.name}: this file type is not accepted.`
      : `${file.name} is larger than ${maxSizeLabel.value}.`
  emit('rejected', { file, reason })
}

function handleFiles(list) {
  notice.value = ''
  let files = list
  if (!files.length || props.disabled) return

  if (!props.multiple) {
    if (busy.value) {
      notice.value = 'Wait for the current upload to finish.'
      return
    }
    files = files.slice(0, 1)
  }

  for (const file of files) {
    if (!accepts(file)) reject(file, 'type')
    else if (props.maxSize && file.size > props.maxSize) reject(file, 'size')
    else startUpload(file)
  }
}

/* ---------- uploading ---------- */
function remove(id) {
  items.value = items.value.filter((i) => i.id !== id)
}

async function startUpload(file) {
  const id = ++seq
  const controller = new AbortController()
  controllers.set(id, controller)

  const item = reactive({ id, file, pct: 0, status: 'uploading', paused: false })
  items.value.push(item)

  try {
    const result = await props.uploadFn(
      file,
      (pct) => {
        item.pct = Math.max(0, Math.min(100, Number(pct) || 0))
      },
      { signal: controller.signal, isPaused: () => item.paused }
    )
    item.pct = 100
    item.status = 'done'
    emit('uploaded', result, file)
    setTimeout(() => remove(id), 1500)
  } catch (err) {
    if (controller.signal.aborted) return // cancelled by the user, card already removed
    item.status = 'error'
    emit('error', err, file)
  } finally {
    controllers.delete(id)
  }
}

function togglePause(item) {
  item.paused = !item.paused
  emit(item.paused ? 'pause' : 'resume', item.file)
}

function dismiss(item) {
  if (item.status === 'uploading') {
    controllers.get(item.id)?.abort()
    emit('cancel', item.file)
  }
  remove(item.id)
}
</script>

<template>
  <div class="ux-upload">
    <div
      class="ux-upload__card ux-upload__drop"
      :class="{ 'is-dragging': dragging, 'is-disabled': disabled }"
      @dragenter.prevent="onDragOver"
      @dragover.prevent="onDragOver"
      @dragleave="onDragLeave"
      @drop.prevent="onDrop"
    >
      <span class="ux-upload__bubble">
        <slot name="icon"><Upload :size="16" /></slot>
      </span>

      <div class="ux-upload__text">
        <span class="ux-upload__title">{{ title }}</span>
        <span v-if="notice || hintText" class="ux-upload__hint" :class="{ 'is-error': notice }">
          {{ notice || hintText }}
        </span>
      </div>

      <div class="ux-upload__action">
        <button type="button" class="ux-upload__btn" :disabled="locked" @click="openDialog">
          {{ buttonLabel }}<ChevronRight :size="16" />
        </button>
        <span v-if="maxSize" class="ux-upload__max">Max file size: {{ maxSizeLabel }}</span>
      </div>
    </div>

    <TransitionGroup name="ux-upload-item" tag="div" class="ux-upload__list">
      <div
        v-for="item in items"
        :key="item.id"
        class="ux-upload__card ux-upload__item"
        :class="`is-${item.status}`"
      >
        <span class="ux-upload__bubble">
          <component :is="iconFor(item.file)" :size="16" />
        </span>

        <div class="ux-upload__main">
          <div class="ux-upload__row">
            <span class="ux-upload__name" :title="item.file.name">{{ item.file.name }}</span>
            <span class="ux-upload__meta">{{ metaText(item) }}</span>
          </div>
          <div
            class="ux-upload__track"
            role="progressbar"
            aria-valuemin="0"
            aria-valuemax="100"
            :aria-valuenow="Math.round(item.pct)"
          >
            <div class="ux-upload__fill" :style="{ width: item.pct + '%' }"></div>
          </div>
        </div>

        <div class="ux-upload__controls">
          <button
            v-if="pausable && item.status === 'uploading'"
            type="button"
            class="ux-upload__icon-btn"
            :aria-label="item.paused ? 'Resume upload' : 'Pause upload'"
            @click="togglePause(item)"
          >
            <component :is="item.paused ? Play : Pause" :size="14" />
          </button>
          <button
            type="button"
            class="ux-upload__icon-btn"
            :aria-label="item.status === 'uploading' ? 'Cancel upload' : 'Dismiss'"
            @click="dismiss(item)"
          >
            <X :size="14" />
          </button>
        </div>
      </div>
    </TransitionGroup>

    <input
      ref="fileInput"
      type="file"
      :accept="accept"
      :multiple="multiple"
      style="display: none"
      @change="onFileSelected"
    />
  </div>
</template>

<style scoped>
.ux-upload {
  --uu-accent: var(--blueMain);
  --uu-bg: #f8fafc;
  --uu-border: #e5eaf0;
  --uu-bubble: #eef5fa;
  --uu-track: #e2e8f0;
  --uu-text: #1b2430;
  --uu-muted: #8793a3;
  --uu-error: #d33a3a;
  --uu-done: #1f8a5b;

  display: flex;
  flex-direction: column;
  /* gap: 16px; */
  width: 100%;
  min-width: 0;
}

.ux-upload__list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* cards */
.ux-upload__card {
  display: flex;
  align-items: center;
  gap: 16px;
  box-sizing: border-box;
  width: 100%;
  background: var(--uu-bg);
  border: 1px solid var(--uu-border);
  border-radius: 16px;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}

.ux-upload__drop {
  padding: 18px 20px;
}

.ux-upload__item {
  padding: 14px 20px;
}

.ux-upload__drop.is-dragging {
  border-color: var(--uu-accent);
  border-style: dashed;
  background: #eef7fd;
}

.ux-upload__drop.is-disabled {
  opacity: 0.6;
}

/* round icon */
.ux-upload__bubble {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--uu-bubble);
  color: var(--uu-accent);
}

.ux-upload__item .ux-upload__bubble {
  width: 36px;
  height: 36px;
}

/* drop zone text */
.ux-upload__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.ux-upload__title {
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text, var(--uu-text));
}

.ux-upload__hint {
  font-size: 11px;
  color: var(--uu-muted);
}

.ux-upload__hint.is-error {
  color: var(--uu-error);
}

/* button + max size */
.ux-upload__action {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.ux-upload__btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 10px 20px;
  border: 0;
  border-radius: 999px;
  background: var(--uu-accent);
  color: #ffffff;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  transition: filter 0.15s ease, opacity 0.15s ease;
}

.ux-upload__btn:hover:not(:disabled) {
  filter: brightness(1.08);
}

.ux-upload__btn:focus-visible {
  outline: 2px solid var(--uu-accent);
  outline-offset: 2px;
}

.ux-upload__btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.ux-upload__max {
  font-size: 10px;
  color: var(--uu-muted);
}

/* progress card */
.ux-upload__main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.ux-upload__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}

.ux-upload__name {
  min-width: 0;
  overflow: hidden;
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text, var(--uu-text));
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ux-upload__meta {
  flex-shrink: 0;
  font-size: 11px;
  color: #5b6676;
  white-space: nowrap;
}

.ux-upload__track {
  height: 6px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--uu-track);
}

.ux-upload__fill {
  height: 100%;
  border-radius: inherit;
  background: var(--uu-accent);
  transition: width 0.3s ease;
}

.is-done .ux-upload__fill {
  background: var(--uu-done);
}

.is-error .ux-upload__fill {
  background: var(--uu-error);
}

.is-error .ux-upload__meta {
  color: var(--uu-error);
}

.ux-upload__controls {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 2px;
}

.ux-upload__icon-btn {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--uu-muted);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.ux-upload__icon-btn:hover {
  background: #e8eef5;
  color: var(--uu-text);
}

.ux-upload__icon-btn:focus-visible {
  outline: 2px solid var(--uu-accent);
  outline-offset: 1px;
}

/* add / remove fade */
.ux-upload-item-enter-active,
.ux-upload-item-leave-active {
  transition: opacity 0.2s ease;
}

.ux-upload-item-enter-from,
.ux-upload-item-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .ux-upload-item-enter-active,
  .ux-upload-item-leave-active,
  .ux-upload__fill {
    transition: none;
  }
}

@media (max-width: 560px) {
  .ux-upload__drop {
    flex-wrap: wrap;
  }

  .ux-upload__action {
    flex-direction: row;
    align-items: center;
    width: 100%;
    justify-content: space-between;
  }

  .ux-upload__row {
    flex-direction: column;
    gap: 2px;
  }
}
</style>