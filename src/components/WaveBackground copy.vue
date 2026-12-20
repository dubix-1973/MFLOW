<template>
  <div ref="rootEl" class="wave-bg-root" :class="{ 'wave-bg-fullscreen': fullscreen }">
    <canvas ref="canvasEl" class="wave-bg-canvas"></canvas>

    <div v-if="showControls" class="wave-bg-toggle" @click="panelOpen = !panelOpen" title="Toggle controls">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
        <circle cx="12" cy="12" r="3.2"></circle>
        <path d="M12 2.5v3M12 18.5v3M21.5 12h-3M5.5 12h-3M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1M18.4 18.4l-2.1-2.1M7.7 7.7L5.6 5.6"></path>
      </svg>
    </div>

    <div v-if="showControls" class="wave-bg-panel" :class="{ hidden: !panelOpen }">
      <h1>Flow field</h1>

      <div class="row">
        <label>Color</label>
        <div class="swatches">
          <div
            v-for="c in swatchColors"
            :key="c.hue"
            class="swatch"
            :class="{ active: activeSwatch === c.hue, cycle: c.hue === 'cycle' }"
            :style="c.hue === 'cycle' ? {} : { background: c.color }"
            @click="selectSwatch(c.hue)"
          ></div>
        </div>
      </div>

      <div class="divider"></div>

      <div class="row">
        <label>Speed <span class="val">{{ params.speed.toFixed(2) }}</span></label>
        <input type="range" min="0" max="3" step="0.05" v-model.number="params.speed" />
      </div>
      <div class="row">
        <label>Strand count <span class="val">{{ Math.round(params.count) }}</span></label>
        <input type="range" min="6" max="80" step="1" v-model.number="params.count" @input="rebuildStrands" />
      </div>
      <div class="row">
        <label>Wave amplitude <span class="val">{{ params.amp.toFixed(2) }}</span></label>
        <input type="range" min="0.2" max="2.2" step="0.05" v-model.number="params.amp" />
      </div>
      <div class="row">
        <label>Turbulence <span class="val">{{ params.turb.toFixed(2) }}</span></label>
        <input type="range" min="0" max="2.5" step="0.05" v-model.number="params.turb" />
      </div>
      <div class="row">
        <label>Glow <span class="val">{{ params.glow.toFixed(2) }}</span></label>
        <input type="range" min="0" max="2.5" step="0.05" v-model.number="params.glow" />
      </div>
      <div class="row">
        <label>Line thickness <span class="val">{{ params.width.toFixed(2) }}</span></label>
        <input type="range" min="0.4" max="2.5" step="0.05" v-model.number="params.width" />
      </div>
      <div class="row">
        <label>Trail fade <span class="val">{{ params.fade.toFixed(2) }}</span></label>
        <input type="range" min="0.3" max="3" step="0.05" v-model.number="params.fade" />
      </div>

      <div class="divider"></div>

      <div class="row" style="margin-bottom:0;">
        <div class="toggle-btn">
          <span>Mouse interaction</span>
          <div class="switch" :class="{ on: params.mouseInteract }" @click="toggleMouse"></div>
        </div>
      </div>

      <div class="row" v-if="params.mouseInteract" style="margin-top:13px; margin-bottom:0;">
        <label>Mouse steer <span class="val">{{ params.mouseSteer.toFixed(2) }}</span></label>
        <input type="range" min="0" max="3" step="0.05" v-model.number="params.mouseSteer" />
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * WaveBackground.vue
 *
 * Animated, glowing flow-field background (canvas 2D).
 * Drop it in as a fixed/absolute backdrop behind your page content:
 *
 *   <WaveBackground />
 *   <div class="your-content" style="position:relative; z-index:1;">...</div>
 *
 * Props let you set initial values; set `showControls` to false to
 * render just the animated background with no UI panel (e.g. for
 * production use once you've picked the look you want).
 */
import { reactive, ref, onMounted, onBeforeUnmount, watch } from 'vue'

const props = defineProps({
  // When true (default), the component pins itself to the viewport
  // (position: fixed; inset: 0) so it always fills the screen as a
  // backdrop, regardless of what parent it's placed in. Set to false
  // if you want it to fill a specific container instead - in that
  // case, make sure the *parent* element has an explicit width and
  // height (percentage heights don't work unless every ancestor up
  // to a sized element also has one).
  fullscreen: { type: Boolean, default: true },
  showControls: { type: Boolean, default: true },
  controlsOpen: { type: Boolean, default: true },
  hue: { type: Number, default: 42 },
  cycle: { type: Boolean, default: false },
  speed: { type: Number, default: 1 },
  count: { type: Number, default: 36 },
  amp: { type: Number, default: 1 },
  turb: { type: Number, default: 1 },
  glow: { type: Number, default: 1 },
  lineWidth: { type: Number, default: 1 },
  fade: { type: Number, default: 1 },
  mouseInteract: { type: Boolean, default: true },
  // How strongly horizontal cursor position speeds up / slows down
  // (and can reverse) the flow's animation speed. 0 disables it.
  mouseSteer: { type: Number, default: 1.4 },
  backgroundColor: { type: String, default: '#050403' }
})

const canvasEl = ref(null)
const rootEl = ref(null)
const panelOpen = ref(props.controlsOpen)

const params = reactive({
  speed: props.speed,
  count: props.count,
  amp: props.amp,
  turb: props.turb,
  glow: props.glow,
  width: props.lineWidth,
  fade: props.fade,
  hue: props.hue,
  cycle: props.cycle,
  mouseInteract: props.mouseInteract,
  mouseSteer: props.mouseSteer
})

const swatchColors = [
  { hue: 42, color: '#e8b64a' },
  { hue: 14, color: '#e8703f' },
  { hue: 330, color: '#e34a8e' },
  { hue: 265, color: '#8a5fe0' },
  { hue: 195, color: '#3fb6e8' },
  { hue: 150, color: '#3fe0a0' },
  { hue: 'cycle', color: null }
]
const activeSwatch = ref(params.cycle ? 'cycle' : params.hue)

function selectSwatch(h) {
  activeSwatch.value = h
  if (h === 'cycle') {
    params.cycle = true
  } else {
    params.cycle = false
    params.hue = h
  }
}

function toggleMouse() {
  params.mouseInteract = !params.mouseInteract
  if (!params.mouseInteract) pointer.active = false
}

let ctx, W, H, DPR
let strands = []
let rafId = null
let t = 0
let hueRotate = 0
let dragging = false
const reduceMotion =
  typeof window !== 'undefined' &&
  window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const pointer = { x: 0, y: 0, active: false, targetX: 0, targetY: 0 }

function resize() {
  const canvas = canvasEl.value
  const root = rootEl.value
  if (!canvas || !root) return

  // Measure the wrapper, not the canvas itself - more reliable across
  // browsers/layouts than clientWidth/clientHeight on the canvas.
  const rect = root.getBoundingClientRect()
  let w = Math.round(rect.width)
  let h = Math.round(rect.height)

  // If the parent hasn't been laid out yet (0-size), or fullscreen
  // mode somehow reports 0, fall back to the viewport so the canvas
  // never gets stuck at 0x0.
  if (w === 0) w = window.innerWidth
  if (h === 0) h = window.innerHeight

  W = w
  H = h
  DPR = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = W * DPR
  canvas.height = H * DPR
  canvas.style.width = W + 'px'
  canvas.style.height = H + 'px'
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0)
  if (!pointer.active) {
    pointer.x = pointer.targetX = W / 2
    pointer.y = pointer.targetY = H / 2
  }
}

