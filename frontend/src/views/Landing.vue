<template>
  <div ref="scroller" class="landing" @scroll.passive="onScroll">
    <!-- ===== Langit tetap di belakang, warnanya berubah mengikuti scroll ===== -->
    <div class="sky" aria-hidden="true">
      <div class="sun-glow"></div>
      <div class="stars stars-s" :style="{ boxShadow: starsSmall }"></div>
      <div class="stars stars-m" :style="{ boxShadow: starsMedium }"></div>
      <div class="stars stars-l" :style="{ boxShadow: starsLarge }"></div>
      <img class="nebula" src="/landing/nebula.webp" alt="" loading="lazy" decoding="async" />
      <div class="shooting">
        <span v-for="n in 3" :key="n" class="shoot" :class="'shoot-' + n"></span>
      </div>
    </div>

    <!-- Garis tinta "bergetar" seperti animasi gambar tangan (dipakai semua awan) -->
    <svg class="defs" width="0" height="0" aria-hidden="true">
      <filter id="ink-boil" x="-4%" y="-4%" width="108%" height="108%">
        <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="2">
          <animate v-if="boil" attributeName="seed" values="2;5;8;11" dur="0.6s" calcMode="discrete" repeatCount="indefinite" />
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" scale="9" />
      </filter>
    </svg>

    <LandingNav :compact="scrolled" @top="toTop" />

    <main class="content">
      <!-- ================= HERO: langit siang ================= -->
      <!-- ================= TERBANG TURUN: kamera dari atas atap → depan dojo ================= -->
      <section id="top" ref="secFlight" class="sec flight" :class="{ 'is-mobile': isMobile }">
        <div class="flight-pin">
          <DojoWorld :progress="flightP" :mobile="isMobile" :reduce="reduce" />
          <div class="world-scrim" aria-hidden="true" :style="{ opacity: scrimOpacity }"></div>
          <div class="altimeter" aria-hidden="true" :class="{ on: flightP > (isMobile ? 0.5 : 0.3) }">
            <div class="alt-track"><i :style="{ top: Math.min(flightP / 0.9, 1) * 100 + '%' }"></i></div>
            <div class="alt-read"><strong>{{ altitudeText }}</strong><span>{{ flightP > 0.84 ? 'Tiba di dojo' : 'Turun ke dojo' }}</span></div>
          </div>
          <transition name="card">
            <div v-if="flightP > 0.84" class="dojo-card">
              <h2>Dojo Arena</h2>
              <p>Tempat latihan harianmu. Kerjakan kata dari yang ringan sampai level interview, langsung di browser.</p>
              <router-link to="/dojo" class="btn-white">Masuk dojo</router-link>
            </div>
          </transition>
        </div>

        <div class="hero">
        <div class="layer" aria-hidden="true">
          <div class="px" data-speed="0.25" style="left: 40%; top: 3%; width: 19%"><InkCloud name="a" class="bob slow" /></div>
          <div class="px" data-speed="0.4" style="right: 3%; top: 9%; width: 10%"><InkCloud name="small" class="bob" /></div>
          <div class="px" data-speed="0.15" style="left: -5%; top: 2%; width: 15%; opacity: 0.85"><InkCloud name="c" class="bob slower" /></div>
          <svg class="plane plane-1" viewBox="-2 -2 52 36"><path d="M2 16 46 2 30 30 22 20Z" fill="#fff"/><path d="M22 20 46 2 18 18Z" fill="#D6E8FF"/><path d="M2 16 46 2 30 30 22 20ZM22 20 46 2" fill="none" stroke="#0E1020" stroke-width="2.4" stroke-linejoin="round"/></svg>
          <svg class="plane plane-2" viewBox="-2 -2 52 36"><path d="M2 16 46 2 30 30 22 20Z" fill="#fff"/><path d="M22 20 46 2 18 18Z" fill="#D6E8FF"/><path d="M2 16 46 2 30 30 22 20ZM22 20 46 2" fill="none" stroke="#0E1020" stroke-width="2.6" stroke-linejoin="round"/></svg>
        </div>

        <div class="hero-grid">
          <div class="hero-copy">
            <span class="glass-pill"><span class="live-dot"></span>Gratis, tanpa install</span>
            <h1 class="hero-title">
              <span class="t-light">Belajar ngoding,</span>
              <span class="t-heavy">sampai lolos.</span>
            </h1>
            <p class="hero-sub">Dari baris kode pertama sampai interview GoTo, Grab, dan IBM. Semua latihannya langsung di browser.</p>
            <div class="hero-actions">
              <router-link to="/learn" class="btn-white">Mulai belajar
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </router-link>
              <a href="#cara" class="btn-play" @click.prevent="scrollToId('cara')">
                <span class="play-ring"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10l8-5Z" fill="currentColor"/></svg></span>
                Lihat cara kerjanya
              </a>
            </div>
            <ul class="glass-card features">
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2V5Z M8 7h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <span>4 kursus singkat</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <span>{{ katas.length }} soal latihan</span>
              </li>
              <li>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16v11H4zM9 8V5h6v3M4 13h16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
                <span>Persiapan interview</span>
              </li>
            </ul>
          </div>

          <div class="hero-stage">
            <InkCloud name="tower" class="tower bob slower" />
            <FloatingEditor class="editor" />
            <InkCloud name="b" class="tower-front bob slow" />
          </div>
        </div>

        </div>
        <div class="flight-tail" aria-hidden="true"></div>
      </section>

      <!-- ================= KURSUS: di atas lautan awan ================= -->
      <section id="kursus" ref="secCourses" class="sec courses">
        <InkCloud name="sea" class="sea" />
        <div class="layer" aria-hidden="true">
          <div class="px" data-speed="0.3" style="right: -4%; top: 8%; width: 24%"><InkCloud name="c" class="bob" /></div>
          <div class="px" data-speed="0.18" style="left: -5%; top: 64%; width: 22%; opacity: 0.85"><InkCloud name="a" class="bob slow" /></div>
        </div>
        <div class="wrap">
          <h2 class="sec-title" data-reveal>Pilih bahasa, lalu lepas landas.</h2>
          <p class="sec-sub" data-reveal>Tiap kursus berisi penjelasan singkat, contoh kode, dan kuis kecil. Pilih satu untuk melihat isinya.</p>
          <div class="course-tabs" role="tablist" data-reveal>
            <button
              v-for="(c, i) in courses"
              :key="c.name"
              role="tab"
              :aria-selected="i === courseIdx"
              class="course-tab"
              :class="{ on: i === courseIdx }"
              @click="courseIdx = i"
            >
              <span class="ln-dot" :style="{ background: c.color }"></span>{{ c.name }}
            </button>
          </div>
          <div class="course-panel glass-light" data-reveal>
            <transition name="swap" mode="out-in">
              <div :key="courseIdx" class="course-grid">
                <div class="course-info">
                  <h3>{{ course.name }}</h3>
                  <p>{{ course.desc }}</p>
                  <router-link :to="course.to" class="btn-dark">
                    <span class="ln-dot" :style="{ background: course.color, boxShadow: `0 0 10px ${course.color}` }"></span>{{ course.cta }}
                  </router-link>
                </div>
                <ol class="topic-list">
                  <li v-for="(t, i) in course.topics" :key="t"><span>{{ i + 1 }}</span>{{ t }}</li>
                </ol>
              </div>
            </transition>
          </div>
        </div>
      </section>

      <!-- ================= MODUL: rasi bintang saat senja ================= -->
      <section id="rasi" ref="secRasi" class="sec rasi">
        <div class="wrap">
          <h2 class="sec-title light" data-reveal>Ikuti rasi bintangnya.</h2>
          <p class="sec-sub light" data-reveal>Road to Easy dan Blind 75 jadi jalur utama. Setelah itu, pilih bintang perusahaan yang ingin kamu tuju.</p>
          <div class="constellation" data-reveal :style="{ height: isMobile ? '520px' : '420px' }">
            <svg class="c-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <line
                v-for="(l, i) in links"
                :key="i"
                :x1="l.a.x" :y1="l.a.y" :x2="l.b.x" :y2="l.b.y"
                vector-effect="non-scaling-stroke"
                :style="{ transitionDelay: 0.3 + i * 0.35 + 's' }"
              />
            </svg>
            <router-link
              v-for="(n, i) in nodes"
              :key="n.id"
              :to="`/modules/${n.id}`"
              class="c-node"
              :class="n.labelPos"
              :style="{ left: n.x + '%', top: n.y + '%', transitionDelay: 0.2 + i * 0.3 + 's' }"
            >
              <span class="c-star" :style="{ width: n.size + 'px', height: n.size + 'px' }"></span>
              <span class="c-label"><strong>{{ n.name }}</strong> {{ n.count }} soal</span>
            </router-link>
          </div>
        </div>
      </section>

      <!-- ================= HITUNG MUNDUR: malam ================= -->
      <section id="cara" ref="secCara" class="sec cara">
        <div class="wrap">
          <h2 class="sec-title light" data-reveal>Hitung mundur sebelum interview.</h2>
          <ol class="countdown" data-reveal>
            <li v-for="(s, i) in steps" :key="s.n" :style="{ '--c': s.color, transitionDelay: i * 0.25 + 's' }">
              <span class="cd-num">{{ s.n }}</span>
              <strong>{{ s.title }}</strong>
              <span class="cd-text">{{ s.text }}</span>
            </li>
            <li class="liftoff" style="transition-delay: 0.75s">
              <svg class="rocket" viewBox="0 0 64 96" aria-hidden="true">
                <g stroke="#0E1020" stroke-width="3" stroke-linejoin="round">
                  <path class="flame" d="M24 70c0 10 8 20 8 20s8-10 8-20Z" fill="#FF8A3D" />
                  <path d="M14 44 4 58l2 14 12-8M50 44l10 14-2 14-12-8" fill="#FF5C7A" />
                  <path d="M32 4c12 10 18 24 18 40l-8 22H22l-8-22C14 28 20 14 32 4Z" fill="#fff" />
                  <circle cx="32" cy="34" r="7" fill="#2D6BFF" />
                </g>
              </svg>
              <strong>Lepas landas</strong>
              <span class="cd-text">Kamu siap menghadapi interview.</span>
            </li>
          </ol>
        </div>
      </section>

      <!-- ================= LUAR ANGKASA ================= -->
      <section id="mulai" ref="secSpace" class="sec space">
        <div class="planet-system" aria-hidden="true">
          <div class="planet-glow"></div>
          <div class="ring ring-back"></div>
          <div class="planet"><div class="planet-bands"></div></div>
          <div class="ring ring-front"></div>
          <div class="moon"></div>
        </div>
        <div class="wrap space-wrap">
          <h2 class="space-title" data-reveal>Mau mulai dari mana?</h2>
          <p class="sec-sub light center" data-reveal>Pilih satu tujuan. Kamu bisa ganti kapan saja.</p>
          <div class="palette" data-reveal>
            <router-link v-for="o in options" :key="o.to + o.label" :to="o.to" class="palette-item">
              <span class="ln-dot" :style="{ background: o.color, boxShadow: `0 0 12px ${o.color}` }"></span>
              <span class="p-label">{{ o.label }}</span>
              <span class="p-meta">{{ o.meta }}</span>
            </router-link>
          </div>
          <router-link to="/dojo" class="btn-gold" data-reveal>Buka NewCode</router-link>
        </div>
        <footer class="foot">
          <span>© 2026 NewCode</span>
          <span class="foot-links">
            <router-link to="/learn">Kursus</router-link>
            <router-link to="/modules">Modul</router-link>
            <a href="#top" @click.prevent="toTop">Kembali ke langit</a>
          </span>
        </footer>
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import LandingNav from '../components/landing/LandingNav.vue'
import FloatingEditor from '../components/landing/FloatingEditor.vue'
import InkCloud from '../components/landing/InkCloud.vue'
import DojoWorld from '../components/landing/DojoWorld.vue'
import { katas } from '../data/katas'

