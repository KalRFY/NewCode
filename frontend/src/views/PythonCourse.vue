<template>
  <div class="python-course-page">
    <!-- Fixed Sidebar Navigation -->
    <aside class="course-sidebar">
      <div class="sidebar-header">
        <router-link to="/learn" class="back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
          Back
        </router-link>
        <div class="brand-row">
          <div class="course-mark">Py</div>
          <div class="brand-text">
            <h1>Python</h1>
            <span class="brand-sub">Fundamentals</span>
          </div>
        </div>
      </div>

      <!-- Circular Progress -->
      <div class="progress-ring-box">
        <svg class="progress-ring" width="80" height="80" viewBox="0 0 80 80">
          <circle class="ring-bg" cx="40" cy="40" r="34" />
          <circle
            class="ring-fill"
            cx="40" cy="40" r="34"
            :stroke-dasharray="ringCircumference"
            :stroke-dashoffset="ringOffset"
          />
        </svg>
        <div class="ring-label">
          <strong>{{ answeredCount }}</strong>
          <span>/ {{ totalQuestions }}</span>
        </div>
      </div>

      <!-- Progress bar ringkas (khusus mobile) -->
      <div class="mobile-progress">
        <div class="mp-track"><div class="mp-fill" :style="{ width: progressPercent + '%' }"></div></div>
        <span class="mp-label">{{ answeredCount }}/{{ totalQuestions }}</span>
      </div>

      <!-- Module Navigation -->
      <nav class="lesson-nav" aria-label="Python lessons">
        <a
          v-for="(lesson, idx) in pythonLessons"
          :key="lesson.id"
          :href="`#${lesson.id}`"
          class="lesson-link"
          :class="{ active: activeModule === lesson.id, completed: isModuleCompleted(lesson) }"
          @click.prevent="openModule(lesson.id)"
        >
          <span class="link-index">{{ idx + 1 }}</span>
          <span class="link-text">{{ lesson.title }}</span>
          <span class="link-status">
            <svg v-if="isModuleCompleted(lesson)" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
            <span v-else class="link-count">{{ lessonCompletedCount(lesson) }}/{{ lesson.quiz.length }}</span>
          </span>
        </a>
      </nav>
    </aside>

    <!-- Main Content -->
    <main class="course-main">
      <!-- Hero Banner -->
      <section class="hero-banner">
        <div class="hero-content">
          <div class="hero-badge">SCROLL OF KNOWLEDGE</div>
          <h2>Belajar Python lewat penjelasan singkat dan quiz kecil.</h2>
          <p>Baca konsepnya, lihat contoh kode, lalu jawab soal pilihan ganda di setiap modul. Progress tersimpan di browser.</p>
        </div>
        <div class="hero-stats">
          <div class="stat-card">
            <strong>{{ pythonLessons.length }}</strong>
            <span>Modules</span>
          </div>
          <div class="stat-card">
            <strong>{{ totalQuestions }}</strong>
            <span>Questions</span>
          </div>
          <div class="stat-card">
            <strong>{{ progressPercent }}%</strong>
            <span>Complete</span>
          </div>
        </div>
      </section>

      <!-- Lesson Sections -->
      <section
        v-for="lesson in pythonLessons"
        :id="lesson.id"
        :key="lesson.id"
        class="lesson-card"
      >
        <!-- Lesson Header (Clickable for Accordion) -->
        <div class="lesson-header" @click="toggleModule(lesson.id)" style="cursor: pointer;">
          <div class="lesson-header-left">
            <span class="lesson-eyebrow">{{ lesson.eyebrow }}</span>
            <div class="header-title-row" style="display: flex; align-items: center; gap: 12px;">
              <h2>{{ lesson.title }}</h2>
              <svg 
                class="accordion-icon" 
                :class="{ open: activeModule === lesson.id }"
                width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                style="transition: transform 0.2s; color: var(--text-muted);"
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
            <p>{{ lesson.summary }}</p>
          </div>
          <div class="lesson-progress-badge" :class="{ done: isModuleCompleted(lesson) }">
            <template v-if="isModuleCompleted(lesson)">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
              Complete
            </template>
            <template v-else>
              {{ lessonCompletedCount(lesson) }} / {{ lesson.quiz.length }}
            </template>
          </div>
        </div>

        <!-- Accordion Content -->
        <div class="lesson-content-wrapper" v-show="activeModule === lesson.id">

        <!-- Two-Column: Explanation + Code -->
        <div class="lesson-columns">
          <div class="explanation-panel">
            <div class="panel-label">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
              Penjelasan
            </div>
            <p class="explain-text">{{ lesson.explanation }}</p>
            <div class="key-points">
              <div class="key-point" v-for="(point, i) in lesson.keyPoints" :key="i">
                <span class="kp-dot"></span>
                <span>{{ point }}</span>
              </div>
            </div>
          </div>

          <div class="code-panel">
            <div class="code-toolbar">
              <span class="code-label">Python</span>
              <button class="copy-btn" @click="copyCode(lesson.codeExample)" :class="{ copied: copiedId === lesson.id }">
                {{ copiedId === lesson.id ? 'Copied!' : 'Copy' }}
              </button>
            </div>
            <pre class="code-content"><code>{{ lesson.codeExample }}</code></pre>
          </div>
        </div>

        <!-- Quiz Section -->
        <div class="quiz-block">
          <div class="quiz-block-header">
            <div class="quiz-block-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              Quiz
            </div>
            <span class="quiz-counter">{{ lessonCompletedCount(lesson) }} / {{ lesson.quiz.length }}</span>
          </div>

          <div class="quiz-grid">
            <div
              v-for="(question, qIdx) in lesson.quiz"
              :key="qIdx"
              class="quiz-item"
              :class="{ answered: answerFor(lesson.id, qIdx) !== undefined }"
            >
              <p class="q-text">
                <span class="q-num">{{ qIdx + 1 }}</span>
                {{ question.question }}
              </p>
              <div class="options-grid">
                <button
                  v-for="(option, oIdx) in question.options"
                  :key="oIdx"
                  class="option-btn"
                  :class="optionClass(lesson.id, qIdx, oIdx, question.answerIndex)"
                  @click="selectAnswer(lesson.id, qIdx, oIdx)"
                >
                  <span class="opt-letter">{{ optionLabel(oIdx) }}</span>
                  <span class="opt-text">{{ option }}</span>
                </button>
              </div>
              <div
                v-if="answerFor(lesson.id, qIdx) !== undefined"
                class="feedback-bar"
                :class="{ correct: isCorrect(lesson.id, qIdx, question.answerIndex) }"
              >
                <svg v-if="isCorrect(lesson.id, qIdx, question.answerIndex)" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                <svg v-else width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                {{ feedbackText(lesson.id, qIdx, question) }}
              </div>
            </div>
          </div>
        </div>
        </div> <!-- End Accordion Content -->
      </section>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { pythonLessons } from '../data/pythonLessons'

