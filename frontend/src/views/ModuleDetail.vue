<template>
  <div class="modules-container">
    <div class="header reveal">
      <router-link to="/modules" class="back-link">← Back to Modules</router-link>
      <h1>{{ moduleInfo.title }}</h1>
      <p class="subtitle">{{ moduleInfo.subtitle }}</p>
      <div class="header-stats">
        <span class="stat-pill">{{ katas.length }} problems</span>
        <span v-for="d in difficultyCounts" :key="d.label" class="stat-pill" :class="d.label.toLowerCase()">
          {{ d.count }} {{ d.label }}
        </span>
      </div>
    </div>

    <!-- Filter & search -->
    <div v-if="!loading && katas.length" class="toolbar reveal" style="animation-delay: 60ms">
      <div class="search-box">
        <SearchIcon class="search-icon" />
        <input v-model="search" type="search" placeholder="Search in this module..." aria-label="Search problems" />
      </div>
      <div class="chips">
        <button
          v-for="f in filters"
          :key="f"
          class="chip"
          :class="{ active: activeFilter === f }"
          @click="activeFilter = f"
        >{{ f }}</button>
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading questions...</p>
    </div>

    <div v-else-if="!katas.length" class="empty-state">
      <p>No problems in this module yet.</p>
      <router-link to="/modules" class="btn btn-outline">Back to Modules</router-link>
    </div>

    <!-- Questions List -->
    <div v-else class="categories-list">
      <div v-for="category in questionCategories" :key="category.id" class="category-section">
        <h2 class="category-title">{{ category.title }}</h2>
        <p v-if="category.subtitle" class="category-subtitle">{{ category.subtitle }}</p>
        <div class="questions-grid">
          <div
            v-for="(q, i) in category.questions"
            :key="q.id"
            class="question-card reveal"
            :style="{ animationDelay: Math.min(i, 10) * 30 + 'ms' }"
            :class="{ expanded: expandedQ === q.id }"
          >
            <button class="q-header" :aria-expanded="expandedQ === q.id" @click="toggleQ(q.id)">
              <span class="q-number">{{ i + 1 }}</span>
              <span class="q-info">
                <span class="q-title">{{ q.title }}</span>
                <span class="q-difficulty" :class="getDiffLabel(q.difficulty).toLowerCase()">{{ getDiffLabel(q.difficulty) }}</span>
              </span>
              <ChevronDownIcon class="chevron" :class="{ rotate: expandedQ === q.id }" />
            </button>
            <div class="q-collapse">
              <div class="q-collapse-inner">
                <div class="q-body">
                  <div class="q-desc" v-html="renderMarkdown(q.description)"></div>
                  <div class="q-actions">
                    <button class="btn btn-outline" @click="showModal('Hint', q.hint, false)">Hint</button>
                    <button class="btn btn-outline" @click="showModal('Solution', q.solution, true)">Solution</button>
                    <router-link :to="`/kata/${q.slug}`" class="btn btn-primary solve-btn">Solve in Editor</router-link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <p v-if="!questionCategories.length" class="empty-filter">No problems match your filter.</p>
    </div>

    <Modal
      :isOpen="modalState.isOpen"
      :title="modalState.title"
      :message="modalState.message"
      :isCode="modalState.isCode"
      @close="closeModal"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { ChevronDownIcon, SearchIcon } from 'lucide-vue-next'
import { marked } from 'marked'
import { getKatasByModule } from '../data/katas'
import Modal from '../components/Modal.vue'

const route = useRoute()
const katas = ref([])
const loading = ref(true)
const expandedQ = ref(null)

const moduleInfo = ref({ title: 'Module', subtitle: 'Module description' })

const getDiffLabel = (kyu) => {
  if (kyu >= 8) return 'Easy'
  if (kyu >= 5) return 'Medium'
  return 'Hard'
}

const search = ref('')
const activeFilter = ref('All')
const filters = ['All', 'Easy', 'Medium', 'Hard']

const difficultyCounts = computed(() =>
  ['Easy', 'Medium', 'Hard']
    .map((label) => ({ label, count: katas.value.filter((k) => getDiffLabel(k.difficulty) === label).length }))
    .filter((d) => d.count > 0)
)

const visibleKatas = computed(() => {
  const q = search.value.trim().toLowerCase()
  return katas.value.filter((k) =>
    (activeFilter.value === 'All' || getDiffLabel(k.difficulty) === activeFilter.value) &&
    (!q || k.title.toLowerCase().includes(q) || k.description.toLowerCase().includes(q))
  )
})

const renderMarkdown = (md) => marked.parse(md || '')