const scroller = ref(null)
const secFlight = ref(null)
const flightP = ref(0)
const secCourses = ref(null)
const secRasi = ref(null)
const secCara = ref(null)
const secSpace = ref(null)
const scrolled = ref(false)

const mq = window.matchMedia('(max-width: 768px)')
const isMobile = ref(mq.matches)
const onMq = (e) => { isMobile.value = e.matches; measure() }
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
// garis bergetar hanya di layar besar: di HP dimatikan supaya hemat baterai
const boil = computed(() => !reduce && !isMobile.value)

// ketinggian turun dari 8.000 m ke 3.000 m mengikuti kamera
const altitudeText = computed(() => {
  const t = Math.min(flightP.value / 0.9, 1)
  const e = t * t * (3 - 2 * t)
  const m = Math.round((8000 - 5000 * e) / 50) * 50
  return m.toLocaleString('id-ID') + ' m'
})
const scrimOpacity = computed(() => 1 - Math.min(flightP.value / 0.3, 1))

// ---------- Data ----------
const count = (m) => katas.filter((k) => k.module === m).length
const courses = [
  { name: 'Python', color: '#6FB1FF', to: '/learn/python', cta: 'Buka kursus Python', desc: 'Bahasa paling ramah untuk pemula. Kursus bertahap dengan kuis di tiap topik, plus cheatsheet sintaks yang bisa dibuka kapan saja.', topics: ['Variabel', 'Kondisi', 'Perulangan', 'Fungsi', 'List & dictionary'] },
  { name: 'JavaScript', color: '#FFD166', to: '/learn/javascript-basics', cta: 'Buka JavaScript Basics', desc: 'Bahasa utama web. Mulai dari variabel dan fungsi sampai array dan async, dengan contoh yang bisa langsung dicoba.', topics: ['Variabel', 'Fungsi', 'Array', 'Objek', 'Async'] },
  { name: 'Node.js', color: '#7EF0C0', to: '/learn/nodejs-basics', cta: 'Buka Node.js Basics', desc: 'Jalankan JavaScript di luar browser: modul, membaca file, sampai membuat server dan API sederhana.', topics: ['Modul', 'File system', 'Server HTTP', 'API sederhana'] }
]
const courseIdx = ref(0)
const course = computed(() => courses[courseIdx.value])

