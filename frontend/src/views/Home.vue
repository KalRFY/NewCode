<template>
  <div class="home">
    <!-- Hero -->
    <section class="hero reveal">
      <div class="hero-glow"></div>
      <p class="eyebrow">
        <SparklesIcon class="eyebrow-icon" />
        {{ greeting }}
      </p>
      <h1>Train your coding skills, <span class="accent">one kata at a time.</span></h1>
      <p class="hero-sub">
        Short lessons, real interview problems, and an in-browser editor. Pick a challenge and start practicing.
      </p>
      <div class="hero-actions">
        <button class="btn btn-primary" @click="trainSuggested">
          <ZapIcon class="btn-icon" /> Start Training
        </button>
        <router-link to="/learn" class="btn btn-outline">
          <BookOpenIcon class="btn-icon" /> Browse Lessons
        </router-link>
      </div>
      <div class="hero-stats">
        <div class="stat">
          <strong>{{ katas.length }}</strong>
          <span>Problems</span>
        </div>
        <div class="stat">
          <strong>{{ moduleCount }}</strong>
          <span>Modules</span>
        </div>
        <div class="stat">
          <strong>{{ courses.length }}</strong>
          <span>Courses</span>
        </div>
      </div>
    </section>

    <div class="home-grid">
      <!-- Suggested challenge -->
      <section class="card challenge-card reveal" style="animation-delay: 60ms">
        <div class="card-head">
          <div class="title-with-icon">
            <TargetIcon class="head-icon gold" />
            <h2>Suggested Challenge</h2>
          </div>
          <span class="counter">{{ suggestedPosition }} / {{ filteredPool.length }}</span>
        </div>

        <div class="chips" role="tablist" aria-label="Focus">
          <button
            v-for="f in focusOptions"
            :key="f.id"
            class="chip"
            :class="{ active: selectedFocus === f.id }"
            @click="selectFocus(f.id)"
          >
            {{ f.label }}
          </button>
        </div>

        <transition name="swap" mode="out-in">
          <div v-if="suggestedKata" :key="suggestedKata.slug" class="challenge-body">
            <div class="challenge-meta">
              <span class="diff-badge" :class="difficultyLabel(suggestedKata.difficulty).toLowerCase()">
                {{ difficultyLabel(suggestedKata.difficulty) }}
              </span>
              <span class="module-tag">{{ moduleNames[suggestedKata.module] || suggestedKata.module }}</span>
            </div>
            <h3 class="challenge-title">{{ suggestedKata.title }}</h3>
            <p class="challenge-desc">{{ plainDescription(suggestedKata.description) }}</p>
          </div>
        </transition>

        <div class="challenge-actions">
          <button class="btn btn-primary" @click="trainSuggested">
            <ZapIcon class="btn-icon" /> Train
          </button>
          <button class="btn btn-outline" @click="skipSuggested">
            <SkipForwardIcon class="btn-icon" /> Skip
          </button>
        </div>
      </section>

      <!-- Search -->
      <section class="card search-card reveal" style="animation-delay: 120ms">
        <div class="card-head">
          <div class="title-with-icon">
            <SearchIcon class="head-icon blue" />
            <h2>Find a Problem</h2>
          </div>
        </div>
        <div class="search-box">
          <SearchIcon class="search-icon" />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Search e.g. two sum, string, array..."
            aria-label="Search problems"
          />
          <button v-if="searchQuery" class="clear-btn" aria-label="Clear search" @click="searchQuery = ''">
            <XIcon class="clear-icon" />
          </button>
        </div>

        <transition-group name="list" tag="ul" class="result-list">
          <li v-for="k in searchResults" :key="k.slug">
            <router-link :to="`/kata/${k.slug}`" class="result-item">
              <span class="diff-dot" :class="difficultyLabel(k.difficulty).toLowerCase()"></span>
              <span class="result-title">{{ k.title }}</span>
              <span class="result-module">{{ moduleNames[k.module] || k.module }}</span>
              <ChevronRightIcon class="result-arrow" />
            </router-link>
          </li>
        </transition-group>
        <p v-if="searchQuery && searchResults.length === 0" class="empty-text">
          No problems match "{{ searchQuery }}".
        </p>
        <p v-if="!searchQuery" class="hint-text">Showing a few to get you started.</p>
      </section>
    </div>

    <!-- Learning paths -->
    <section class="paths reveal" style="animation-delay: 180ms">
      <div class="section-head">
        <h2>Learning Paths</h2>
        <router-link to="/learn" class="see-all">See all <ArrowRightIcon class="see-all-icon" /></router-link>
      </div>
      <div class="path-grid">
        <router-link v-for="c in courses" :key="c.to" :to="c.to" class="path-card">
          <div class="path-icon" :class="c.cls">{{ c.mark }}</div>
          <div class="path-text">
            <h3>{{ c.title }}</h3>
            <p>{{ c.desc }}</p>
          </div>
          <ChevronRightIcon class="path-arrow" />
        </router-link>
      </div>
    </section>

    <!-- Modules -->
    <section class="paths reveal" style="animation-delay: 240ms">
      <div class="section-head">
        <h2>Practice Modules</h2>
        <router-link to="/modules" class="see-all">See all <ArrowRightIcon class="see-all-icon" /></router-link>
      </div>
      <div class="module-scroller">
        <router-link v-for="m in moduleCards" :key="m.id" :to="`/modules/${m.id}`" class="module-card">
          <span class="module-count">{{ m.count }}</span>
          <span class="module-label">problems</span>
          <h3>{{ m.name }}</h3>
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { katas } from '../data/katas'
import { userProfile, currentUser } from '../composables/useAuth'
import {
  TargetIcon, SearchIcon, ZapIcon, SkipForwardIcon, ArrowRightIcon,
  ChevronRightIcon, SparklesIcon, BookOpenIcon, XIcon
} from 'lucide-vue-next'

