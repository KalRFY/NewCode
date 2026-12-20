<template>
  <div
    class="fe-stage"
    :style="{ '--rx': tilt.x + 'deg', '--ry': tilt.y + 'deg' }"
  >
    <div class="fe-float">
      <div class="fe-scene">
        <!-- Jendela editor -->
        <div class="fe-window">
          <div class="fe-titlebar">
            <span class="fe-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <div class="fe-tabs" role="tablist" aria-label="File contoh">
              <button
                v-for="(f, i) in files"
                :key="f.name"
                role="tab"
                class="fe-tab"
                :class="{ active: i === active }"
                :aria-selected="i === active"
                @click="pick(i)"
              >
                <span class="fe-ext" :style="{ color: f.extColor }">{{ f.ext }}</span>{{ f.name }}
              </button>
            </div>
          </div>
          <div class="fe-body">
            <transition name="fe-code" mode="out-in">
              <div :key="active" class="fe-code">
                <div v-for="(line, n) in current.code" :key="n" class="fe-line">
                  <span class="fe-no">{{ n + 1 }}</span>
                  <span v-for="(tk, j) in line" :key="j" :style="{ color: tk.c }">{{ tk.t }}</span>
                </div>
              </div>
            </transition>
          </div>
          <div class="fe-terminal">
            <span class="fe-prompt">$</span> {{ current.cmd }}
            <span v-if="ran" class="fe-out" :style="{ color: current.outColor }">{{ current.out }}</span>
            <span v-else class="fe-caret" aria-hidden="true">▍</span>
          </div>
          <div class="fe-status">
            <span>{{ current.lang }}</span><span>{{ ran ? current.statusDone : 'Siap dijalankan' }}</span>
          </div>
        </div>

        <!-- Pil ala Dynamic Island: tombol jalankan → hasil -->
        <button class="fe-island" :class="{ done: ran, running }" @click="run" :aria-label="ran ? current.pill : 'Jalankan kode contoh'">
          <span class="fe-island-dot"></span>
          <span class="fe-island-text">{{ running ? 'Menjalankan…' : ran ? current.pill : 'Jalankan' }}</span>
        </button>

        <!-- Gelembung kaca -->
        <div class="fe-bubble fe-hint">
          <span class="fe-bubble-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2Z"/></svg>
          </span>
          <span><strong>Hint</strong><br />{{ current.hint }}</span>
        </div>
        <div class="fe-bubble fe-pass">
          <span class="fe-bubble-icon ok" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>
          </span>
          <span><strong>50 soal</strong><br />siap kamu taklukkan</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'

const props = defineProps({
  // Elemen yang gerakan mouse-nya memiringkan editor (default: window)
  tiltTarget: { type: Object, default: null }
})

const K = '#C3B1FF', F = '#FFD166', S = '#7EF0C0', N = '#FF9F8F', P = '#DDE3F5'
const L = (...p) => { const t = []; for (let i = 0; i < p.length; i += 2) t.push({ t: p[i], c: p[i + 1] }); return t }

const files = [
  {
    name: 'two_sum.py', ext: 'py', extColor: '#6FB1FF', lang: 'Python 3',
    cmd: 'newcode test two_sum.py', out: '✓ 3 tes lulus', outColor: S, pill: '3/3 tes lulus!', statusDone: 'Semua tes lulus',
    hint: 'Simpan angka yang sudah dilihat di dictionary.',
    code: [
      L('def', K, ' ', P, 'two_sum', F, '(nums, target):', P),
      L('    seen = {}', P),
      L('    for', K, ' i, n ', P, 'in', K, ' ', P, 'enumerate', F, '(nums):', P),
      L('        if', K, ' target - n ', P, 'in', K, ' seen:', P),
      L('            return', K, ' [seen[target - n], i]', P),
      L('        seen[n] = i', P)
    ]
  },
  {
    name: 'hello.js', ext: 'js', extColor: '#FFD166', lang: 'JavaScript',
    cmd: 'node hello.js', out: '1 2 Fizz 4 Buzz …', outColor: P, pill: 'Program berjalan!', statusDone: 'Selesai tanpa error',
    hint: 'Cek kelipatan 15 dulu, baru 3 dan 5.',
    code: [
      L('function', K, ' ', P, 'fizzBuzz', F, '(n) {', P),
      L('  for', K, ' (', P, 'let', K, ' i = ', P, '1', N, '; i <= n; i++) {', P),
      L('    if', K, ' (i % ', P, '15', N, ' === ', P, '0', N, ') console.', P, 'log', F, '(', P, '"FizzBuzz"', S, ')', P),
      L('    else', K, ' console.', P, 'log', F, '(i)', P),
      L('  }', P),
      L('}', P)
    ]
  },
  {
    name: 'server.js', ext: 'js', extColor: '#7EF0C0', lang: 'Node.js',
    cmd: 'node server.js', out: 'jalan di :3000', outColor: S, pill: 'Server aktif!', statusDone: 'Server berjalan',
    hint: 'res.end() mengirim jawaban ke browser.',
    code: [
      L('const', K, ' http = ', P, 'require', F, '(', P, '"http"', S, ')', P),
      L('', P),
      L('http.', P, 'createServer', F, '((req, res) => {', P),
      L('  res.', P, 'end', F, '(', P, '"Halo dari NewCode!"', S, ')', P),
      L('}).', P, 'listen', F, '(', P, '3000', N, ')', P)
    ]
  }
]