const storageKey = 'scroll-of-knowledge-python-answers'
const selectedAnswers = ref({})
const activeModule = ref(pythonLessons[0]?.id || '')
const copiedId = ref(null)

// Geser chip topik aktif ke tengah (tanpa mengganggu scroll halaman)
const centerActiveChip = () => {
  const nav = document.querySelector('.lesson-nav')
  const chip = nav?.querySelector('.lesson-link.active')
  if (!nav || !chip || nav.scrollWidth <= nav.clientWidth) return
  const navRect = nav.getBoundingClientRect()
  const chipRect = chip.getBoundingClientRect()
  nav.scrollTo({
    left: nav.scrollLeft + (chipRect.left - navRect.left) - (navRect.width - chipRect.width) / 2,
    behavior: 'smooth'
  })
}

// Buka modul dari navigasi: buka accordion lalu gulir ke modul tsb
const openModule = (id) => {
  activeModule.value = id
  nextTick(() => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    centerActiveChip()
  })
}

const toggleModule = (id) => {
  activeModule.value = activeModule.value === id ? '' : id
}

const totalQuestions = computed(() =>
  pythonLessons.reduce((total, lesson) => total + lesson.quiz.length, 0)
)

const answeredCount = computed(() => Object.keys(selectedAnswers.value).length)
const progressPercent = computed(() =>
  totalQuestions.value === 0 ? 0 : Math.round((answeredCount.value / totalQuestions.value) * 100)
)

