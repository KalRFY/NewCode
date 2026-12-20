<template>
  <div class="ink-cloud" aria-hidden="true">
    <img :src="`/landing/cloud-${name}.webp`" alt="" decoding="async" @load="$emit('load')" />
    <svg v-if="lines" :viewBox="`0 0 ${lines.w} ${lines.h}`" class="ink-lines">
      <g filter="url(#ink-boil)">
        <path v-for="(d, i) in lines.outline" :key="'o' + i" class="ink-o" :d="d" />
        <path v-for="(d, i) in lines.curls" :key="'c' + i" class="ink-c" :d="d" />
      </g>
    </svg>
  </div>
</template>

<script setup>
// Awan 2D bergaya anime: gambar berbayang + garis tinta hitam (garis luar tebal, lengkungan dalam tipis).
import { ref } from 'vue'

const props = defineProps({ name: { type: String, required: true } })
defineEmits(['load'])

const cache = (globalThis.__inkCloudCache ||= new Map())
const lines = ref(null)

const load = () => {
  if (!cache.has(props.name)) {
    cache.set(props.name, fetch(`/landing/lines/cloud-${props.name}.json`).then((r) => r.json()).catch(() => null))
  }
  cache.get(props.name).then((d) => { lines.value = d })
}
load()
</script>

<style scoped>
.ink-cloud { position: relative; }
.ink-cloud img { display: block; width: 100%; height: auto; }
.ink-lines { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.ink-o, .ink-c { fill: none; stroke: var(--ink, #0E1020); stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
.ink-o { stroke-width: var(--ink-w, 2.6px); }
.ink-c { stroke-width: calc(var(--ink-w, 2.6px) * 0.55); opacity: 0.8; }
</style>