const active = ref(0)
const ran = ref(false)
const running = ref(false)
const current = computed(() => files[active.value])
let timer = null

const pick = (i) => { active.value = i; ran.value = false; running.value = false; clearTimeout(timer) }
const run = () => {
  if (running.value) return
  ran.value = false
  running.value = true
  timer = setTimeout(() => { running.value = false; ran.value = true }, 700)
}

// ===== Kemiringan mengikuti mouse =====
const tilt = reactive({ x: 6, y: -14 })
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const canHover = window.matchMedia('(hover: hover)').matches
const onMove = (e) => {
  const w = window.innerWidth, h = window.innerHeight
  tilt.x = 6 - (e.clientY / h - 0.5) * 10
  tilt.y = -14 + (e.clientX / w - 0.5) * 18
}
onMounted(() => {
  if (!reduce && canHover) (props.tiltTarget || window).addEventListener('pointermove', onMove, { passive: true })
})
onBeforeUnmount(() => {
  (props.tiltTarget || window).removeEventListener('pointermove', onMove)
  clearTimeout(timer)
})
</script>

<style scoped>
.fe-stage {
  position: relative;
  width: 100%;
  aspect-ratio: 1.32;
  perspective: 1600px;
}
.fe-float {
  position: absolute;
  inset: 0;
  animation: fe-bob 6s ease-in-out infinite alternate;
}
.fe-scene {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
  transform: rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}
@keyframes fe-bob {
  from { transform: translateY(-10px); }
  to { transform: translateY(10px); }
}

