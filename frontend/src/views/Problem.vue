<template>
  <div class="problem-layout">
    <Modal :isOpen="modalState.isOpen" :title="modalState.title" :message="modalState.message"
      :isCode="modalState.isCode" @close="closeModal" />

    <!-- ===== Mobile: satu panel per tab + tombol aksi di bawah ===== -->
    <div v-if="isMobile" class="mobile-problem">
      <div class="m-tabs" role="tablist">
        <button
          v-for="t in mobileTabs"
          :key="t.id"
          class="m-tab"
          :class="{ active: mobileTab === t.id }"
          role="tab"
          @click="mobileTab = t.id"
        >
          {{ t.label }}
          <span v-if="t.id === 'output' && hasNewOutput" class="m-dot"></span>
        </button>
        <span class="m-tab-indicator" :style="indicatorStyle"></span>
      </div>

      <div class="m-panel">
        <transition name="m-fade" mode="out-in">
          <div v-if="mobileTab === 'problem'" key="problem" class="m-scroll">
            <h2 class="m-title">{{ kata.title }}</h2>
            <div class="markdown-content" v-html="renderedDescription"></div>
            <div class="m-help">
              <button class="btn btn-outline" @click="showHint">Hint</button>
              <button class="btn btn-outline" @click="showSolution">Solution</button>
              <button class="btn btn-primary" @click="mobileTab = 'code'">Start Coding →</button>
            </div>
          </div>

          <div v-else-if="mobileTab === 'code'" key="code" class="m-editor">
            <div class="editor-header">
              <span>Solution</span>
              <select class="select-lang" v-model="selectedLang">
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
              </select>
            </div>
            <div class="editor-container">
              <vue-monaco-editor v-model:value="code" :language="selectedLang" :options="MOBILE_EDITOR_OPTIONS" />
            </div>
          </div>

          <div v-else-if="mobileTab === 'tests'" key="tests" class="m-editor">
            <div class="editor-header"><span>Sample Tests</span></div>
            <div class="editor-container">
              <vue-monaco-editor v-model:value="tests" language="javascript" :options="MOBILE_EDITOR_OPTIONS" />
            </div>
          </div>

          <div v-else key="output" class="m-scroll">
            <div v-if="isRunning" class="m-running"><span class="m-spinner"></span> Running your code...</div>
            <pre v-else class="execution-output">{{ executionOutput || 'Tap Test to run your code and see the result here.' }}</pre>
          </div>
        </transition>
      </div>

      <div class="m-actions">
        <button class="btn btn-outline" :disabled="isRunning" @click="runTests">Test</button>
        <button class="btn btn-success" :disabled="isRunning" @click="attempt">Attempt</button>
      </div>
    </div>

    <!-- ===== Desktop: panel yang bisa di-resize ===== -->
    <splitpanes v-else class="default-theme theme-dark-splitpanes">
      <!-- Left Panel: Instructions -->
      <pane min-size="20" size="40">
        <div class="panel instructions-panel w-full h-full">
          <div class="panel-header">
            <div class="tabs">
              <button class="tab" :class="{ active: activeTab === 'instructions' }" @click="activeTab = 'instructions'">Instructions</button>
              <button class="tab" :class="{ active: activeTab === 'output' }" @click="activeTab = 'output'">Output</button>
            </div>
          </div>
          <div class="panel-content">
            <template v-if="activeTab === 'instructions'">
              <h2>{{ kata.title }}</h2>
              <div class="markdown-content" v-html="renderedDescription"></div>
              <div class="action-buttons">
                <button class="btn btn-outline" @click="showHint">Show Hint</button>
                <button class="btn btn-outline" @click="showSolution">View Solution</button>
              </div>
            </template>
            <template v-else>
              <pre class="execution-output">{{ executionOutput || 'Run your code to see the output here.' }}</pre>
            </template>
          </div>
        </div>
      </pane>

      <!-- Right Panel: Editor and Tests -->
      <pane min-size="20" size="60">
        <splitpanes horizontal>
          <pane min-size="20" size="60">
            <div class="panel editor-panel w-full h-full">
              <div class="editor-header">
                <span>Solution</span>
                <div class="actions">
                  <select class="select-lang" v-model="selectedLang">
                    <option value="javascript">JavaScript</option>
                    <option value="python">Python</option>
                  </select>
                </div>
              </div>
              <div class="editor-container">
                <vue-monaco-editor v-model:value="code" :language="selectedLang" :options="MONACO_EDITOR_OPTIONS" />
              </div>
            </div>
          </pane>

          <!-- Tests Section -->
          <pane min-size="10" size="40">
            <div class="panel tests-section w-full h-full">
              <div class="tests-header">
                <span>Sample Tests</span>
                <div class="tests-actions">
                  <button class="btn btn-outline" :disabled="isRunning" @click="runTests">TEST</button>
                  <button class="btn btn-success" :disabled="isRunning" @click="attempt">ATTEMPT</button>
                </div>
              </div>
              <div class="tests-editor-container">
                <vue-monaco-editor v-model:value="tests" language="javascript" :options="MONACO_EDITOR_OPTIONS" />
              </div>
            </div>
          </pane>
        </splitpanes>
      </pane>
    </splitpanes>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute } from 'vue-router'