const router = useRouter()

const moduleNames = {
  'road-to-easy': 'Road to Easy',
  'blind-75': 'Blind 75',
  goto: 'GoTo',
  grab: 'Grab',
  ibm: 'IBM'
}

const courses = [
  { to: '/learn/python', mark: 'Py', cls: 'py', title: 'Python Course', desc: 'Lessons + quizzes, step by step' },
  { to: '/learn/python-basics', mark: 'Py', cls: 'py-alt', title: 'Python Basics', desc: 'Quick syntax cheatsheet' },
  { to: '/learn/javascript-basics', mark: 'JS', cls: 'js', title: 'JavaScript Basics', desc: 'Modern JS from the ground up' },
  { to: '/learn/nodejs-basics', mark: 'Nd', cls: 'node', title: 'Node.js Basics', desc: 'JavaScript on the server' }
]

const moduleCards = computed(() =>
  Object.entries(moduleNames).map(([id, name]) => ({
    id,
    name,
    count: katas.filter((k) => k.module === id).length
  }))
)
const moduleCount = computed(() => moduleCards.value.length)

// Sapaan sesuai waktu
const greeting = computed(() => {
  const h = new Date().getHours()
  const part = h < 11 ? 'Good morning' : h < 15 ? 'Good afternoon' : h < 19 ? 'Good evening' : 'Good night'
  const name = userProfile.value?.username || (currentUser.value ? 'warrior' : '')
  return name ? `${part}, ${name}` : `${part}! Ready to train?`
})

const difficultyLabel = (kyu) => {
  if (kyu >= 8) return 'Easy'
  if (kyu >= 5) return 'Medium'
  return 'Hard'
}

const plainDescription = (md) =>
  (md || '').replace(/[#*`>|_-]+/g, ' ').replace(/\s+/g, ' ').trim()

// ===== Suggested challenge =====
const focusOptions = [
  { id: 'all', label: 'All' },
  { id: 'road-to-easy', label: 'Beginner' },
  { id: 'blind-75', label: 'Blind 75' },
  { id: 'interview', label: 'Interview' }
]
const selectedFocus = ref('all')
const suggestedIndex = ref(0)

const filteredPool = computed(() => {
  if (selectedFocus.value === 'all') return katas
  if (selectedFocus.value === 'interview') return katas.filter((k) => ['goto', 'grab', 'ibm'].includes(k.module))
  return katas.filter((k) => k.module === selectedFocus.value)
})
const suggestedKata = computed(() => filteredPool.value[suggestedIndex.value] || null)
const suggestedPosition = computed(() => (filteredPool.value.length ? suggestedIndex.value + 1 : 0))

const selectFocus = (id) => {
  selectedFocus.value = id
  suggestedIndex.value = 0
}

const trainSuggested = () => {
  if (suggestedKata.value) router.push('/kata/' + suggestedKata.value.slug)
}

const skipSuggested = () => {
  if (!filteredPool.value.length) return
  suggestedIndex.value = (suggestedIndex.value + 1) % filteredPool.value.length
}

// ===== Search =====
const searchQuery = ref('')
const searchResults = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return katas.filter((k) => k.module === 'road-to-easy').slice(0, 5)
  return katas
    .filter((k) =>
      k.title.toLowerCase().includes(q) ||
      (moduleNames[k.module] || '').toLowerCase().includes(q) ||
      k.description.toLowerCase().includes(q)
    )
    .slice(0, 8)
})
</script>

