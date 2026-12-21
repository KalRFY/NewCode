<template>
  <div class="ln-wrap">
    <nav class="ln-island" :class="{ open, compact }" aria-label="Navigasi utama">
      <div class="ln-row">
        <a href="#top" class="ln-logo" @click.prevent="$emit('top')">
          <span class="ln-mark">N</span>
          <span class="ln-name">NewCode</span>
        </a>
        <div class="ln-seg" role="tablist">
          <button role="tab" :aria-selected="!open" :class="{ on: !open }" @click="open = false">Tentang</button>
          <button role="tab" :aria-selected="open" :class="{ on: open }" @click="open = true">Aplikasi</button>
        </div>
        <router-link to="/dojo" class="ln-cta">Masuk</router-link>
      </div>

      <transition name="ln-drop">
        <div v-if="open" class="ln-panel">
          <p class="ln-panel-text">Pindah ke halaman belajar NewCode:</p>
          <div class="ln-links">
            <router-link v-for="l in links" :key="l.to" :to="l.to" class="ln-link">
              <span class="ln-dot" :style="{ background: l.color, boxShadow: `0 0 10px ${l.color}` }"></span>
              <span>{{ l.label }}</span>
            </router-link>
          </div>
        </div>
      </transition>
    </nav>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({ compact: { type: Boolean, default: false } })
defineEmits(['top'])

const open = ref(false)
const links = [
  { to: '/dojo', label: 'Dojo Arena', color: '#FFD166' },
  { to: '/learn', label: 'Kursus', color: '#6FB1FF' },
  { to: '/modules', label: 'Modul soal', color: '#7EF0C0' },
  { to: '/profile', label: 'Profil', color: '#FF9DBA' }
]
</script>

<style scoped>
.ln-wrap {
  position: fixed;
  top: 16px;
  left: 0;
  right: 0;
  z-index: 50;
  display: flex;
  justify-content: center;
  padding: 0 12px;
  pointer-events: none;
}
.ln-island {
  pointer-events: auto;
  width: min(560px, 100%);
  padding: 7px;
  border-radius: 999px;
  background: rgba(10, 20, 60, 0.32);
  border: 1px solid rgba(255, 255, 255, 0.38);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  box-shadow: 0 16px 40px rgba(4, 20, 70, 0.25);
  color: #fff;
  transition:
    width 0.5s cubic-bezier(0.3, 1.35, 0.5, 1),
    border-radius 0.45s ease,
    padding 0.35s ease,
    background 0.35s ease;
}
.ln-island.compact { width: min(480px, 100%); background: rgba(6, 8, 20, 0.86); }
.ln-island.open { width: min(620px, 100%); border-radius: 30px; background: rgba(6, 8, 20, 0.86); }
.ln-row { display: flex; align-items: center; gap: 10px; }
.ln-logo { display: flex; align-items: center; gap: 9px; color: #fff; text-decoration: none; padding-right: 4px; }
.ln-mark {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  color: #0B3BA8;
  font-weight: 800;
  font-size: 18px;
}
.ln-name { font-weight: 700; font-size: 16px; letter-spacing: -0.01em; }
.ln-seg {
  margin-left: auto;
  display: flex;
  padding: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
}
.ln-seg button {
  min-height: 36px;
  padding: 0 16px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.25s ease, color 0.25s ease;
}
.ln-seg button.on { background: #fff; color: #0B2E6B; font-weight: 700; }
.ln-cta {
  padding: 10px 18px;
  border-radius: 999px;
  background: #fff;
  color: #0B2E6B;
  font-weight: 700;
  font-size: 14px;
  text-decoration: none;
  transition: transform 0.2s ease;
}
.ln-cta:hover { transform: scale(1.04); }
.ln-panel { padding: 14px 8px 6px; }
.ln-panel-text { margin: 0 0 10px; font-size: 13px; color: rgba(255, 255, 255, 0.7); }
.ln-links { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.ln-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 13px 14px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  transition: background 0.2s ease;
}
.ln-link:hover { background: rgba(255, 255, 255, 0.16); }
.ln-dot { width: 9px; height: 9px; border-radius: 50%; flex-shrink: 0; }
.ln-drop-enter-active { transition: opacity 0.3s ease 0.08s, transform 0.35s cubic-bezier(0.3, 1.35, 0.5, 1) 0.05s; }
.ln-drop-leave-active { transition: opacity 0.15s ease; }
.ln-drop-enter-from { opacity: 0; transform: translateY(-8px) scale(0.98); }
.ln-drop-leave-to { opacity: 0; }

@media (max-width: 560px) {
  .ln-wrap { top: 10px; }
  .ln-name { display: none; }
  .ln-seg button { padding: 0 12px; font-size: 13px; }
  .ln-cta { padding: 9px 14px; font-size: 13px; }
  .ln-island.open { background: rgba(6, 8, 20, 0.96); }
}
@media (prefers-reduced-motion: reduce) {
  .ln-island, .ln-drop-enter-active { transition: none; }
}
</style>