import { VueMonacoEditor } from '@guolao/vue-monaco-editor'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import confetti from 'canvas-confetti'
import { marked } from 'marked'
import Modal from '../components/Modal.vue'
import { supabase } from '../supabase'
import { getKataBySlug } from '../data/katas'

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

// ===== Mobile layout =====
const mobileQuery = window.matchMedia('(max-width: 768px)')
const isMobile = ref(mobileQuery.matches)
const onMediaChange = (e) => { isMobile.value = e.matches }
mobileQuery.addEventListener('change', onMediaChange)
onBeforeUnmount(() => mobileQuery.removeEventListener('change', onMediaChange))

const mobileTabs = [
  { id: 'problem', label: 'Problem' },
  { id: 'code', label: 'Code' },
  { id: 'tests', label: 'Tests' },
  { id: 'output', label: 'Output' }
]
const mobileTab = ref('problem')
const hasNewOutput = ref(false)
const isRunning = ref(false)
const indicatorStyle = computed(() => {
  const i = mobileTabs.findIndex((t) => t.id === mobileTab.value)
  return { transform: `translateX(${i * 100}%)`, width: `${100 / mobileTabs.length}%` }
})
watch(mobileTab, (tab) => { if (tab === 'output') hasNewOutput.value = false })

const MONACO_EDITOR_OPTIONS = {
  automaticLayout: true,
  formatOnType: true,
  formatOnPaste: true,
  minimap: { enabled: false },
  theme: 'vs-dark',
  fontSize: 14,
  fontFamily: 'JetBrains Mono, monospace'
}

const MOBILE_EDITOR_OPTIONS = {
  ...MONACO_EDITOR_OPTIONS,
  fontSize: 13,
  wordWrap: 'on',
  lineNumbersMinChars: 2,
  folding: false,
  glyphMargin: false,
  lineDecorationsWidth: 6,
  scrollBeyondLastLine: false,
  padding: { top: 10, bottom: 10 }
}

const route = useRoute()

const kata = ref({
  title: 'Loading...',
  description: 'Loading description...'
})

const code = ref('')
const tests = ref('')
const selectedLang = ref('python')
const currentHint = ref('')
const currentSolution = ref('')
const activeTab = ref('instructions')
const executionOutput = ref('')

marked.setOptions({
  breaks: true,
  gfm: true
})

const renderedDescription = computed(() => marked.parse(kata.value.description || ''))

onMounted(async () => {
  const slug = route.params.id

  const data = getKataBySlug(slug)

  if (data) {
    kata.value = { slug: data.slug, title: data.title, description: data.description }
    code.value = data.initial_code
    tests.value = data.test_cases
    currentHint.value = data.hint
    currentSolution.value = data.solution
  } else {
    console.error('Kata not found:', slug)
    kata.value = { title: 'Unknown Problem', description: 'Could not find the problem details.' }
    code.value = 'function solution() {\n  \n}'
    tests.value = '// Add your tests here'
  }
})