const nodeDefs = [
  { id: 'road-to-easy', name: 'Road to Easy', d: [9, 74], m: [22, 88], size: 16, labelPos: 'below' },
  { id: 'blind-75', name: 'Blind 75', d: [37, 48], m: [52, 62], size: 22, labelPos: 'above' },
  { id: 'goto', name: 'GoTo', d: [78, 16], m: [20, 16], size: 13, labelPos: 'above' },
  { id: 'grab', name: 'Grab', d: [90, 52], m: [80, 10], size: 13, labelPos: 'below' },
  { id: 'ibm', name: 'IBM', d: [70, 82], m: [78, 38], size: 12, labelPos: 'below' }
]
const nodes = computed(() => nodeDefs.map((n) => {
  const [x, y] = isMobile.value ? n.m : n.d
  return { ...n, x, y, count: count(n.id) }
}))
const links = computed(() => {
  const N = nodes.value
  return [[0, 1], [1, 2], [1, 3], [1, 4]].map(([a, b]) => ({ a: N[a], b: N[b] }))
})

const steps = [
  { n: 3, title: 'Pilih materi', text: 'Python, JavaScript, atau Node.js.', color: '#6FB1FF' },
  { n: 2, title: 'Kerjakan soal', text: 'Tekan Test sampai semua tes lulus.', color: '#B9A3FF' },
  { n: 1, title: 'Latihan interview', text: 'Soal ala GoTo, Grab, dan IBM.', color: '#FF9DBA' }
]

const options = [
  { label: 'Belajar Python dari nol', meta: 'Kursus', to: '/learn/python', color: '#6FB1FF' },
  { label: 'Kerjakan soal Road to Easy', meta: `${count('road-to-easy')} soal`, to: '/modules/road-to-easy', color: '#7EF0C0' },
  { label: 'Siapkan interview GoTo, Grab, atau IBM', meta: `${count('goto') + count('grab') + count('ibm')} soal`, to: '/modules', color: '#FF9DBA' }
]

// ---------- Bintang (box-shadow, ringan) ----------
let seed = 9
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const makeStars = (n, color) => Array.from({ length: n }, () =>
  `${Math.round(rnd() * 2400)}px ${Math.round(rnd() * 1500)}px ${color}`).join(',')
const starsSmall = makeStars(220, '#fff')
const starsMedium = makeStars(70, '#FFF3D6')
const starsLarge = makeStars(22, '#ffffff')

// ---------- Warna langit mengikuti scroll ----------
const palettes = [
  ['#1782F2', '#3AA9FF', '#A4DEFF'], // siang terik
  ['#1277EA', '#3399F7', '#96D3FF'], // di atas awan
  ['#1E2A86', '#6A45B8', '#F0907E'], // senja
  ['#090D36', '#18125A', '#30206A'], // malam
  ['#02020B', '#070520', '#14082E']  // luar angkasa
]
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const pal = palettes.map((p) => p.map(hex))
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const smooth = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t) }

let starts = [0, 1, 2, 3, 4]
let parallax = []
let raf = 0

