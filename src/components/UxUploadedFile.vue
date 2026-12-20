<!--
  UxUploadedFile.vue

  A card for a file that was uploaded and scanned. The status decides the
  color theme, the icon and the default badge text.

  status        theme   icon            default badge
  'success'     green   check           Scanned successfully
  'processing'  blue    hourglass       Scanning…
  'issue'       red     shield alert    Issue found      (virus or any other problem)

  Props:
    name          file name
    status        'success' | 'processing' | 'issue'   (default 'success')
    badge         badge text, overrides the default of the status
    meta          line under the name: a string, or an array joined with " • "
    message       extra line, shown in the status color (e.g. why the file was flagged)
    progress      0-100, shows a thin progress bar in 'processing' mode
    showView      show the eye button (only in 'success' mode, default true)
    showDelete    show the trash button (default true)

  Slots:
    icon          replaces the icon inside the colored tile

  Events:
    view          eye button clicked
    delete        trash button clicked

  Usage:
    <UxUploadedFile
      name="Patient_OK23081975_CBCT_FullJaw.zip"
      badge="Validated DICOM"
      :meta="['742.6 MB', '512 slices', 'FOV: 12x9 cm', 'Voxel: 0.20 mm', 'Gantry: 0°']"
      @view="openViewer"
      @delete="removeFile"
    />

    <UxUploadedFile name="scan.zip" status="processing" :progress="40" meta="742.6 MB" />

    <UxUploadedFile
      name="scan.zip"
      status="issue"
      meta="742.6 MB"
      message="Virus detected: Win32.Example. The file was blocked."
    />
-->
<script setup>
import { computed } from 'vue'
import { Check, Eye, Hourglass, ShieldAlert, Trash2 } from 'lucide-vue-next'

const MODES = {
  success: { icon: Check, badge: 'Scanned successfully' },
  processing: { icon: Hourglass, badge: 'Scanning…' },
  issue: { icon: ShieldAlert, badge: 'Issue found' },
}

const props = defineProps({
  name: { type: String, required: true },
  status: {
    type: String,
    default: 'success',
    validator: (v) => ['success', 'processing', 'issue'].includes(v),
  },
  badge: { type: String, default: '' },
  meta: { type: [Array, String], default: '' },
  message: { type: String, default: '' },
  progress: { type: Number, default: null },
  showView: { type: Boolean, default: true },
  showDelete: { type: Boolean, default: true },
})

const emit = defineEmits(['view', 'delete'])

const mode = computed(() => MODES[props.status] ?? MODES.success)
const badgeText = computed(() => props.badge || mode.value.badge)
const metaText = computed(() =>
  Array.isArray(props.meta) ? props.meta.filter(Boolean).join(' • ') : props.meta
)
const canView = computed(() => props.showView && props.status === 'success')
const hasProgress = computed(() => props.status === 'processing' && props.progress !== null)
</script>

<template>
  <div class="ux-file" :class="`ux-file--${status}`" :aria-busy="status === 'processing'">
    <span class="ux-file__tile">
      <slot name="icon">
        <component :is="mode.icon" :size="18" :stroke-width="2.5" />
      </slot>
    </span>

    <div class="ux-file__body">
      <div class="ux-file__head">
        <span class="ux-file__name" :title="name">{{ name }}</span>
         <!-- - status == {{ status }} -->
        <span class="ux-file__badge">{{ badgeText }}</span>
      </div>

      <span v-if="metaText" class="ux-file__meta">{{ metaText }}</span>
      <span v-if="message" class="ux-file__message">{{ message }}</span>

      <div
        v-if="hasProgress"
        class="ux-file__track"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="Math.round(progress)"
      >
        <div class="ux-file__fill" :style="{ width: Math.max(0, Math.min(100, progress)) + '%' }"></div>
      </div>
    </div>

    <div v-if="canView || showDelete" class="ux-file__actions">
      <button
        v-if="canView"
        type="button"
        class="ux-file__btn"
        :aria-label="`View ${name}`"
        title="View"
        @click="emit('view')"
      >
        <Eye :size="16" />
      </button>
      <button
        v-if="showDelete"
        type="button"
        class="ux-file__btn ux-file__btn--danger"
        :aria-label="`Delete ${name}`"
        title="Delete"
        @click="emit('delete')"
      >
        <Trash2 :size="16" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.ux-file {
  /* default theme = success */
  --uf-bg: #f2fcf7;
  --uf-border: #b9ecd2;
  --uf-solid: #10b981;
  --uf-badge-bg: #d5f6e5;
  --uf-badge-text: #0b6b47;
  --uf-text: #1b2430;
  --uf-muted: #5b6676;
  --uf-icon-btn: #9aa0b8;

  display: flex;
  align-items: center;
  gap: 14px;
  box-sizing: border-box;
  width: 100%;
  padding: 14px 16px;
  background: var(--uf-bg);
  border: 1px solid var(--uf-border);
  border-radius: 14px;
}

.ux-file--processing {
  --uf-bg: #f2f8fd;
  --uf-border: #c2e0f3;
  --uf-solid: #0b86c4;
  --uf-badge-bg: #d9edf9;
  --uf-badge-text: #0e5f8c;
}

.ux-file--issue {
  --uf-bg: #fef5f5;
  --uf-border: #f6c7c7;
  --uf-solid: #dc3c3c;
  --uf-badge-bg: #fde1e1;
  --uf-badge-text: #a31f1f;
}

/* colored icon tile */
.ux-file__tile {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--uf-solid);
  color: #ffffff;
}

/* text */
.ux-file__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.ux-file__head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.ux-file__name {
  min-width: 0;
  overflow: hidden;
  font-size: 13px;
  font-weight: 700;
  color: var(--ui-text, var(--uf-text));
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ux-file__badge {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--uf-badge-bg);
  color: var(--uf-badge-text);
  font-size: 10px;
  font-weight: 600;
  line-height: 14px;
  white-space: nowrap;
}

.ux-file__meta {
  font-size: 11px;
  color: var(--uf-muted);
}

.ux-file__message {
  font-size: 11px;
  font-weight: 500;
  color: var(--uf-badge-text);
}

/* progress */
.ux-file__track {
  height: 5px;
  margin-top: 2px;
  overflow: hidden;
  border-radius: 999px;
  background: rgba(11, 134, 196, 0.15);
}

.ux-file__fill {
  height: 100%;
  border-radius: inherit;
  background: var(--uf-solid);
}

/* actions */
.ux-file__actions {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 2px;
}

.ux-file__btn {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--uf-icon-btn);
  cursor: pointer;
}

.ux-file__btn:hover {
  background: rgba(27, 36, 48, 0.07);
  color: var(--uf-text);
}

.ux-file__btn--danger:hover {
  background: rgba(220, 60, 60, 0.1);
  color: #dc3c3c;
}

.ux-file__btn:focus-visible {
  outline: 2px solid var(--uf-solid);
  outline-offset: 1px;
}
</style>