const executeCode = async () => {
  const isPython = selectedLang.value === 'python';
  
  let finalCode = '';
  
  if (isPython) {
    // Basic Python test runner wrapper (Note: DB test cases are currently in JS format)
    const runnerCode = `
def describe(name): print(f"Suite: {name}")
def it(name): print(f"  Test: {name}")
class Test:
    @staticmethod
    def assert_equals(actual, expected):
        if actual == expected: print("✅ Test Passed")
        else: print(f"❌ Test Failed: Expected '{expected}', but got '{actual}'")
`;
    finalCode = runnerCode + '\n' + code.value + '\n' + tests.value;
  } else {
    // JavaScript test runner
    const runnerCode = `
const Test = {
  assertEquals: function(actual, expected) {
    if (actual === expected) console.log("✅ Test Passed");
    else console.log("❌ Test Failed: Expected '" + expected + "', but got '" + actual + "'");
  }
};
function describe(name, fn) { console.log("Suite: " + name); fn(); }
function it(name, fn) { console.log("  Test: " + name); fn(); }
`;
    finalCode = runnerCode + '\n' + code.value + '\n' + tests.value;
  }
  
  try {
    const res = await fetch('https://emkc.org/api/v2/piston/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: selectedLang.value,
        version: isPython ? '3.10.0' : '18.15.0',
        files: [{ name: 'main.' + (isPython ? 'py' : 'js'), content: finalCode }]
      })
    });
    if (!res.ok) {
      return `Execution Error: Piston returned ${res.status}`;
    }
    const data = await res.json();
    const output = (data.run?.stdout || '') + (data.run?.stderr || '');
    return output || data.run?.output || "Error";
  } catch (err) {
    return "Execution Error: " + err.message;
  }
}

const runTests = async () => {
  activeTab.value = 'output';
  mobileTab.value = 'output';
  isRunning.value = true;
  executionOutput.value = 'Running code...';
  const output = await executeCode();
  executionOutput.value = output;
  isRunning.value = false;
  hasNewOutput.value = mobileTab.value !== 'output';
}

const attempt = async () => {
  activeTab.value = 'output';
  mobileTab.value = 'output';
  isRunning.value = true;
  executionOutput.value = 'Running attempt...';
  const output = await executeCode();
  executionOutput.value = output;
  isRunning.value = false;
  hasNewOutput.value = mobileTab.value !== 'output';
  
  if (output.includes("❌")) {
    // Tests failed, user can see output in the tab.
  } else if (output.includes("✅")) {
    // Celebration animation
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 }
    });

    // Record in history
    const { data: { user } } = await supabase.auth.getUser();
    // Soal sekarang ada di frontend, tapi riwayat progres tetap disimpan di
    // Supabase. Cari ID soal di database berdasarkan slug saat menyimpan.
    const { data: kataRow } = user
      ? await supabase.from('katas').select('id').eq('slug', kata.value.slug).maybeSingle()
      : { data: null }

    if (user && !kataRow) {
      showModal("Success!", "All tests passed! 🎉\n\n(Progress could not be saved because this problem is not in the database yet.)", false);
    } else if (user) {
      const { error } = await supabase
        .from('user_katas')
        .upsert(
          {
            user_id: user.id,
            kata_id: kataRow.id,
            status: 'solved',
            submitted_code: code.value,
            completed_at: new Date().toISOString()
          },
          { onConflict: 'user_id,kata_id' }
        );

      if (error) {
        showModal("Success!", "All tests passed! But we couldn't save your progress: " + error.message, false);
      } else {
        showModal("Success!", "All tests passed! Kata added to your history! 🎉", false);
      }
    } else {
      showModal("Success!", "All tests passed! 🎉\n\n(Log in to save your progress and history)", false);
    }
  } else {
    // No tests run
    executionOutput.value += "\n\n(Warning: Code executed, but no tests were run.)";
  }
}