const measure = () => {
  const secs = [secFlight, secCourses, secRasi, secCara, secSpace].map((r) => r.value)
  if (secs.some((s) => !s)) return
  starts = secs.map((s) => s.offsetTop)
  parallax = [...scroller.value.querySelectorAll('[data-speed]')].map((el) => ({
    el, speed: parseFloat(el.dataset.speed), base: el.closest('section').offsetTop
  }))
  update()
}

const update = () => {
  raf = 0
  const el = scroller.value
  if (!el) return
  const st = el.scrollTop
  const vh = el.clientHeight
  const y = st + vh * 0.45
  let t = 0
  for (let i = 0; i < starts.length - 1; i++) {
    if (y >= starts[i]) t = i + Math.min((y - starts[i]) / (starts[i + 1] - starts[i]), 1)
  }
  const last = starts.length - 1
  t = Math.min(Math.max(t, 0), last)
  const i = Math.min(Math.floor(t), last - 1)
  const f = smooth(0.5, 1, t - i)
  const c = [0, 1, 2].map((k) => `rgb(${mix(pal[i][k], pal[i + 1][k], f).join(',')})`)
  const s = el.style
  s.setProperty('--sky-top', c[0])
  s.setProperty('--sky-mid', c[1])
  s.setProperty('--sky-bot', c[2])
  s.setProperty('--sun', (1 - smooth(0.7, 1.8, t)).toFixed(3))
  s.setProperty('--stars', smooth(1.6, 2.8, t).toFixed(3))
  s.setProperty('--nebula', smooth(2.8, 3.7, t).toFixed(3))
  // progres kamera di section terbang (0 = melihat atap dari atas, 1 = depan dojo)
  const fl = secFlight.value
  if (fl) {
    const span = Math.max(fl.offsetHeight - vh, 1)
    const p = Math.min(Math.max((st - fl.offsetTop) / span, 0), 1)
    if (Math.abs(p - flightP.value) > 0.0005) flightP.value = p
  }
  scrolled.value = st > 40
  if (!reduce) {
    for (const p of parallax) {
      const d = st - p.base
      if (Math.abs(d) < vh * 2) p.el.style.transform = `translate3d(0, ${(d * p.speed).toFixed(1)}px, 0)`
    }
  }
}
const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }

const scrollToId = (id) => {
  const target = scroller.value?.querySelector('#' + id)
  if (target) scroller.value.scrollTo({ top: target.offsetTop, behavior: reduce ? 'auto' : 'smooth' })
}
const toTop = () => scroller.value?.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })

// ---------- Muncul sekali saat terlihat ----------
let io = null
onMounted(async () => {
  await nextTick()
  measure()
  window.addEventListener('resize', measure, { passive: true })
  mq.addEventListener('change', onMq)
  io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
  }, { root: scroller.value, threshold: 0.2 })
  scroller.value.querySelectorAll('[data-reveal]').forEach((n) => io.observe(n))
  // gambar awan bisa mengubah tinggi section setelah dimuat
  scroller.value.querySelectorAll('img').forEach((img) => img.addEventListener('load', measure, { once: true }))
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', measure)
  mq.removeEventListener('change', onMq)
  io?.disconnect()
  cancelAnimationFrame(raf)
})
</script>