// Circular progress ring
const ringCircumference = computed(() => 2 * Math.PI * 34)
const ringOffset = computed(() => {
  const pct = totalQuestions.value === 0 ? 0 : answeredCount.value / totalQuestions.value
  return ringCircumference.value * (1 - pct)
})

onMounted(() => {
  const saved = localStorage.getItem(storageKey)
  if (!saved) return
  try {
    selectedAnswers.value = JSON.parse(saved)
  } catch (error) {
    selectedAnswers.value = {}
  }
})

watch(
  selectedAnswers,
  (answers) => {
    localStorage.setItem(storageKey, JSON.stringify(answers))
  },
  { deep: true }
)

const answerKey = (lessonId, questionIndex) => `${lessonId}:${questionIndex}`

const answerFor = (lessonId, questionIndex) => {
  return selectedAnswers.value[answerKey(lessonId, questionIndex)]
}

const selectAnswer = (lessonId, questionIndex, optionIndex) => {
  selectedAnswers.value = {
    ...selectedAnswers.value,
    [answerKey(lessonId, questionIndex)]: optionIndex
  }
}

const isCorrect = (lessonId, questionIndex, answerIndex) => {
  return answerFor(lessonId, questionIndex) === answerIndex
}

const optionClass = (lessonId, questionIndex, optionIndex, answerIndex) => {
  const selected = answerFor(lessonId, questionIndex)
  if (selected === undefined) return ''
  if (optionIndex === answerIndex) return 'correct'
  if (optionIndex === selected) return 'incorrect'
  return 'muted'
}

const optionLabel = (index) => String.fromCharCode(65 + index)

const feedbackText = (lessonId, questionIndex, question) => {
  if (isCorrect(lessonId, questionIndex, question.answerIndex)) {
    return question.explanation
  }
  return `Belum tepat. ${question.explanation}`
}

const lessonCompletedCount = (lesson) => {
  return lesson.quiz.filter((_, index) => answerFor(lesson.id, index) !== undefined).length
}

const isModuleCompleted = (lesson) => {
  return lessonCompletedCount(lesson) === lesson.quiz.length
}

const copyCode = (code) => {
  navigator.clipboard.writeText(code)
  const lesson = pythonLessons.find(l => l.codeExample === code)
  if (lesson) {
    copiedId.value = lesson.id
    setTimeout(() => { copiedId.value = null }, 2000)
  }
}
</script>

<style scoped>
/* ============================================================
   LAYOUT — Full-height split: fixed sidebar + scrollable main
   ============================================================ */
.python-course-page {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  background: var(--bg-dark);
  color: var(--text-main);
  overflow: hidden;
}

/* ========== SIDEBAR ========== */
.course-sidebar {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 20px 16px;
  border-right: 1px solid var(--border-color);
  background: var(--bg-panel);
  overflow-y: auto;
  min-height: 0;
}

.sidebar-header {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
  transition: color 0.2s;
}
.back-link:hover { color: var(--accent-gold); }