const showHint = () => { showModal("Hint", currentHint.value || "No hint available.", false) }
const showSolution = () => { showModal("Solution", currentSolution.value || "No solution available.", true) }
</script>

<style scoped>
.problem-layout {
  height: 100%;
  width: 100%;
  overflow: hidden;
}

/* Custom Splitpanes styling for Dark Theme */
:deep(.theme-dark-splitpanes .splitpanes__splitter) {
  background-color: var(--bg-dark);
  position: relative;
  min-width: 8px;
  min-height: 8px;
  transition: background-color 0.2s ease;
}

:deep(.theme-dark-splitpanes .splitpanes__splitter:hover) {
  background-color: var(--border-color);
}

:deep(.theme-dark-splitpanes .splitpanes__splitter:before) {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  transition: opacity 0.4s;
  background-color: var(--text-muted);
  opacity: 0;
  z-index: 1;
}

:deep(.theme-dark-splitpanes .splitpanes__splitter:hover:before) {
  opacity: 0.5;
}

:deep(.theme-dark-splitpanes.splitpanes--vertical > .splitpanes__splitter:before) {
  left: -2px;
  right: -2px;
  height: 100%;
}

:deep(.theme-dark-splitpanes.splitpanes--horizontal > .splitpanes__splitter:before) {
  top: -2px;
  bottom: -2px;
  width: 100%;
}

.panel {
  display: flex;
  flex-direction: column;
  background-color: var(--bg-dark);
  min-width: 0;
}



.panel-header,
.editor-header,
.tests-header {
  height: 40px;
  background-color: var(--bg-panel-light);
  display: flex;
  align-items: center;
  padding: 0 15px;
  border-bottom: 1px solid var(--border-color);
  justify-content: space-between;
}

.tabs {
  display: flex;
  height: 100%;
}

.tab {
  background: none;
  border: none;
  color: var(--text-muted);
  padding: 0 15px;
  cursor: pointer;
  height: 100%;
  font-weight: 500;
}

.tab.active {
  color: var(--text-main);
  border-bottom: 2px solid var(--accent-gold);
}

.panel-content {
  padding: 20px;
  overflow-y: auto;
  overflow-x: hidden;
  flex: 1;
  min-width: 0;
}

.markdown-content {
  max-width: 100%;
  min-width: 0;
  overflow-wrap: anywhere;
  word-break: break-word;
  line-height: 1.7;
  color: var(--text-main);
}

:deep(.markdown-content p) {
  margin: 0 0 16px;
  color: var(--text-main);
  line-height: 1.75;
}

:deep(.markdown-content h2) {
  margin: 30px 0 12px;
  padding-top: 18px;
  border-top: 1px solid var(--border-color);
  color: var(--text-main);
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.01em;
}

:deep(.markdown-content h3) {
  margin: 22px 0 10px;
  color: var(--accent-gold);
  font-size: 0.95rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

:deep(.markdown-content ul),
:deep(.markdown-content ol) {
  margin: 0 0 18px;
  padding-left: 22px;
  color: var(--text-main);
}

:deep(.markdown-content li) {
  margin: 7px 0;
  line-height: 1.65;
}

:deep(.markdown-content code) {
  padding: 2px 6px;
  border: 1px solid var(--border-color);
  border-radius: 5px;
  background: var(--bg-panel-light);
  color: #f8fafc;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.9em;
  white-space: pre-wrap;
}

:deep(.markdown-content pre) {
  margin: 12px 0 18px;
  padding: 14px 16px;
  overflow-x: auto;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: #111827;
  color: #e5e7eb;
  line-height: 1.6;
}

:deep(.markdown-content pre code) {
  padding: 0;
  border: none;
  background: transparent;
  white-space: pre;
}

:deep(.markdown-content blockquote) {
  margin: 16px 0;
  padding: 12px 16px;
  border-left: 3px solid var(--accent-gold);
  border-radius: 6px;
  background: rgba(251, 192, 45, 0.08);
  color: var(--text-main);
}

:deep(.markdown-content table) {
  width: 100%;
  margin: 14px 0 20px;
  border-collapse: collapse;
  overflow: hidden;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.02);
  font-size: 0.92rem;
}

