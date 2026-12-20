<template>
  <div ref="box" class="dojo-world">
    <canvas v-if="!failed" ref="canvas" :class="{ ready }" aria-hidden="true"></canvas>
    <img
      v-else
      class="fallback"
      src="/landing/dojo-front.webp"
      width="1600"
      height="1000"
      alt="Dojo NewCode di pulau batu melayang, dengan gerbang torii merah, lentera batu, dan pohon sakura"
    />
  </div>
</template>

<script setup>
// Pembungkus adegan 3D. Three.js dimuat terpisah (hanya di landing page).
// Kalau perangkat tidak mendukung WebGL, tampil gambar dojo biasa.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  progress: { type: Number, default: 0 },
  mobile: { type: Boolean, default: false },
  reduce: { type: Boolean, default: false }
})

const box = ref(null)
const canvas = ref(null)
const ready = ref(false)
const failed = ref(false)
let world = null
let ro = null
let io = null
let visible = true

const onVisibility = () => world?.setActive(visible && !document.hidden)

const build = async () => {
  try {
    const { createDojoWorld } = await import('../../three/dojoWorld.js')
    if (!canvas.value) return
    world?.dispose()
    ready.value = false
    world = createDojoWorld(canvas.value, { mobile: props.mobile, reduce: props.reduce })
    world.onFirstFrame(() => { ready.value = true })
    const r = box.value.getBoundingClientRect()
    world.resize(r.width, r.height)
    world.jump(props.progress)
    onVisibility()
  } catch (e) {
    console.warn('Adegan 3D tidak bisa dimuat, memakai gambar biasa.', e)
    world = null
    failed.value = true
  }
}

onMounted(() => {
  build()
  ro = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect
    world?.resize(width, height)
  })
  ro.observe(box.value)
  io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    onVisibility()
  })
  io.observe(box.value)
  document.addEventListener('visibilitychange', onVisibility)
})

watch(() => props.progress, (p) => world?.setProgress(p))
// kamera HP dan desktop berbeda, jadi bangun ulang saat melewati batas ukuran
watch(() => props.mobile, () => { if (!failed.value) build() })

onBeforeUnmount(() => {
  ro?.disconnect()
  io?.disconnect()
  document.removeEventListener('visibilitychange', onVisibility)
  world?.dispose()
  world = null
})
</script>

<style scoped>
.dojo-world { position: absolute; inset: 0; overflow: hidden; background: linear-gradient(180deg, #2F86E8, #5FAEF5); }
canvas { display: block; width: 100%; height: 100%; opacity: 0; transition: opacity 0.8s ease; }
canvas.ready { opacity: 1; }
.fallback { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 40% 50%; }
</style>