.brand-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.course-mark {
  width: 44px; height: 44px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'JetBrains Mono', monospace;
  font-size: 1.1rem;
  font-weight: 700;
  background: linear-gradient(135deg, #3776ab 0%, #ffd43b 100%);
  text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
  flex-shrink: 0;
}

.brand-text h1 {
  margin: 0;
  font-size: 1.15rem;
  line-height: 1.2;
}

.brand-sub {
  color: var(--text-muted);
  font-size: 0.78rem;
  font-weight: 500;
}

/* ========== Circular Progress ========== */
.progress-ring-box {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: var(--bg-dark);
}

.progress-ring {
  flex-shrink: 0;
  transform: rotate(-90deg);
}

.ring-bg {
  fill: none;
  stroke: var(--bg-panel-light);
  stroke-width: 5;
}

.ring-fill {
  fill: none;
  stroke: var(--accent-gold);
  stroke-width: 5;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.5s ease;
}

.ring-label {
  display: flex;
  flex-direction: column;
}

.ring-label strong {
  font-size: 1.6rem;
  line-height: 1;
}

.ring-label span {
  color: var(--text-muted);
  font-size: 0.78rem;
  font-weight: 600;
}

/* ========== Module Nav ========== */
.lesson-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lesson-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  color: var(--text-main);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s;
}

.lesson-link:hover {
  background: var(--bg-hover);
}

.lesson-link.active {
  background: var(--accent-gold-glow);
  border-left: 3px solid var(--accent-gold);
}

.lesson-link.completed .link-index {
  background: var(--accent-green);
  color: #fff;
}

.link-index {
  width: 24px; height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: var(--bg-panel-light);
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 800;
  flex-shrink: 0;
}

.link-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.link-status {
  flex-shrink: 0;
}

.link-count {
  color: var(--text-muted);
  font-size: 0.72rem;
  font-weight: 700;
}

/* ========== MAIN CONTENT ========== */
.course-main {
  overflow-y: auto;
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-height: 0;
}

/* ========== Hero Banner ========== */
.hero-banner {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 24px;
  padding: 28px 32px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  background: linear-gradient(135deg, rgba(251,192,45,0.06) 0%, rgba(55,118,171,0.06) 100%);
  flex-shrink: 0;
}

.hero-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--accent-gold);
  color: #0c0c0e;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  margin-bottom: 8px;
}

.hero-content h2 {
  margin: 0 0 8px;
  font-size: 1.6rem;
  max-width: 560px;
  line-height: 1.35;
}

.hero-content p {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.6;
  max-width: 520px;
  font-size: 0.92rem;
}

.hero-stats {
  display: flex;
  gap: 12px;
  flex-shrink: 0;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 16px 20px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: var(--bg-panel);
  min-width: 80px;
}

.stat-card strong {
  font-size: 1.5rem;
  color: var(--accent-gold);
}

.stat-card span {
  font-size: 0.72rem;
  color: var(--text-muted);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

/* ========== Lesson Card ========== */
.lesson-card {
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  background: var(--bg-panel);
  overflow: hidden;
  scroll-margin-top: 20px;
  transition: border-color 0.2s;
  flex-shrink: 0;
}

.lesson-card:hover {
  border-color: var(--border-hover);
}

.lesson-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 24px 28px;
  border-bottom: 1px solid transparent;
  transition: background 0.2s;
}

.lesson-header:hover {
  background: var(--bg-hover);
}

.lesson-content-wrapper {
  border-top: 1px solid var(--border-color);
}

.accordion-icon.open {
  transform: rotate(180deg);
  color: var(--accent-gold) !important;
}

.lesson-eyebrow {
  display: inline-block;
  color: var(--accent-gold);
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 4px;
}

.lesson-header h2 {
  margin: 0 0 6px;
  font-size: 1.35rem;
}

.lesson-header-left p {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.88rem;
  line-height: 1.55;
  max-width: 600px;
}

.lesson-progress-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--bg-dark);
  border: 1px solid var(--border-color);
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--text-muted);
  white-space: nowrap;
  flex-shrink: 0;
}

