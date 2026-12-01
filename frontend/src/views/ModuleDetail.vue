<template>
  <div class="modules-container">
    <div class="header">
      <router-link to="/modules" class="back-link">← Back to Modules</router-link>
      <h1>{{ moduleInfo.title }}</h1>
      <p class="subtitle">{{ moduleInfo.subtitle }}</p>
    </div>
    
    <!-- Loading State -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Loading questions...</p>
    </div>

    <!-- Questions List -->
    <div v-else class="categories-list">
      <div v-for="category in questionCategories" :key="category.id" class="category-section">
        <h2 class="category-title">{{ category.title }}</h2>
        <p v-if="category.subtitle" class="category-subtitle">{{ category.subtitle }}</p>
        <div class="questions-grid">
          <div v-for="q in category.questions" :key="q.id" class="question-card" :class="{'expanded': expandedQ === q.id}">
            <div class="q-header" @click="toggleQ(q.id)">
              <div class="q-info">
                <span class="q-difficulty" :class="getDiffLabel(q.difficulty).toLowerCase()">{{ getDiffLabel(q.difficulty) }}</span>
                <span class="q-title">{{ q.title }}</span>
              </div>
              <ChevronDownIcon class="chevron" :class="{'rotate': expandedQ === q.id}" />
            </div>
            <div class="q-body" v-if="expandedQ === q.id">
              <p class="q-desc">{{ q.description }}</p>
              
              <div class="q-actions">
                <button class="btn btn-outline" @click="showModal('Hint', q.hint, false)">Show Hint</button>
                <button class="btn btn-outline" @click="showModal('Solution', q.solution, true)">Show Solution</button>
                <router-link :to="`/kata/${q.slug}`" class="btn btn-primary">Solve in Editor</router-link>
              </div>
            </div>
          </div>
        </div>
      </div>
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
import { ChevronDownIcon } from 'lucide-vue-next'
import { supabase } from '../supabase'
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

const questionCategories = computed(() => {
  if (route.params.id !== 'road-to-easy') {
    return [{
      id: 'all',
      title: `All Questions (${katas.value.length})`,
      subtitle: '',
      questions: katas.value
    }]
  }

  const easyQuestions = katas.value.filter((kata) => kata.difficulty >= 8)
  const mediumQuestions = katas.value.filter((kata) => kata.difficulty >= 5 && kata.difficulty < 8)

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

  const { data, error } = await supabase
    .from('katas')
    .select('*')
    .eq('module', route.params.id)
    .order('created_at', { ascending: true })
  
  if (error) {
    console.error('Error fetching katas:', error)
  } else {
    katas.value = data
  }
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
  padding: 40px;
  max-width: 1200px;
  margin: 0 auto;
  color: var(--text-main);
  min-height: 100%;
}
.header { margin-bottom: 40px; }
.back-link {
  color: var(--text-muted); text-decoration: none; display: inline-block; margin-bottom: 20px; font-weight: 500;
}
.back-link:hover { color: var(--accent-gold); }
.header h1 {
  font-size: 2.5rem; font-weight: 800; margin-bottom: 8px;
  background: linear-gradient(135deg, #fff, var(--text-muted));
  -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;
}
.subtitle { color: var(--text-muted); font-size: 1.1rem; }

.category-section { margin-bottom: 40px; }
.category-title {
  font-size: 1.5rem; font-weight: 600; margin-bottom: 20px;
  padding-bottom: 10px; border-bottom: 1px solid var(--border-color);
  color: var(--accent-gold);
}
.category-subtitle {
  color: var(--text-muted);
  font-size: 0.95rem;
  line-height: 1.6;
  margin: -8px 0 18px;
}

.questions-grid { display: flex; flex-direction: column; gap: 16px; }
.question-card {
  background: var(--bg-panel); border: 1px solid var(--border-color);
  border-radius: 12px; overflow: hidden; transition: all 0.3s ease;
}
.question-card:hover { border-color: rgba(250, 204, 21, 0.4); }
.question-card.expanded { border-color: var(--accent-gold); box-shadow: 0 4px 20px rgba(0,0,0,0.3); }

.q-header {
  padding: 20px; display: flex; justify-content: space-between; align-items: center;
  cursor: pointer; user-select: none;
}
.q-info { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.q-difficulty {
  font-size: 0.75rem; font-weight: 700; padding: 4px 8px; border-radius: 6px; text-transform: uppercase;
}
.q-difficulty.easy { background: rgba(34, 197, 94, 0.1); color: #4ade80; }
.q-difficulty.medium { background: rgba(234, 179, 8, 0.1); color: #facc15; }
.q-difficulty.hard { background: rgba(239, 68, 68, 0.1); color: #f87171; }
.q-title { font-size: 1.1rem; font-weight: 500; }
.chevron { width: 20px; height: 20px; color: var(--text-muted); transition: transform 0.3s ease; }
.chevron.rotate { transform: rotate(180deg); }

.q-body {
  padding: 0 20px 20px; border-top: 1px solid var(--border-color);
  background: rgba(0, 0, 0, 0.2);
}
.q-desc {
  padding: 20px 0; color: var(--text-muted); line-height: 1.6; white-space: pre-wrap;
}
.q-actions {
  display: flex; gap: 12px; padding-top: 10px;
}
.btn {
  padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s;
  text-decoration: none; display: inline-flex; align-items: center; justify-content: center;
}
.btn-outline {
  background: transparent; border: 1px solid var(--border-color); color: var(--text-main);
}
.btn-outline:hover { background: rgba(255, 255, 255, 0.05); }
.btn-primary {
  background: var(--accent-gold); color: #1e1e1e; border: none;
}
.btn-primary:hover { background: #facc15; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(250,204,21,0.2); }

.loading-state {
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  height: 40vh; gap: 16px; color: var(--text-muted);
}
.spinner {
  width: 40px; height: 40px; border: 3px solid var(--border-color);
  border-top-color: var(--accent-gold); border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
</style>