function buildStrands(n) {
  const arr = []
  for (let i = 0; i < n; i++) {
    arr.push({
      freq1: 0.55 + Math.random() * 0.9,
      freq2: 1.4 + Math.random() * 2.2,
      phase1: Math.random() * Math.PI * 2,
      phase2: Math.random() * Math.PI * 2,
      offset: i / (n - 1) - 0.5,
      ampMix: 0.5 + Math.random() * 0.9,
      speedMix: 0.75 + Math.random() * 0.6,
      widthMix: 0.5 + Math.random() * 1.0,
      alphaMix: 0.35 + Math.random() * 0.65
    })
  }
  return arr
}
function rebuildStrands() {
  strands = buildStrands(Math.round(params.count))
}

function hueToRGB(h, s, l) {
  h = ((h % 360) + 360) % 360
  s /= 100
  l /= 100
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2
  let r, g, b
  if (h < 60) { r = c; g = x; b = 0 }
  else if (h < 120) { r = x; g = c; b = 0 }
  else if (h < 180) { r = 0; g = c; b = x }
  else if (h < 240) { r = 0; g = x; b = c }
  else if (h < 300) { r = x; g = 0; b = c }
  else { r = c; g = 0; b = x }
  return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)]
}

function draw() {
  const fadeAlpha = Math.min(0.9, 0.045 * params.fade + 0.01)
  ctx.fillStyle = bgFillColor(fadeAlpha)
  ctx.fillRect(0, 0, W, H)

  pointer.x += (pointer.targetX - pointer.x) * 0.06
  pointer.y += (pointer.targetY - pointer.y) * 0.06

  const cx = W / 2, cy = H / 2
  const baseHue = params.cycle ? hueRotate : params.hue

  // Horizontal mouse position steers flow speed & direction: dead
  // center = normal speed, cursor toward the right edge speeds the
  // flow up, toward the left edge slows it down (and can reverse it).
  let horizSteer = 0
  if (params.mouseInteract && pointer.active) {
    horizSteer = (pointer.x - cx) / cx // -1 (left edge) .. 1 (right edge)
  }
  const speedFactor = 1 + horizSteer * params.mouseSteer

  ctx.globalCompositeOperation = 'lighter'

  const spread = Math.min(W, H) * 0.34 * params.amp
  const n = strands.length
  const EXT = 0.08 // draw slightly past both edges so ends fade off-screen

  for (let i = 0; i < n; i++) {
    const s = strands[i]
    const localT = t * params.speed * s.speedMix

    let pullX = 0, pullY = 0
    if (pointer.active) {
      pullX = (pointer.x - cx) * 0.18
      pullY = (pointer.y - cy) * 0.18
    }

    const points = []
    const segments = 90
    for (let j = 0; j <= segments; j++) {
      const u = j / segments
      const x = -EXT * W + u * (1 + 2 * EXT) * W
      const wob1 = Math.sin(u * Math.PI * s.freq1 + s.phase1 + localT * 0.9)
      const wob2 = Math.sin(u * Math.PI * s.freq2 + s.phase2 - localT * 1.3) * 0.5 * params.turb
      const envelope = Math.sin(u * Math.PI)
      const y =
        cy +
        s.offset * spread * 1.7 +
        (wob1 + wob2) * spread * 0.55 * s.ampMix * envelope +
        pullY * envelope +
        Math.sin(u * Math.PI * 0.5) * pullX * 0.15
      points.push([x + pullX * envelope * 0.4, y])
    }

    const hue = baseHue + s.offset * 26
    const [r, g, b] = hueToRGB(hue, 78, 56 + s.offset * 8)
    const alpha = 0.55 * s.alphaMix
    const lw = 1.1 * params.width * s.widthMix

    ctx.lineWidth = lw
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctx.shadowBlur = 14 * params.glow
    ctx.shadowColor = `rgba(${r},${g},${b},0.9)`
    ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`

    ctx.beginPath()
    ctx.moveTo(points[0][0], points[0][1])
    for (let k = 1; k < points.length - 1; k++) {
      const [px, py] = points[k]
      const [nx, ny] = points[k + 1]
      const mx = (px + nx) / 2, my = (py + ny) / 2
      ctx.quadraticCurveTo(px, py, mx, my)
    }
    ctx.stroke()
  }

  ctx.shadowBlur = 0
  ctx.globalCompositeOperation = 'source-over'

  if (!reduceMotion) t += 0.011 * speedFactor
  if (params.cycle) hueRotate += 0.15

  rafId = requestAnimationFrame(draw)
}

// convert the configurable background color to an rgba string for the trail fade
function bgFillColor(alpha) {
  const hex = props.backgroundColor.replace('#', '')
  const bigint = parseInt(hex.length === 3
    ? hex.split('').map(c => c + c).join('')
    : hex, 16)
  const r = (bigint >> 16) & 255
  const g = (bigint >> 8) & 255
  const b = bigint & 255
  return `rgba(${r},${g},${b},${alpha})`
}

function onPointerDown(e) {
  dragging = true
  pointer.active = true
  const rect = rootEl.value.getBoundingClientRect()
  pointer.targetX = e.clientX - rect.left
  pointer.targetY = e.clientY - rect.top
}
function onPointerMove(e) {
  if (!params.mouseInteract) return
  const rect = rootEl.value.getBoundingClientRect()
  pointer.targetX = e.clientX - rect.left
  pointer.targetY = e.clientY - rect.top
  if (!dragging) pointer.active = true
}
function onPointerUp() { dragging = false }
function onPointerLeave() { pointer.active = false }

let resizeObserver = null

onMounted(() => {
  const canvas = canvasEl.value
  ctx = canvas.getContext('2d')
  resize()
  strands = buildStrands(Math.round(params.count))

  window.addEventListener('resize', resize)
  resizeObserver = new ResizeObserver(resize)
  resizeObserver.observe(rootEl.value)

  canvas.addEventListener('pointerdown', onPointerDown)
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointerleave', onPointerLeave)

  rafId = requestAnimationFrame(draw)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  window.removeEventListener('resize', resize)
  if (resizeObserver) resizeObserver.disconnect()
  const canvas = canvasEl.value
  if (canvas) canvas.removeEventListener('pointerdown', onPointerDown)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointerleave', onPointerLeave)
})

// keep external v-model style props in sync if the parent changes them
watch(() => props.count, v => { params.count = v; rebuildStrands() })
watch(() => props.controlsOpen, v => { panelOpen.value = v })
</script>

<style scoped>
.wave-bg-root {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}
/* Default mode: pins to the viewport so it always fills the screen
   no matter what parent it's mounted in. Disable via :fullscreen="false"
   if you want it scoped to a specific sized container instead. */
.wave-bg-root.wave-bg-fullscreen {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100vh;
  z-index: -1;
}
.wave-bg-canvas {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.wave-bg-toggle {
  position: absolute;
  top: 18px;
  right: 18px;
  z-index: 10;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: rgba(15, 13, 10, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  color: rgba(255, 255, 255, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  user-select: none;
  transition: background 0.15s ease, transform 0.15s ease;
}
.wave-bg-toggle:hover { background: rgba(30, 26, 20, 0.7); }
.wave-bg-toggle:active { transform: scale(0.94); }
.wave-bg-toggle svg { width: 18px; height: 18px; }

.wave-bg-panel {
  position: absolute;
  top: 18px;
  right: 18px;
  z-index: 9;
  width: 260px;
  background: rgba(15, 13, 10, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 18px 16px 14px;
  backdrop-filter: blur(14px);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.45);
  transform-origin: top right;
  transition: opacity 0.22s ease, transform 0.22s ease;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
}
.wave-bg-panel.hidden {
  opacity: 0;
  transform: scale(0.92) translateY(-6px);
  pointer-events: none;
}

.wave-bg-panel h1 {
  font-size: 13px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.92);
  margin: 2px 30px 14px 2px;
  font-weight: 600;
}

.wave-bg-panel .row { margin-bottom: 13px; }
.wave-bg-panel .row label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.55);
  margin-bottom: 6px;
  letter-spacing: 0.02em;
}
.wave-bg-panel .row label .val {
  color: rgba(255, 255, 255, 0.92);
  font-variant-numeric: tabular-nums;
}

.wave-bg-panel input[type='range'] {
  -webkit-appearance: none;
  appearance: none;
  width: 100%;
  height: 3px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.14);
  outline: none;
  cursor: pointer;
}
.wave-bg-panel input[type='range']::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #e8b64a;
  box-shadow: 0 0 6px rgba(232, 182, 74, 0.7);
  cursor: pointer;
  margin-top: -5px;
  border: 2px solid rgba(0, 0, 0, 0.3);
}
.wave-bg-panel input[type='range']::-moz-range-thumb {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #e8b64a;
  border: 2px solid rgba(0, 0, 0, 0.3);
  box-shadow: 0 0 6px rgba(232, 182, 74, 0.7);
  cursor: pointer;
}
.wave-bg-panel input[type='range']::-moz-range-track {
  height: 3px;
  background: rgba(255, 255, 255, 0.14);
  border-radius: 2px;
}

.wave-bg-panel .swatches {
  display: flex;
  gap: 7px;
  margin-top: 2px;
  flex-wrap: wrap;
}
.wave-bg-panel .swatch {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  cursor: pointer;
  border: 2px solid rgba(255, 255, 255, 0.15);
  transition: transform 0.12s ease, border-color 0.12s ease;
}
.wave-bg-panel .swatch:hover { transform: scale(1.12); }
.wave-bg-panel .swatch.active { border-color: #fff; }
.wave-bg-panel .swatch.cycle {
  background: conic-gradient(from 0deg, red, orange, yellow, lime, cyan, blue, magenta, red);
}

.wave-bg-panel .toggle-btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 11.5px;
  color: rgba(255, 255, 255, 0.55);
  margin-bottom: 2px;
  letter-spacing: 0.02em;
}
.wave-bg-panel .switch {
  width: 34px;
  height: 19px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.14);
  position: relative;
  cursor: pointer;
  transition: background 0.18s ease;
  flex-shrink: 0;
}
.wave-bg-panel .switch::after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  background: #eee;
  transition: left 0.18s ease;
}
.wave-bg-panel .switch.on { background: #e8b64a; }
.wave-bg-panel .switch.on::after { left: 17px; background: #1a1408; }

.wave-bg-panel .divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.08);
  margin: 14px 0 13px;
}
</style>