.lesson-progress-badge.done {
  background: rgba(16, 185, 129, 0.12);
  border-color: var(--accent-green);
  color: var(--accent-green);
}

/* ========== Two-Column: Explanation + Code ========== */
.lesson-columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 0.9fr);
  gap: 0;
}

.explanation-panel {
  padding: 24px 28px;
  border-right: 1px solid var(--border-color);
}

.panel-label {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  margin-bottom: 14px;
}

.explain-text {
  margin: 0 0 18px;
  color: var(--text-muted);
  line-height: 1.7;
  font-size: 0.9rem;
}

.key-points {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.key-point {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.88rem;
  color: var(--text-main);
  line-height: 1.55;
}

.kp-dot {
  width: 6px; height: 6px;
  border-radius: 999px;
  background: var(--accent-gold);
  flex-shrink: 0;
  margin-top: 7px;
}

/* ========== Code Panel ========== */
.code-panel {
  display: flex;
  flex-direction: column;
  background: #0a0a0c;
}

.code-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-color);
}

.code-label {
  flex: 1;
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.copy-btn {
  padding: 3px 10px;
  border-radius: 5px;
  border: 1px solid var(--border-color);
  background: transparent;
  color: var(--text-muted);
  font-size: 0.72rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s;
}
.copy-btn:hover {
  border-color: var(--accent-gold);
  color: var(--accent-gold);
}
.copy-btn.copied {
  border-color: var(--accent-green);
  color: var(--accent-green);
}

.code-content {
  margin: 0;
  padding: 18px 20px;
  overflow-x: auto;
  color: #e5e7eb;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.85rem;
  line-height: 1.7;
  flex: 1;
}

/* ========== Quiz Block ========== */
.quiz-block {
  border-top: 1px solid var(--border-color);
  padding: 24px 28px;
}

.quiz-block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 18px;
}

.quiz-block-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 800;
  font-size: 1rem;
}

.quiz-counter {
  color: var(--text-muted);
  font-size: 0.82rem;
  font-weight: 700;
}

.quiz-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 14px;
}

.quiz-item {
  padding: 18px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: var(--bg-dark);
  transition: border-color 0.2s;
}

.quiz-item.answered {
  border-color: var(--border-hover);
}

.q-text {
  margin: 0 0 14px;
  font-weight: 600;
  font-size: 0.92rem;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  line-height: 1.5;
}

.q-num {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px; height: 22px;
  border-radius: 6px;
  background: var(--accent-gold-glow);
  color: var(--accent-gold);
  font-size: 0.72rem;
  font-weight: 800;
  flex-shrink: 0;
}

.options-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.option-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 12px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-panel);
  color: var(--text-main);
  cursor: pointer;
  text-align: left;
  font-size: 0.84rem;
  transition: all 0.15s ease;
}

.option-btn:hover {
  border-color: var(--accent-gold);
  background: var(--accent-gold-glow);
}

.opt-letter {
  width: 22px; height: 22px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: var(--bg-panel-light);
  color: var(--accent-gold);
  font-size: 0.72rem;
  font-weight: 800;
  flex-shrink: 0;
}

.opt-text {
  flex: 1;
  min-width: 0;
}

.option-btn.correct {
  border-color: var(--accent-green);
  background: rgba(16, 185, 129, 0.1);
}
.option-btn.correct .opt-letter {
  background: var(--accent-green);
  color: #fff;
}

.option-btn.incorrect {
  border-color: var(--accent-red);
  background: rgba(239, 68, 68, 0.1);
}
.option-btn.incorrect .opt-letter {
  background: var(--accent-red);
  color: #fff;
}

.option-btn.muted {
  opacity: 0.45;
  pointer-events: none;
}

/* ========== Feedback Bar ========== */
.feedback-bar {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 12px;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 0.84rem;
  line-height: 1.55;
  background: rgba(239, 68, 68, 0.08);
  color: #fca5a5;
  border-left: 3px solid var(--accent-red);
}