<style scoped>
/* ============ Dasar ============ */
.landing {
  --sky-top: #1782F2;
  --sky-mid: #3AA9FF;
  --sky-bot: #A4DEFF;
  --sun: 1;
  --stars: 0;
  --nebula: 0;
  position: fixed;
  inset: 0;
  overflow-y: auto;
  overflow-x: hidden;
  color: #fff;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  scroll-behavior: auto;
  -webkit-overflow-scrolling: touch;
}
.sky {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  background: linear-gradient(180deg, var(--sky-top) 0%, var(--sky-mid) 55%, var(--sky-bot) 100%);
  overflow: hidden;
}
.sun-glow {
  position: absolute;
  right: -10%;
  top: -25%;
  width: 70vmax;
  height: 70vmax;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 253, 240, 0.95) 0%, rgba(255, 246, 214, 0.6) 9%, rgba(200, 236, 255, 0.35) 28%, transparent 62%);
  opacity: var(--sun);
  animation: sun-breathe 8s ease-in-out infinite alternate;
}
@keyframes sun-breathe { to { transform: scale(1.06); } }
/* bayangan biru lembut di belakang teks hero supaya teks putih tetap terbaca di langit terang */
.hero::before {
  content: '';
  position: absolute;
  left: -10%;
  top: 0;
  width: 70%;
  height: 90%;
  background: radial-gradient(closest-side, rgba(0, 72, 190, 0.32), transparent);
  opacity: var(--sun);
  pointer-events: none;
  z-index: 1;
}
.sky::after { /* vinyet gelap di sudut atas, seperti referensi */
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(120% 80% at 50% 0%, transparent 55%, rgba(0, 10, 60, 0.35));
}
.stars { position: absolute; left: 0; top: 0; border-radius: 50%; opacity: var(--stars); }
.stars-s { width: 1px; height: 1px; }
.stars-m { width: 2px; height: 2px; animation: twinkle 4s ease-in-out infinite; }
.stars-l { width: 3px; height: 3px; filter: drop-shadow(0 0 4px #fff); animation: twinkle 6s ease-in-out -2s infinite; }
@keyframes twinkle { 50% { opacity: calc(var(--stars) * 0.35); } }
.nebula {
  position: absolute;
  left: 50%;
  top: 50%;
  width: max(1400px, 120vw);
  translate: -50% -50%;
  opacity: var(--nebula);
  mix-blend-mode: screen;
  animation: nebula-drift 40s ease-in-out infinite alternate;
}
@keyframes nebula-drift {
  from { transform: rotate(-4deg) scale(1); }
  to { transform: rotate(4deg) scale(1.12); }
}
.shooting { position: absolute; inset: 0; opacity: var(--nebula); }
.shoot {
  position: absolute;
  width: 160px;
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, #fff, transparent);
  transform: rotate(-28deg);
  opacity: 0;
  animation: shoot 9s ease-in infinite;
}
.shoot-1 { top: 12%; left: 70%; animation-delay: 1s; }
.shoot-2 { top: 30%; left: 40%; animation-delay: 4.5s; }
.shoot-3 { top: 8%; left: 25%; animation-delay: 7s; }
@keyframes shoot {
  0% { opacity: 0; translate: 0 0; }
  2% { opacity: 1; }
  10% { opacity: 0; translate: -420px 220px; }
  100% { opacity: 0; translate: -420px 220px; }
}

.content { position: relative; z-index: 1; }
.sec { position: relative; }
.wrap { position: relative; z-index: 2; max-width: 1200px; margin: 0 auto; padding: 0 40px; }
.layer { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
.px { position: absolute; will-change: transform; }
.px img, .sea img { display: block; width: 100%; height: auto; }
.bob { animation: bob 7s ease-in-out infinite alternate; }
.bob.slow { animation-duration: 9s; animation-delay: -3s; }
.bob.slower { animation-duration: 11s; animation-delay: -5s; }
@keyframes bob { from { transform: translateY(-9px); } to { transform: translateY(9px); } }

/* ============ Tombol & kaca ============ */
.glass-pill {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 9px 16px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.45);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  font-size: 14px;
  font-weight: 600;
}
.live-dot { width: 9px; height: 9px; border-radius: 50%; background: #6EF0B5; box-shadow: 0 0 10px #6EF0B5; animation: pulse 2s ease-in-out infinite; }
@keyframes pulse { 50% { box-shadow: 0 0 2px #6EF0B5; } }
.glass-card {
  background: rgba(255, 255, 255, 0.13);
  border: 1px solid rgba(255, 255, 255, 0.4);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-radius: 22px;
}
.glass-light {
  background: rgba(255, 255, 255, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 30px 70px rgba(4, 40, 120, 0.2);
}
.btn-white, .btn-dark, .btn-gold {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  border-radius: 999px;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.3s cubic-bezier(0.3, 1.4, 0.5, 1), padding 0.3s cubic-bezier(0.3, 1.4, 0.5, 1), box-shadow 0.3s ease;
}
.btn-white { padding: 16px 26px; background: #fff; color: #0B2E6B; font-size: 16px; box-shadow: 0 12px 30px rgba(3, 30, 100, 0.3); }
.btn-white svg { width: 18px; height: 18px; transition: transform 0.3s ease; }
.btn-white:hover { padding-right: 32px; transform: scale(1.03); }
.btn-white:hover svg { transform: translateX(3px); }
.btn-dark { align-self: flex-start; padding: 14px 24px 14px 18px; background: #07080F; color: #fff; font-size: 15px; }
.btn-dark:hover { padding-right: 30px; transform: scale(1.03); }
.btn-gold { padding: 18px 34px; background: #FFD166; color: #1A1405; font-size: 17px; box-shadow: 0 0 40px rgba(255, 209, 102, 0.35); }
.btn-gold:hover { transform: scale(1.05); box-shadow: 0 0 60px rgba(255, 209, 102, 0.55); }
.btn-play { display: inline-flex; align-items: center; gap: 12px; color: #fff; font-weight: 600; font-size: 15px; text-decoration: none; }
.play-ring {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.25s ease, transform 0.25s ease;
}
.play-ring svg { width: 18px; height: 18px; margin-left: 2px; }
.btn-play:hover .play-ring { background: rgba(255, 255, 255, 0.18); transform: scale(1.06); }
.ln-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }

/* ============ Hero ============ */
.hero { min-height: 100vh; min-height: 100dvh; padding-top: 110px; display: flex; flex-direction: column; }
.hero-grid {
  position: relative;
  z-index: 2;
  flex: 1;
  width: 100%;
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 40px;
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 24px;
  align-items: center;
}
.hero-copy { display: flex; flex-direction: column; gap: 24px; }
.hero-title { margin: 0; display: flex; flex-direction: column; letter-spacing: -0.03em; }
.t-light { font-weight: 300; text-shadow: 0 2px 16px rgba(0, 60, 160, 0.4); font-size: clamp(2.6rem, 5vw, 4.4rem); line-height: 1.05; }
.t-heavy {
  font-weight: 800;
  font-size: clamp(3.6rem, 8vw, 7.4rem);
  line-height: 0.95;
  text-transform: uppercase;
  background: linear-gradient(180deg, #ffffff 30%, #CFE6FF 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 4px 14px rgba(0, 70, 180, 0.35)) drop-shadow(0 0 30px rgba(255, 255, 255, 0.45));
}
.hero-sub { margin: 0; max-width: 470px; font-size: 18px; line-height: 1.6; font-weight: 500; color: #fff; text-shadow: 0 1px 2px rgba(0, 50, 140, 0.45), 0 2px 18px rgba(0, 50, 140, 0.45); }
.hero-actions { display: flex; align-items: center; gap: 22px; flex-wrap: wrap; }
.features { background: rgba(8, 40, 120, 0.3); list-style: none; margin: 6px 0 0; padding: 16px 8px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); max-width: 440px; }
.features li { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; font-size: 13px; font-weight: 600; padding: 0 6px; }
.features li + li { border-left: 1px solid rgba(255, 255, 255, 0.3); }
.features svg { width: 24px; height: 24px; }
.hero-stage { position: relative; align-self: start; margin-top: 10px; display: flex; align-items: flex-start; }
.tower { position: absolute; z-index: 0; width: 64%; right: -10%; top: -4%; pointer-events: none; }
.editor { position: relative; z-index: 2; width: 88%; margin-left: auto; }
.tower-front { position: absolute; z-index: 3; width: 34%; left: 0; bottom: 4%; pointer-events: none; }
.sea {
  position: relative;
  z-index: 3;
  width: 112%;
  margin: -9vw 0 -4vw -6%;
  pointer-events: none;
  /* lautan awan memudar ke langit, tanpa tepi bawah yang keras */
  -webkit-mask-image: linear-gradient(180deg, #000 55%, transparent 96%);
  mask-image: linear-gradient(180deg, #000 55%, transparent 96%);
}

/* ============ Terbang turun ke dojo (adegan 3D terkunci saat scroll) ============ */
.flight { z-index: 1; }
.flight-pin { position: sticky; top: 0; height: 100vh; height: 100dvh; overflow: hidden; z-index: 0; }
.hero { position: relative; z-index: 2; margin-top: -100vh; margin-top: -100dvh; }
.flight-tail { height: 160vh; }
.flight.is-mobile .flight-tail { height: 190vh; }
.world-scrim {
  position: absolute;
  inset: 0;
  pointer-events: none;
  /* bayangan biru di sisi teks supaya judul putih tetap terbaca di atas pemandangan */
  background:
    radial-gradient(60% 70% at 18% 45%, rgba(4, 40, 130, 0.5), transparent 70%),
    linear-gradient(180deg, rgba(4, 40, 130, 0.25), transparent 30%);
}
.altimeter {
  position: absolute;
  z-index: 3;
  left: 28px;
  top: 50%;
  height: 44vh;
  display: flex;
  gap: 12px;
  translate: 0 -50%;
  opacity: 0;
  transition: opacity 0.5s ease;
  pointer-events: none;
}
.altimeter.on { opacity: 1; }
.alt-track { position: relative; width: 6px; border-radius: 6px; background: rgba(255, 255, 255, 0.55); border: 2px solid #0E1020; }
.alt-track i { position: absolute; left: 50%; width: 18px; height: 18px; border-radius: 50%; background: #E0463C; border: 2.5px solid #0E1020; translate: -50% -50%; }
.alt-read {
  align-self: center;
  display: flex;
  flex-direction: column;
  padding: 8px 14px;
  border-radius: 16px;
  background: #fff;
  color: #0E1020;
  border: 2.5px solid #0E1020;
  box-shadow: 4px 5px 0 #0E1020;
  font-variant-numeric: tabular-nums;
}
.alt-read strong { font-size: 20px; font-weight: 800; letter-spacing: -0.01em; }
.alt-read span { font-size: 12px; font-weight: 600; color: #3A4466; }
.dojo-card {
  position: absolute;
  z-index: 4;
  right: max(40px, 5vw);
  top: 50%;
  width: 340px;
  translate: 0 -50%;
  padding: 26px;
  border-radius: 26px;
  background: rgba(10, 26, 86, 0.72);
  border: 2.5px solid #0E1020;
  box-shadow: 8px 10px 0 #0E1020, 0 30px 60px rgba(4, 30, 90, 0.3);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}
.dojo-card h2 { margin: 0 0 10px; font-size: 32px; font-weight: 800; letter-spacing: -0.02em; }
.dojo-card p { margin: 0 0 20px; font-size: 16px; line-height: 1.6; color: #E4EEFF; }
.dojo-card .btn-white { padding: 13px 22px; font-size: 15px; border: 2.5px solid #0E1020; box-shadow: 4px 5px 0 #0E1020; }
.card-enter-active, .card-leave-active { transition: opacity 0.45s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1); }
.card-enter-from, .card-leave-to { opacity: 0; transform: translateX(30px); }
.courses { z-index: 3; }
.courses > .sea { margin: -16vw 0 -4vw -6%; }

.plane { position: absolute; width: 34px; opacity: 0.95; filter: drop-shadow(0 4px 6px rgba(0, 30, 90, 0.2)); }
.plane-1 { top: 7%; left: -60px; animation: fly 28s linear infinite; }
.plane-2 { top: 13%; left: -60px; width: 22px; animation: fly 36s linear -14s infinite; }
@keyframes fly {
  0% { transform: translate(0, 0) rotate(-4deg); }
  25% { transform: translate(28vw, -30px) rotate(2deg); }
  50% { transform: translate(56vw, 10px) rotate(-3deg); }
  75% { transform: translate(84vw, -24px) rotate(3deg); }
  100% { transform: translate(115vw, 0) rotate(-2deg); }
}

/* ============ Section umum ============ */
.sec-title {
  margin: 0 0 14px;
  font-size: clamp(2.2rem, 4.6vw, 3.6rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.02;
  text-shadow: 0 2px 20px rgba(0, 20, 80, 0.3);
}
.sec-sub { margin: 0 0 34px; max-width: 560px; font-size: 18px; line-height: 1.6; font-weight: 500; color: #fff; text-shadow: 0 1px 2px rgba(0, 40, 120, 0.45), 0 2px 16px rgba(0, 40, 120, 0.4); }
.sec-sub.center { margin-left: auto; margin-right: auto; text-align: center; }
[data-reveal] { opacity: 0; transform: translateY(26px); transition: opacity 0.8s ease, transform 0.8s cubic-bezier(0.22, 1, 0.36, 1); }
[data-reveal].in { opacity: 1; transform: none; }

/* ============ Kursus ============ */
.courses { padding: 60px 0 160px; }
.course-tabs { display: flex; gap: 10px; margin-bottom: 18px; flex-wrap: wrap; }
.course-tab {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 12px 22px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #fff;
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.25s ease, color 0.25s ease, transform 0.3s cubic-bezier(0.3, 1.4, 0.5, 1);
}
.course-tab:hover { transform: scale(1.04); }
.course-tab.on { background: #07080F; border-color: #07080F; }
.course-panel { border-radius: 34px; padding: 38px; color: #0B2E6B; }
.course-grid { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 36px; }
.course-info { display: flex; flex-direction: column; gap: 16px; }
.course-info h3 { margin: 0; font-size: 42px; font-weight: 800; letter-spacing: -0.02em; }
.course-info p { margin: 0; font-size: 17px; line-height: 1.65; color: #24406E; }
.topic-list { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; }
.topic-list li { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 18px; background: rgba(255, 255, 255, 0.85); font-weight: 600; font-size: 15px; }
.topic-list span { width: 28px; height: 28px; flex-shrink: 0; border-radius: 50%; background: #0B2E6B; color: #fff; font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.swap-enter-active, .swap-leave-active { transition: opacity 0.2s ease, transform 0.25s ease; }
.swap-enter-from { opacity: 0; transform: translateX(14px); }
.swap-leave-to { opacity: 0; transform: translateX(-14px); }

/* ============ Rasi bintang ============ */
.rasi { padding: 120px 0 140px; }
.constellation { position: relative; margin-top: 10px; }
.c-lines { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.c-lines line {
  stroke: rgba(255, 233, 170, 0.75);
  stroke-width: 2;
  opacity: 0;
  transition: opacity 0.9s ease;
  filter: drop-shadow(0 0 4px rgba(255, 209, 102, 0.6));
}
.constellation.in .c-lines line { opacity: 1; }
.c-node {
  position: absolute;
  width: 0;
  height: 0;
  color: #fff;
  text-decoration: none;
  opacity: 0;
  transition: opacity 0.6s ease;
}
.constellation.in .c-node { opacity: 1; }
.c-star {
  position: absolute;
  left: 0;
  top: 0;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: #FFF6D8;
  box-shadow: 0 0 18px 6px rgba(255, 209, 102, 0.6), 0 0 50px 14px rgba(255, 160, 200, 0.25);
  animation: star-pulse 3s ease-in-out infinite;
}
@keyframes star-pulse { 50% { box-shadow: 0 0 10px 3px rgba(255, 209, 102, 0.5), 0 0 30px 8px rgba(255, 160, 200, 0.15); } }
.c-label {
  position: absolute;
  left: 0;
  transform: translateX(-50%);
  padding: 10px 16px;
  border-radius: 999px;
  background: rgba(7, 8, 15, 0.82);
  border: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 14px;
  color: #C9CDE6;
  white-space: nowrap;
  transition: scale 0.3s cubic-bezier(0.3, 1.4, 0.5, 1), background 0.2s ease;
}
.c-node.below .c-label { top: 20px; }
.c-node.above .c-label { bottom: 20px; }
.c-label strong { color: #fff; font-size: 16px; }
.c-node:hover .c-label, .c-node:focus-visible .c-label { scale: 1.08; background: #07080F; }

/* ============ Hitung mundur ============ */
.cara { padding: 120px 0 160px; }
.countdown { list-style: none; margin: 10px 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
.countdown li {
  padding: 28px;
  border-radius: 30px;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.14);
  display: flex;
  flex-direction: column;
  gap: 10px;
  opacity: 0.25;
  transform: scale(0.96);
  transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.3, 1.4, 0.5, 1), box-shadow 0.6s ease;
}
.countdown.in li { opacity: 1; transform: none; box-shadow: 0 0 0 1px var(--c, transparent) inset; }
.cd-num { font-size: 72px; font-weight: 800; line-height: 1; color: var(--c); text-shadow: 0 0 30px var(--c); }
.countdown strong { font-size: 19px; }
.cd-text { font-size: 15px; line-height: 1.55; color: #C7CAE6; }
.countdown .liftoff { background: #FFD166; color: #1A1405; border-color: #FFD166; }
.liftoff .cd-text { color: #4A3A10; }
.rocket { width: 54px; height: 80px; transition: transform 1.2s cubic-bezier(0.5, 0, 0.3, 1) 1.1s; }
.countdown.in .rocket { transform: translateY(-14px); }
.flame { transform-origin: 32px 70px; animation: flame 0.18s ease-in-out infinite alternate; }
@keyframes flame { to { transform: scaleY(0.75); } }

/* ============ Luar angkasa ============ */
.space { min-height: 110vh; padding: 200px 0 0; display: flex; flex-direction: column; overflow: hidden; }
.space-wrap { display: flex; flex-direction: column; align-items: center; text-align: center; flex: 1; }
.space-title {
  margin: 0 0 14px;
  font-size: clamp(2.8rem, 6vw, 5.2rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 0.95;
  background: linear-gradient(180deg, #fff 35%, #FFB8E0 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 0 30px rgba(255, 140, 220, 0.35));
}
.palette {
  width: 100%;
  max-width: 600px;
  margin: 6px 0 34px;
  padding: 10px;
  border-radius: 36px;
  background: rgba(5, 5, 14, 0.85);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 40px 100px rgba(0, 0, 0, 0.55), 0 0 60px rgba(160, 100, 255, 0.18);
  text-align: left;
}
.palette-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 17px 20px;
  border-radius: 28px;
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  font-size: 16px;
  transition: background 0.2s ease, padding 0.3s cubic-bezier(0.3, 1.4, 0.5, 1);
}
.palette-item:first-child, .palette-item:hover { background: rgba(255, 255, 255, 0.09); }
.palette-item:hover { padding-left: 26px; }
.p-label { flex: 1; }
.p-meta { font-size: 14px; color: #A9ADC8; font-weight: 500; }

.planet-system { position: absolute; right: 1%; top: -30px; width: 320px; height: 320px; z-index: 1; animation: bob 10s ease-in-out infinite alternate; }
.planet-glow { position: absolute; inset: -30%; border-radius: 50%; background: radial-gradient(circle, rgba(255, 120, 200, 0.35), rgba(120, 90, 255, 0.15) 45%, transparent 70%); animation: glow 6s ease-in-out infinite alternate; }
@keyframes glow { to { transform: scale(1.12); opacity: 0.7; } }
.planet {
  position: absolute;
  inset: 15%;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid #0E1020;
  background: radial-gradient(circle at 32% 28%, #FFE7A8 0%, #FF9DBA 38%, #9B5BFF 72%, #2A0F6B 100%);
  box-shadow: inset -30px -24px 60px rgba(20, 0, 60, 0.75), 0 0 60px rgba(255, 140, 220, 0.35);
}
.planet-bands {
  position: absolute;
  inset: -20%;
  background: repeating-linear-gradient(-18deg, transparent 0 22px, rgba(255, 255, 255, 0.10) 22px 34px, transparent 34px 60px);
  animation: bands 18s linear infinite;
  mix-blend-mode: overlay;
}
@keyframes bands { to { transform: translateX(120px); } }
.ring {
  position: absolute;
  left: -12%;
  right: -12%;
  top: 43%;
  height: 16%;
  border-radius: 50%;
  border: 6px solid rgba(255, 226, 170, 0.9);
  box-shadow: 0 0 0 2.5px #0E1020, inset 0 0 0 2.5px #0E1020, 0 0 20px rgba(255, 209, 140, 0.45);
  transform: rotate(-16deg);
}
.ring-back { clip-path: inset(0 0 50% 0); opacity: 0.55; }
.ring-front { clip-path: inset(50% 0 0 0); }
.moon {
  position: absolute;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 30%, #fff, #B9C3FF 60%, #5A61A8);
  border: 2.5px solid #0E1020;
  box-shadow: 0 0 14px rgba(200, 210, 255, 0.7);
  offset-path: path('M 20 230 A 160 52 -16 1 1 340 130 A 160 52 -16 1 1 20 230');
  animation: orbit 14s linear infinite;
}
@keyframes orbit { to { offset-distance: 100%; } }

.foot {
  position: relative;
  z-index: 2;
  max-width: 1200px;
  width: 100%;
  margin: 80px auto 0;
  padding: 26px 40px 32px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 14px;
  color: #A9ADC8;
}
.foot-links { display: flex; gap: 22px; }
.foot a { color: #C9CDE6; }

/* ============ HP ============ */
@media (max-width: 900px) {
  .hero-grid { grid-template-columns: 1fr; gap: 10px; padding: 0 18px; }
  .hero-stage { min-height: 0; }
  .countdown { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .course-grid { grid-template-columns: 1fr; gap: 22px; }
}
@media (max-width: 768px) {
  .wrap { padding: 0 18px; }
  .hero { padding-top: 84px; }
  .hero-copy { gap: 18px; }
  .hero-sub { font-size: 16px; }
  .hero-actions { gap: 16px; }
  .btn-white { padding: 14px 22px; font-size: 15px; }
  .play-ring { width: 44px; height: 44px; }
  .features { max-width: none; padding: 14px 4px; }
  .features li { font-size: 12px; }
  .hero-stage { margin-top: 30vh; }
  .plane-2 { display: none; }
  .plane-1 { top: 5%; }
  .tower { width: 92%; left: 4%; right: auto; top: auto; bottom: -12%; }
  .tower-front { width: 54%; left: -12%; bottom: -6%; }
  .sea { width: 160%; margin: -30vw 0 -10vw -30%; }
  .world-scrim { background: linear-gradient(180deg, rgba(4, 40, 130, 0.55), rgba(4, 40, 130, 0.25) 55%, transparent 80%); }
  .altimeter { left: 14px; top: 74px; height: auto; translate: none; }
  .alt-track { display: none; }
  .alt-read { flex-direction: row; align-items: baseline; gap: 8px; }
  .features { display: none; }
  .alt-read { padding: 6px 10px; }
  .alt-read strong { font-size: 16px; }
  .alt-read span { font-size: 11px; }
  .dojo-card { left: 14px; right: 14px; top: auto; bottom: 18px; width: auto; translate: none; padding: 20px; }
  .dojo-card h2 { font-size: 26px; }
  .dojo-card p { font-size: 14.5px; margin-bottom: 16px; }
  .card-enter-from, .card-leave-to { transform: translateY(30px); }
  .courses > .sea { margin: -30vw 0 -10vw -30%; }
  .courses { padding: 40px 0 110px; }
  .sec-sub { font-size: 16px; }
  .course-tab { padding: 11px 16px; font-size: 14px; flex: 1; justify-content: center; }
  .course-panel { padding: 22px; border-radius: 28px; }
  .course-info h3 { font-size: 32px; }
  .rasi, .cara { padding: 80px 0 100px; }
  .c-label { padding: 8px 12px; font-size: 13px; }
  .c-label strong { font-size: 14px; }
  .countdown { gap: 10px; }
  .countdown li { padding: 18px; border-radius: 24px; }
  .cd-num { font-size: 48px; }
  .countdown strong { font-size: 16px; }
  .cd-text { font-size: 13px; }
  .rocket { width: 40px; height: 60px; }
  .space { padding-top: 220px; }
  .planet-system { right: 50%; translate: 50% 0; top: 10px; width: 220px; height: 220px; }
  .moon { offset-path: path('M 12 140 A 98 32 -16 1 1 208 80 A 98 32 -16 1 1 12 140'); width: 18px; height: 18px; }
  .palette { border-radius: 30px; }
  .palette-item { padding: 15px 16px; font-size: 15px; }
  .p-meta { display: none; }
  .foot { padding: 22px 18px 28px; }
}

@media (prefers-reduced-motion: reduce) {
  .sun-glow, .bob, .plane, .stars-m, .stars-l, .nebula, .shoot, .planet-bands, .moon, .planet-glow, .planet-system, .live-dot, .flame, .c-star { animation: none; }
  .plane { display: none; }
  [data-reveal] { opacity: 1; transform: none; transition: none; }
  .c-lines line { opacity: 1; transition: none; }
  .c-node { opacity: 1; transition: none; }
  .countdown li { opacity: 1; transform: none; }
}
</style>