<style scoped>
.home {
  padding: 32px var(--page-pad) 48px;
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

/* ===== Hero ===== */
.hero {
  position: relative;
  overflow: hidden;
  padding: 36px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--border-color);
  background:
    radial-gradient(120% 140% at 100% 0%, rgba(239, 68, 68, 0.16), transparent 55%),
    radial-gradient(90% 120% at 0% 100%, rgba(251, 192, 45, 0.10), transparent 60%),
    var(--bg-panel);
}
.hero-glow {
  position: absolute;
  width: 260px;
  height: 260px;
  right: -60px;
  top: -80px;
  background: radial-gradient(circle, rgba(251, 192, 45, 0.18), transparent 65%);
  filter: blur(10px);
  animation: float 8s ease-in-out infinite;
  pointer-events: none;
}
@keyframes float {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(-20px, 18px); }
}
.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(251, 192, 45, 0.1);
  border: 1px solid rgba(251, 192, 45, 0.25);
  color: var(--accent-gold);
  font-size: 0.8rem;
  font-weight: 600;
}
.eyebrow-icon { width: 14px; height: 14px; }
.hero h1 {
  margin: 0;
  font-size: clamp(1.7rem, 4vw, 2.6rem);
  line-height: 1.15;
  letter-spacing: -0.02em;
  max-width: 640px;
}
.accent {
  background: linear-gradient(90deg, var(--accent-gold), #fb923c);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hero-sub {
  margin: 14px 0 0;
  color: var(--text-muted);
  font-size: 1rem;
  line-height: 1.6;
  max-width: 560px;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}
.btn-icon { width: 16px; height: 16px; }
.hero-stats {
  display: flex;
  gap: 28px;
  margin-top: 28px;
  padding-top: 20px;
  border-top: 1px solid var(--border-color);
}
.stat { display: flex; flex-direction: column; gap: 2px; }
.stat strong { font-size: 1.5rem; font-weight: 800; }
.stat span { color: var(--text-muted); font-size: 0.8rem; }

/* ===== Cards ===== */
.home-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 20px;
}
.card {
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.title-with-icon { display: flex; align-items: center; gap: 10px; }
.title-with-icon h2 { margin: 0; font-size: 1.05rem; }
.head-icon { width: 20px; height: 20px; }
.gold { color: var(--accent-gold); }
.blue { color: var(--accent-blue); }
.counter {
  color: var(--text-muted);
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.8rem;
}

.chips {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  margin: 0 -2px;
  padding: 2px;
}
.chips::-webkit-scrollbar { display: none; }
.chip {
  flex-shrink: 0;
  padding: 7px 14px;
  border-radius: 999px;
  border: 1px solid var(--border-color);
  background: var(--bg-panel-light);
  color: var(--text-muted);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}
.chip:hover { color: var(--text-main); border-color: var(--border-hover); }
.chip.active {
  background: rgba(251, 192, 45, 0.12);
  border-color: rgba(251, 192, 45, 0.5);
  color: var(--accent-gold);
}

.challenge-body {
  flex: 1;
  padding: 18px;
  border-radius: var(--radius);
  background: var(--bg-dark);
  border: 1px solid var(--border-color);
  min-height: 170px;
}
.challenge-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.diff-badge {
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.diff-badge.easy { color: #34d399; background: rgba(16, 185, 129, 0.12); }
.diff-badge.medium { color: #fbbf24; background: rgba(251, 191, 36, 0.12); }
.diff-badge.hard { color: #f87171; background: rgba(248, 113, 113, 0.12); }
.module-tag {
  color: var(--text-muted);
  font-size: 0.78rem;
  font-weight: 600;
}
.challenge-title {
  margin: 12px 0 8px;
  font-size: 1.3rem;
  line-height: 1.3;
}
.challenge-desc {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.6;
  font-size: 0.92rem;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.challenge-actions {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 10px;
}

/* swap animation */
.swap-enter-active, .swap-leave-active { transition: opacity 0.2s ease, transform 0.2s var(--ease-out); }
.swap-enter-from { opacity: 0; transform: translateX(16px); }
.swap-leave-to { opacity: 0; transform: translateX(-16px); }

/* ===== Search ===== */
.search-box { position: relative; }
.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 17px;
  height: 17px;
  color: var(--text-muted);
  pointer-events: none;
}
.search-box input {
  width: 100%;
  padding: 13px 42px;
  border-radius: var(--radius);
  border: 1px solid var(--border-color);
  background: var(--bg-dark);
  color: var(--text-main);
  font: inherit;
  font-size: 16px;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
  -webkit-appearance: none;
}
.search-box input::-webkit-search-cancel-button { display: none; }
.search-box input:focus {
  border-color: var(--accent-blue);
  box-shadow: 0 0 0 3px var(--accent-blue-glow);
}
.clear-btn {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: none;
  background: var(--bg-panel-light);
  color: var(--text-muted);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.clear-icon { width: 15px; height: 15px; }

.result-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.result-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius);
  background: var(--bg-dark);
  border: 1px solid transparent;
  color: var(--text-main);
  text-decoration: none;
  transition: border-color 0.2s ease, background 0.2s ease;
}
.result-item:hover { border-color: var(--border-hover); background: var(--bg-panel-light); }
.result-item:active { transform: scale(0.99); }
.diff-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.diff-dot.easy { background: #34d399; }
.diff-dot.medium { background: #fbbf24; }
.diff-dot.hard { background: #f87171; }
.result-title {
  flex: 1;
  min-width: 0;
  font-weight: 600;
  font-size: 0.92rem;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.result-module { color: var(--text-muted); font-size: 0.75rem; flex-shrink: 0; }
.result-arrow { width: 16px; height: 16px; color: var(--text-muted); flex-shrink: 0; }
.empty-text, .hint-text { margin: 0; color: var(--text-muted); font-size: 0.85rem; }

.list-enter-active, .list-leave-active { transition: all 0.2s ease; }
.list-enter-from, .list-leave-to { opacity: 0; transform: translateY(6px); }
.list-leave-active { position: absolute; }

/* ===== Paths ===== */
.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 14px;
}
.section-head h2 { margin: 0; font-size: 1.15rem; }
.see-all {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--accent-gold);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
}
.see-all-icon { width: 14px; height: 14px; }
.path-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 250px), 1fr));
  gap: 12px;
}
.path-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px;
  border-radius: var(--radius);
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  text-decoration: none;
  transition: transform 0.2s var(--ease-out), border-color 0.2s ease;
}
.path-card:hover { transform: translateY(-2px); border-color: var(--border-hover); }
.path-card:active { transform: scale(0.98); }
.path-icon {
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
}
.py { background: linear-gradient(135deg, #3776ab, #ffd43b); color: #fff; }
.py-alt { background: linear-gradient(135deg, #1e3a8a, #3776ab); color: #ffd43b; }
.js { background: #f7df1e; color: #111; }
.node { background: linear-gradient(135deg, #3c873a, #6cc24a); color: #fff; }
.path-text { flex: 1; min-width: 0; }
.path-text h3 { margin: 0 0 3px; font-size: 0.98rem; }
.path-text p { margin: 0; color: var(--text-muted); font-size: 0.82rem; }
.path-arrow { width: 18px; height: 18px; color: var(--text-muted); }

.module-scroller {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px;
}
.module-card {
  display: flex;
  flex-direction: column;
  padding: 16px;
  border-radius: var(--radius);
  background: linear-gradient(160deg, var(--bg-panel-light), var(--bg-panel));
  border: 1px solid var(--border-color);
  color: var(--text-main);
  text-decoration: none;
  transition: transform 0.2s var(--ease-out), border-color 0.2s ease;
}
.module-card:hover { transform: translateY(-2px); border-color: rgba(251, 192, 45, 0.4); }
.module-card:active { transform: scale(0.98); }
.module-count { font-size: 1.6rem; font-weight: 800; color: var(--accent-gold); line-height: 1; }
.module-label { color: var(--text-muted); font-size: 0.72rem; margin-top: 4px; }
.module-card h3 { margin: 14px 0 0; font-size: 0.95rem; }

/* ===== Responsive ===== */
@media (max-width: 1024px) {
  .home-grid { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .home { padding-top: 16px; gap: 22px; }
  .hero { padding: 22px 18px; }
  .hero-sub { font-size: 0.93rem; }
  .hero-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .hero-actions .btn { padding: 10px 8px; font-size: 0.78rem; }
  .hero-stats { gap: 0; justify-content: space-between; }
  .stat { align-items: center; flex: 1; }
  .stat + .stat { border-left: 1px solid var(--border-color); }
  .stat strong { font-size: 1.3rem; }
  .card { padding: 16px; }
  .challenge-body { min-height: 0; padding: 14px; }
  .challenge-title { font-size: 1.15rem; }
  .challenge-desc { -webkit-line-clamp: 3; }

  /* Modul jadi carousel geser horizontal */
  .module-scroller {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    margin: 0 calc(-1 * var(--page-pad));
    padding: 0 var(--page-pad) 4px;
    scrollbar-width: none;
  }
  .module-scroller::-webkit-scrollbar { display: none; }
  .module-card {
    flex: 0 0 42%;
    scroll-snap-align: start;
  }
}
</style>