.feedback-bar.correct {
  background: rgba(16, 185, 129, 0.08);
  color: #6ee7b7;
  border-left-color: var(--accent-green);
}

.feedback-bar svg {
  flex-shrink: 0;
  margin-top: 1px;
}

/* ========== Responsive ========== */
@media (max-width: 1024px) {
  .python-course-page {
    grid-template-columns: 220px minmax(0, 1fr);
  }

  .hero-banner {
    flex-direction: column;
    align-items: flex-start;
  }

  .hero-stats {
    width: 100%;
  }

  .stat-card {
    flex: 1;
  }

  .lesson-columns {
    grid-template-columns: 1fr;
  }

  .explanation-panel {
    border-right: none;
    border-bottom: 1px solid var(--border-color);
  }

  .quiz-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .python-course-page {
    grid-template-columns: 1fr;
  }

  .course-sidebar {
    display: none;
  }

  .course-main {
    padding: 20px;
  }

  .lesson-header {
    flex-direction: column;
    padding: 20px;
  }

  .quiz-block,
  .explanation-panel,
  .lesson-header {
    padding: 20px;
  }

  .options-grid {
    grid-template-columns: 1fr;
  }
}

.mobile-progress { display: none; }

@media (max-width: 768px) {
  .python-course-page {
    position: static;
    display: block;
    overflow: visible;
    min-height: 100%;
  }
  .course-sidebar {
    display: flex !important;
    position: sticky;
    top: 0;
    z-index: 20;
    padding: 10px 0 !important;
    gap: 10px !important;
    overflow: visible;
    border-right: none;
    border-bottom: 1px solid var(--border-color);
    background: var(--bg-panel);
  }
  .sidebar-header,
  .progress-ring-box { display: none; }
  .mobile-progress {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 var(--page-pad);
  }
  .mp-track {
    flex: 1;
    height: 6px;
    border-radius: 3px;
    background: var(--bg-panel-light);
    overflow: hidden;
  }
  .mp-fill {
    height: 100%;
    border-radius: 3px;
    background: linear-gradient(90deg, var(--accent-gold), var(--accent-green));
    transition: width 0.4s var(--ease-out);
  }
  .mp-label {
    font-family: 'JetBrains Mono', monospace;
    font-size: 0.75rem;
    color: var(--text-muted);
  }
  .lesson-nav {
    flex-direction: row;
    gap: 8px;
    overflow-x: auto;
    padding: 0 var(--page-pad);
    scrollbar-width: none;
  }
  .lesson-nav::-webkit-scrollbar { display: none; }
  .lesson-link {
    flex-shrink: 0;
    padding: 7px 12px 7px 7px;
    border-radius: 999px;
    border: 1px solid var(--border-color);
    background: var(--bg-panel-light);
    gap: 8px;
  }
  .lesson-link.active {
    border: 1px solid rgba(251, 192, 45, 0.6);
  }
  .link-index { border-radius: 50%; }
  .link-text { overflow: visible; }
  .course-main {
    overflow: visible;
    padding: 16px var(--page-pad) 24px !important;
    gap: 14px;
  }
  .hero-banner { padding: 18px !important; gap: 16px; }
  .hero-content h2 { font-size: 1.25rem; }
  .hero-content p { font-size: 0.88rem; }
  .stat-card { padding: 10px 6px !important; }
  .lesson-card { scroll-margin-top: 104px; }
  .lesson-header { padding: 16px !important; gap: 10px; }
  .lesson-header h2 { font-size: 1.1rem; }
  .quiz-block, .explanation-panel { padding: 16px !important; }
  .option-btn { min-height: 48px; }
}

@media (max-width: 1024px) {
  .lesson-columns { grid-template-columns: minmax(0, 1fr) !important; }
  .lesson-columns > * { min-width: 0; }
}
</style>
