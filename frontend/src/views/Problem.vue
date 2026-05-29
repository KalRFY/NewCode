<template>
  <div class="problem-layout">
    <Modal :isOpen="modalState.isOpen" :title="modalState.title" :message="modalState.message"
      :isCode="modalState.isCode" @close="closeModal" />

    <splitpanes class="default-theme theme-dark-splitpanes">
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
              <div class="markdown-content">
                <pre class="description-text">{{ kata.description }}</pre>
              </div>
              <div class="action-buttons">
                <button class="btn btn-primary" @click="showHint">Show Hint</button>
                <button class="btn btn-primary" @click="showSolution">View Solution</button>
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
                  <button class="btn btn-primary" @click="runTests">TEST</button>
                  <button class="btn btn-success" @click="attempt">ATTEMPT</button>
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
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { VueMonacoEditor } from '@guolao/vue-monaco-editor'
import { Splitpanes, Pane } from 'splitpanes'
import 'splitpanes/dist/splitpanes.css'
import confetti from 'canvas-confetti'
import Modal from '../components/Modal.vue'
import { supabase } from '../supabase'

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

const MONACO_EDITOR_OPTIONS = {
  automaticLayout: true,
  formatOnType: true,
  formatOnPaste: true,
  minimap: { enabled: false },
  theme: 'vs-dark',
  fontSize: 14,
  fontFamily: 'JetBrains Mono, monospace'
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

onMounted(async () => {
  const slug = route.params.id

  const { data, error } = await supabase
    .from('katas')
    .select('*')
    .eq('slug', slug)
    .single()

  if (data) {
    kata.value = { id: data.id, title: data.title, description: data.description }
    code.value = data.initial_code
    tests.value = data.test_cases
    currentHint.value = data.hint
    currentSolution.value = data.solution
  } else {
    console.error('Error fetching kata:', error)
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
    const res = await fetch('http://localhost:3001/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: selectedLang.value,
        version: isPython ? '3.10.0' : '18.15.0',
        files: [{ name: 'main.' + (isPython ? 'py' : 'js'), content: finalCode }]
      })
    });
    const data = await res.json();
    return data.run?.output || "Error";
  } catch (err) {
    return "Execution Error: " + err.message;
  }
}

const runTests = async () => {
  activeTab.value = 'output';
  executionOutput.value = 'Running code...';
  const output = await executeCode();
  executionOutput.value = output;
}

const attempt = async () => {
  activeTab.value = 'output';
  executionOutput.value = 'Running attempt...';
  const output = await executeCode();
  executionOutput.value = output;
  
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
    if (user) {
      const { error } = await supabase
        .from('user_katas')
        .upsert(
          {
            user_id: user.id,
            kata_id: kata.value.id,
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
  flex: 1;
}

.action-buttons {
  margin-top: 30px;
  display: flex;
  gap: 10px;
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
</style>