/* ---- Window ---- */
.fe-window {
  position: absolute;
  left: 4%;
  top: 9%;
  width: 88%;
  height: 74%;
  display: flex;
  flex-direction: column;
  border-radius: 16px;
  background: #121834;
  border: 3px solid #0E1020;               /* garis tinta luar, gaya anime */
  box-shadow:
    0 2px 0 rgba(255, 255, 255, 0.08) inset,
    12px 14px 0 0 #0E1020,                  /* bayangan tinta tegas kanan-bawah */
    0 60px 100px rgba(4, 30, 90, 0.5);
  overflow: hidden;
  transform: translateZ(0);
}
.fe-titlebar {
  height: 42px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 14px;
  background: #0E1330;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}
.fe-dots { display: flex; gap: 7px; }
.fe-dots i { width: 11px; height: 11px; border-radius: 50%; background: #FF8A7A; }
.fe-dots i:nth-child(2) { background: #FFD166; }
.fe-dots i:nth-child(3) { background: #7EF0C0; }
.fe-tabs { display: flex; gap: 4px; overflow: hidden; }
.fe-tab {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  border: none;
  background: transparent;
  color: #93A0C8;
  font: inherit;
  font-size: 12.5px;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.2s ease, color 0.2s ease;
}
.fe-tab:hover { color: #fff; }
.fe-tab.active { background: #252D57; color: #fff; font-weight: 600; }
.fe-ext { font-family: 'JetBrains Mono', monospace; font-size: 10px; font-weight: 700; }
.fe-body { flex: 1; min-height: 0; padding: 16px 0; overflow: hidden; }
.fe-code { font-family: 'JetBrains Mono', monospace; font-size: clamp(11px, 1.05vw, 14.5px); line-height: 1.8; }
.fe-line { display: flex; white-space: pre; }
.fe-no { width: 44px; flex-shrink: 0; text-align: right; padding-right: 18px; color: #6F7BA6; }
.fe-terminal {
  padding: 11px 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  background: #0B1029;
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  color: #DDE3F5;
  white-space: nowrap;
  overflow: hidden;
}
.fe-prompt { color: #7EF0C0; }
.fe-out { margin-left: 10px; }
.fe-caret { color: #FFD166; animation: fe-blink 1.1s steps(1) infinite; }
@keyframes fe-blink { 50% { opacity: 0; } }
.fe-status {
  height: 24px;
  flex-shrink: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 14px;
  background: #2D6BFF;
  color: #fff;
  font-size: 11px;
  font-weight: 600;
}
.fe-code-enter-active, .fe-code-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.fe-code-enter-from { opacity: 0; transform: translateY(6px); }
.fe-code-leave-to { opacity: 0; }

/* ---- Dynamic island ---- */
.fe-island {
  position: absolute;
  left: 50%;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: 138px;
  padding: 13px 20px;
  border: 2.5px solid #0E1020;
  border-radius: 999px;
  background: #07080F;
  color: #fff;
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  transform: translateX(-50%) translateZ(110px);
  box-shadow: 0 18px 40px rgba(3, 10, 40, 0.45);
  transition: min-width 0.45s cubic-bezier(0.3, 1.45, 0.5, 1), padding 0.45s cubic-bezier(0.3, 1.45, 0.5, 1);
}
.fe-island:hover { min-width: 156px; }
.fe-island.done { min-width: 236px; padding: 13px 26px; }
.fe-island-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #FFD166;
  box-shadow: 0 0 10px #FFD166;
  transition: background 0.3s ease, box-shadow 0.3s ease;
}
.fe-island.running .fe-island-dot { animation: fe-pulse 0.6s ease-in-out infinite alternate; }
.fe-island.done .fe-island-dot { background: #7EF0C0; box-shadow: 0 0 12px #7EF0C0; }
@keyframes fe-pulse { to { transform: scale(1.5); opacity: 0.6; } }

/* ---- Gelembung kaca ---- */
.fe-bubble {
  position: absolute;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  max-width: 230px;
  padding: 12px 14px;
  border-radius: 18px;
  background: rgba(12, 34, 96, 0.55);
  border: 2.5px solid #0E1020;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  color: #fff;
  font-size: 13px;
  line-height: 1.45;
  box-shadow: 5px 6px 0 #0E1020, 0 20px 40px rgba(4, 30, 90, 0.25);
}
.fe-bubble strong { font-size: 14px; }
.fe-bubble-icon {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #FFD166;
  color: #3A2A00;
}
.fe-bubble-icon svg { width: 18px; height: 18px; }
.fe-bubble-icon.ok { background: #7EF0C0; color: #063B26; }
.fe-hint { right: -3%; top: 22%; transform: translateZ(150px); animation: fe-bob2 5s ease-in-out infinite alternate; }
.fe-pass { right: -3%; bottom: 0; transform: translateZ(120px); animation: fe-bob2 6.5s ease-in-out -2s infinite alternate; }
@keyframes fe-bob2 {
  from { translate: 0 -6px; }
  to { translate: 0 6px; }
}

@media (max-width: 768px) {
  .fe-stage { aspect-ratio: 1.12; }
  .fe-window { left: 0; width: 100%; height: 76%; top: 12%; }
  .fe-scene { transform: rotateX(8deg) rotateY(-8deg); }
  .fe-code { font-size: 10px; line-height: 1.7; }
  .fe-body { padding: 10px 0; }
  .fe-no { width: 28px; padding-right: 10px; }
  .fe-tab { padding: 5px 8px; font-size: 10.5px; }
  .fe-tab .fe-ext { display: none; }
  .fe-terminal { font-size: 10.5px; padding: 9px 12px; }
  .fe-hint { display: none; }
  .fe-pass { display: none; }
  .fe-island { font-size: 13px; padding: 11px 16px; min-width: 118px; }
  .fe-island.done { min-width: 190px; }
}

@media (prefers-reduced-motion: reduce) {
  .fe-float, .fe-hint, .fe-pass, .fe-caret { animation: none; }
}
</style>