const questionCategories = computed(() => {
  if (route.params.id !== 'road-to-easy') {
    if (!visibleKatas.value.length) return []
    return [{
      id: 'all',
      title: `All Questions (${visibleKatas.value.length})`,
      subtitle: '',
      questions: visibleKatas.value
    }]
  }

  const easyQuestions = visibleKatas.value.filter((kata) => kata.difficulty >= 8)
  const mediumQuestions = visibleKatas.value.filter((kata) => kata.difficulty >= 5 && kata.difficulty < 8)

  return [
    {
      id: 'easy',
      title: `Easy (${easyQuestions.length})`,
      subtitle: 'Dasar Python, operasi sederhana, string, list, dan dictionary untuk membangun fondasi.',
      questions: easyQuestions
    },
    {
      id: 'medium',
      title: `Medium (${mediumQuestions.length})`,
      subtitle: 'Latihan transisi menuju level Easy Blind 75: loop, array scan, frequency map, pair sum, dan Two Sum.',
      questions: mediumQuestions
    }
  ].filter((category) => category.questions.length > 0)
})

const toggleQ = (id) => {
  expandedQ.value = expandedQ.value === id ? null : id
}

onMounted(async () => {
  const moduleId = route.params.id
  if (moduleId === 'blind-75') {
    moduleInfo.value = { title: 'Blind 75', subtitle: 'Curated list of top 75 LeetCode questions to ace your interviews.' }
  } else if (moduleId === 'road-to-easy') {
    moduleInfo.value = { title: 'Road to Easy', subtitle: 'Progressive Python exercises to take you from absolute beginner to solving Two Sum.' }
  } else if (moduleId === 'goto') {
    moduleInfo.value = { title: 'GoTo Interview Prep', subtitle: 'Real interview questions sourced from GoTo technical assessments.' }
  } else if (moduleId === 'grab') {
    moduleInfo.value = { title: 'Grab Interview Prep', subtitle: 'Real interview questions sourced from Grab technical assessments.' }
  } else if (moduleId === 'ibm') {
    moduleInfo.value = { title: 'IBM Interview Prep', subtitle: 'Real interview questions sourced from IBM technical assessments.' }
  }

  katas.value = getKatasByModule(moduleId)
  loading.value = false
})

const modalState = ref({
  isOpen: false,
  title: '',
  message: '',
  isCode: false
})

const showModal = (title, message, isCode = false) => {
  modalState.value = { isOpen: true, title, message, isCode }
}
const closeModal = () => {
  modalState.value.isOpen = false
}
</script>