:deep(.markdown-content th),
:deep(.markdown-content td) {
  padding: 11px 12px;
  border: 1px solid var(--border-color);
  vertical-align: top;
  text-align: left;
  line-height: 1.55;
}

:deep(.markdown-content th) {
  background: var(--bg-panel-light);
  color: var(--text-main);
  font-weight: 800;
}

:deep(.markdown-content td) {
  color: var(--text-main);
}

:deep(.markdown-content td code),
:deep(.markdown-content th code) {
  white-space: normal;
}

:deep(.markdown-content strong) {
  color: var(--text-main);
  font-weight: 800;
}

.action-buttons {
  margin-top: 30px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.editor-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}



.tests-editor-container {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.dummy-editor {
  flex: 1;
  background-color: #1e1e1e;
  color: #d4d4d4;
  font-family: 'JetBrains Mono', monospace;
  padding: 10px;
  border: none;
  resize: none;
  outline: none;
}

.select-lang {
  background: var(--bg-dark);
  color: var(--text-main);
  border: 1px solid var(--border-color);
  padding: 4px 8px;
  border-radius: 4px;
}

.tests-actions {
  display: flex;
  gap: 10px;
}

.execution-output {
  white-space: pre-wrap;
  word-wrap: break-word;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.9rem;
  color: #e2e8f0;
  background-color: #1e293b;
  padding: 15px;
  border-radius: 8px;
  margin: 0;
  height: 100%;
  border: 1px solid var(--border-color);
}

/* ===== Mobile problem layout ===== */
.mobile-problem {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--bg-dark);
}
.m-tabs {
  position: relative;
  display: flex;
  flex-shrink: 0;
  background: var(--bg-panel);
  border-bottom: 1px solid var(--border-color);
}
.m-tab {
  flex: 1;
  height: 46px;
  background: none;
  border: none;
  color: var(--text-muted);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  position: relative;
  transition: color 0.2s ease;
}
.m-tab.active {
  color: var(--text-main);
}
.m-dot {
  position: absolute;
  top: 12px;
  margin-left: 4px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent-gold);
  box-shadow: 0 0 8px var(--accent-gold);
}
.m-tab-indicator {
  position: absolute;
  left: 0;
  bottom: -1px;
  height: 2px;
  background: var(--accent-gold);
  transition: transform 0.25s var(--ease-out);
}
.m-panel {
  flex: 1;
  min-height: 0;
  position: relative;
}
.m-scroll {
  height: 100%;
  overflow-y: auto;
  padding: 18px 16px 24px;
}
.m-title {
  margin: 0 0 14px;
  font-size: 1.35rem;
  line-height: 1.25;
}
.m-help {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 24px;
}
.m-help .btn-primary {
  grid-column: 1 / -1;
}
.m-editor {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.m-running {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--text-muted);
  padding: 8px 0;
}
.m-spinner {
  width: 18px;
  height: 18px;
  border: 2px solid var(--border-hover);
  border-top-color: var(--accent-gold);
  border-radius: 50%;
  animation: m-spin 0.8s linear infinite;
}
@keyframes m-spin { to { transform: rotate(360deg); } }
.m-actions {
  flex-shrink: 0;
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: 10px;
  padding: 10px 16px calc(10px + var(--safe-bottom));
  background: var(--bg-panel);
  border-top: 1px solid var(--border-color);
}
.m-fade-enter-active,
.m-fade-leave-active {
  transition: opacity 0.15s ease;
}
.m-fade-enter-from,
.m-fade-leave-to {
  opacity: 0;
}
.mobile-problem .execution-output {
  height: auto;
  min-height: 120px;
}
</style>