<style scoped>
.modules-container {
  padding: 40px var(--page-pad);
  max-width: 1000px;
  margin: 0 auto;
  color: var(--text-main);
  min-height: 100%;
}
.header { margin-bottom: 28px; }
.back-link {
  color: var(--text-muted); text-decoration: none; display: inline-block; margin-bottom: 20px; font-weight: 500;
}
.back-link:hover { color: var(--accent-gold); }
.header h1 {
  font-size: clamp(1.7rem, 4vw, 2.5rem); font-weight: 800; margin: 0 0 8px; line-height: 1.15;
  background: linear-gradient(135deg, #fff, var(--text-muted));
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
}
.subtitle { color: var(--text-muted); font-size: 1.05rem; line-height: 1.55; margin: 0; }
.header-stats { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
.stat-pill {
  padding: 5px 12px; border-radius: 999px; font-size: 0.78rem; font-weight: 600;
  background: var(--bg-panel-light); border: 1px solid var(--border-color); color: var(--text-muted);
}
.stat-pill.easy { color: #4ade80; }
.stat-pill.medium { color: #facc15; }
.stat-pill.hard { color: #f87171; }

/* toolbar */
.toolbar {
  position: sticky; top: 0; z-index: 5;
  display: flex; gap: 12px; align-items: center; flex-wrap: wrap;
  padding: 12px 0; margin-bottom: 20px;
  background: linear-gradient(var(--bg-dark) 80%, transparent);
}
.search-box { position: relative; flex: 1; min-width: 220px; }
.search-icon {
  position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: var(--text-muted); pointer-events: none;
}
.search-box input {
  width: 100%; padding: 11px 12px 11px 38px; border-radius: var(--radius);
  border: 1px solid var(--border-color); background: var(--bg-panel); color: var(--text-main);
  font: inherit; font-size: 16px; outline: none; -webkit-appearance: none;
  transition: border-color 0.2s ease;
}
.search-box input:focus { border-color: var(--accent-gold); }
.chips { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; }
.chips::-webkit-scrollbar { display: none; }
.chip {
  flex-shrink: 0; padding: 8px 14px; border-radius: 999px; font: inherit; font-size: 0.82rem; font-weight: 600;
  border: 1px solid var(--border-color); background: var(--bg-panel); color: var(--text-muted); cursor: pointer;
  transition: all 0.2s ease;
}
.chip.active { color: var(--accent-gold); border-color: rgba(251, 192, 45, 0.5); background: rgba(251, 192, 45, 0.1); }

.category-section { margin-bottom: 36px; }
.category-title {
  font-size: 1.3rem; font-weight: 700; margin: 0 0 14px;
  padding-bottom: 10px; border-bottom: 1px solid var(--border-color);
  color: var(--accent-gold);
}
.category-subtitle {
  color: var(--text-muted);
  font-size: 0.92rem;
  line-height: 1.6;
  margin: -4px 0 16px;
}

.questions-grid { display: flex; flex-direction: column; gap: 10px; }
.question-card {
  background: var(--bg-panel); border: 1px solid var(--border-color);
  border-radius: var(--radius); overflow: hidden; transition: border-color 0.25s ease, box-shadow 0.25s ease;
}
.question-card:hover { border-color: rgba(250, 204, 21, 0.35); }
.question-card.expanded { border-color: var(--accent-gold); box-shadow: 0 6px 24px rgba(0,0,0,0.35); }

.q-header {
  width: 100%; padding: 16px 18px; display: flex; align-items: center; gap: 14px;
  background: none; border: none; color: inherit; font: inherit; text-align: left;
  cursor: pointer; user-select: none;
}
.q-number {
  width: 30px; height: 30px; flex-shrink: 0; border-radius: 9px;
  display: flex; align-items: center; justify-content: center;
  background: var(--bg-panel-light); color: var(--text-muted);
  font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; font-weight: 600;
  transition: all 0.25s ease;
}
.expanded .q-number { background: var(--accent-gold); color: #17130a; }
.q-info { flex: 1; min-width: 0; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.q-difficulty {
  font-size: 0.7rem; font-weight: 700; padding: 3px 8px; border-radius: 6px; text-transform: uppercase;
}
.q-difficulty.easy { background: rgba(34, 197, 94, 0.1); color: #4ade80; }
.q-difficulty.medium { background: rgba(234, 179, 8, 0.1); color: #facc15; }
.q-difficulty.hard { background: rgba(239, 68, 68, 0.1); color: #f87171; }
.q-title { font-size: 1.02rem; font-weight: 600; }
.chevron { width: 20px; height: 20px; flex-shrink: 0; color: var(--text-muted); transition: transform 0.3s var(--ease-out); }
.chevron.rotate { transform: rotate(180deg); color: var(--accent-gold); }

/* animasi buka-tutup halus */
.q-collapse { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 0.3s var(--ease-out); }
.expanded .q-collapse { grid-template-rows: 1fr; }
.q-collapse-inner { overflow: hidden; }
.q-body {
  padding: 0 18px 18px; border-top: 1px solid var(--border-color);
  background: rgba(0, 0, 0, 0.2);
}
.q-desc {
  padding: 16px 0 6px; color: var(--text-muted); line-height: 1.65; font-size: 0.93rem;
  overflow-wrap: anywhere;
}
.q-desc :deep(p) { margin: 0 0 12px; }
.q-desc :deep(h2), .q-desc :deep(h3) { font-size: 0.95rem; color: var(--text-main); margin: 16px 0 8px; }
.q-desc :deep(code) {
  font-family: 'JetBrains Mono', monospace; font-size: 0.85em; padding: 1px 5px; border-radius: 4px;
  background: var(--bg-panel-light); color: var(--text-main);
}
.q-desc :deep(pre) { padding: 12px; border-radius: 8px; background: var(--bg-dark); overflow-x: auto; }
.q-desc :deep(pre code) { background: none; padding: 0; }
.q-desc :deep(ul) { padding-left: 20px; margin: 0 0 12px; }
.q-actions { display: flex; gap: 10px; padding-top: 8px; flex-wrap: wrap; }

.loading-state, .empty-state {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  height: 40vh; gap: 16px; color: var(--text-muted);
}
.empty-filter { color: var(--text-muted); text-align: center; padding: 30px 0; }
.spinner {
  width: 40px; height: 40px; border: 3px solid var(--border-color);
  border-top-color: var(--accent-gold); border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

@media (max-width: 768px) {
  .modules-container { padding-top: 20px; }
  .back-link { display: none; } /* sudah ada tombol kembali di header atas */
  .subtitle { font-size: 0.93rem; }
  .toolbar { flex-direction: column; align-items: stretch; gap: 10px; }
  .search-box { min-width: 0; }
  .q-header { padding: 14px; gap: 12px; }
  .q-title { font-size: 0.95rem; }
  .q-body { padding: 0 14px 14px; }
  .q-actions { display: grid; grid-template-columns: 1fr 1fr; }
  .solve-btn { grid-column: 1 / -1; }
}
</style>
