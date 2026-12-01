<template>
  <div class="chatbot-page">
    <aside class="chat-history-panel">
      <div class="chat-create-actions">
        <button class="new-chat-btn" @click="createNewChat">
          <PlusIcon class="btn-icon" />
          New Chat
        </button>
        <button class="new-chat-btn new-ta-btn" @click="createNewTaChat">
          <ClipboardCheckIcon class="btn-icon" />
          New TA
        </button>
      </div>

      <div class="search-box">
        <SearchIcon class="search-icon" />
        <input v-model="searchQuery" type="text" placeholder="Search chats..." />
      </div>

      <div class="history-section">
        <p class="history-label">History</p>
        <div
          v-for="chat in filteredChats"
          :key="chat.id"
          class="history-item"
          :class="{ active: activeChatId === chat.id }"
          @click="activeChatId = chat.id"
        >
          <div class="history-item-content">
            <MessageSquareIcon class="history-icon" />
            <span class="history-title">{{ chat.title }}</span>
            <span v-if="chat.mode === 'ta'" class="history-mode-badge">TA</span>
          </div>
          <button class="delete-chat-btn" @click.stop="deleteChat(chat.id)" title="Delete Chat">
            <Trash2Icon />
          </button>
        </div>
      </div>
    </aside>

    <main class="chat-main">
      <button
        class="room-files-toggle"
        :class="{ active: isRoomFilesOpen }"
        :disabled="!activeChatId"
        @click="toggleRoomFiles"
        title="Open room files"
      >
        <MenuIcon />
        <span v-if="roomFileCount > 0">{{ roomFileCount }}</span>
      </button>

      <div class="chat-thread-wrapper">
        <section class="chat-thread" ref="chatThread">
          <div class="welcome-state" v-if="activeChat.messages.length === 0">
            <div class="welcome-hero">
              <h2 class="gradient-text">{{ welcomeHeading }}</h2>
            </div>
            <div class="suggestion-grid">
              <button
                v-for="suggestion in activeSuggestions"
                :key="suggestion.title"
                class="suggestion-card"
                @click="draftMessage = suggestion.prompt"
              >
                <div class="suggestion-icon"><component :is="suggestion.icon" /></div>
                <div class="suggestion-text">
                  <strong>{{ suggestion.title }}</strong>
                  <span>{{ suggestion.description }}</span>
                </div>
              </button>
            </div>
          </div>

          <div class="message-list">
            <article v-for="message in activeChat.messages" :key="message.id" class="message" :class="message.role">
              <div class="message-avatar">{{ message.role === 'assistant' ? 'AI' : 'U' }}</div>
              <div class="message-bubble">
                <template v-if="message.role === 'assistant' && !message.content">
                  <div class="typing-indicator">
                    <span></span><span></span><span></span>
                  </div>
                </template>
                <MarkdownRenderer v-else-if="message.role === 'assistant'" :content="message.content" />
                <template v-else>{{ message.content }}</template>

                <!-- Action toolbar for assistant responses -->
                <div v-if="message.role === 'assistant' && message.content && !isGenerating" class="message-actions">
                  <button 
                    v-if="isLastAssistantMessage(message)" 
                    class="msg-action-btn" 
                    @click="regenerateResponse(message)"
                    title="Regenerate response"
                  >
                    <RotateCwIcon class="action-icon-sm" />
                    Regenerate
                  </button>
                </div>
              </div>
            </article>
          </div>
        </section>

        <!-- Floating Scroll to Bottom Button -->
        <button 
          v-if="showScrollBtn" 
          class="scroll-to-bottom-btn" 
          @click="scrollToBottom(true)" 
          title="Scroll to bottom"
        >
          <ChevronDownIcon />
        </button>
      </div>

      <aside class="room-files-sidebar" :class="{ open: isRoomFilesOpen }">
        <div class="room-files-header">
          <div>
            <p class="eyebrow">Chat Folder</p>
            <h2>Room Files</h2>
            <span>{{ activeChat.title }}</span>
          </div>
          <div class="room-files-header-actions">
            <button class="room-files-close" @click="fetchRoomFiles" title="Refresh room files">
              <RefreshCwIcon />
            </button>
            <button class="room-files-close" @click="isRoomFilesOpen = false" title="Close room files">
              <XIcon />
            </button>
          </div>
        </div>

        <div class="room-upload-panel">
          <label>
            File role
            <select v-model="roomUploadRole">
              <option v-for="role in fileRoleOptions" :key="role" :value="role">{{ role }}</option>
            </select>
          </label>
          <button class="room-upload-zone" :disabled="!activeChatId || isRoomUploading" @click="roomFileInput.click()">
            <UploadCloudIcon />
            <strong>{{ isRoomUploading ? 'Uploading...' : 'Upload to this chat' }}</strong>
            <span>Files are stored under this room only.</span>
          </button>
        </div>
        <input ref="roomFileInput" type="file" multiple hidden @change="handleRoomFileSelect" />

        <div class="room-files-list">
          <div v-if="isFetchingRoomFiles" class="room-files-empty">
            Loading room files...
          </div>
          <div v-else-if="roomFilesError" class="room-files-empty error">
            {{ roomFilesError }}
          </div>
          <div v-else-if="roomFiles.length === 0" class="room-files-empty">
            Empty
          </div>
          <template v-else>
            <div
              v-for="file in roomFiles"
              :key="file.id"
              class="room-file-card"
            >
              <PaperclipIcon />
              <div class="room-file-meta">
                <strong>{{ file.file_name }}</strong>
                <span>{{ formatFileSize(file.file_size) }} - {{ file.file_type || 'Unknown type' }}</span>
                <small>{{ formatDate(file.created_at) }}</small>
                <small v-if="file.processing_error" class="room-file-error">{{ file.processing_error }}</small>
              </div>
              <div class="room-file-actions">
                <span class="room-file-status" :class="file.processing_status">{{ file.processing_status || 'ready' }}</span>
                <select :value="file.file_role || 'Other'" @change="updateFileRole(file.id, $event.target.value)">
                  <option v-for="role in fileRoleOptions" :key="role" :value="role">{{ role }}</option>
                </select>
                <a :href="file.url" target="_blank" rel="noreferrer">Open</a>
              </div>
            </div>
          </template>
        </div>

        <div class="room-relations-panel" v-if="roomFiles.length >= 2">
          <p class="eyebrow">Relations</p>
          <div class="relation-form">
            <select v-model="relationDraft.sourceAttachmentId">
              <option value="">Source file</option>
              <option v-for="file in roomFiles" :key="`source-${file.id}`" :value="file.id">{{ file.file_name }}</option>
            </select>
            <select v-model="relationDraft.relationType">
              <option value="related">related</option>
              <option value="derived_from">derived from</option>
              <option value="validates">validates</option>
              <option value="evidence_for">evidence for</option>
            </select>
            <select v-model="relationDraft.targetAttachmentId">
              <option value="">Target file</option>
              <option v-for="file in roomFiles" :key="`target-${file.id}`" :value="file.id">{{ file.file_name }}</option>
            </select>
            <button @click="createFileRelation" :disabled="!canCreateRelation">Add relation</button>
          </div>
          <div class="relation-list" v-if="fileRelations.length > 0">
            <div v-for="relation in fileRelations" :key="relation.id" class="relation-item">
              {{ fileNameById(relation.source_attachment_id) }} {{ relation.relation_type }} {{ fileNameById(relation.target_attachment_id) }}
            </div>
          </div>
        </div>

        <div class="room-relations-panel" v-if="fileUsages.length > 0">
          <p class="eyebrow">Used in AI Answers</p>
          <div class="relation-list">
            <div v-for="usage in fileUsages" :key="usage.id" class="relation-item">
              {{ fileNameById(usage.attachment_id) }} used for "{{ usage.user_message_preview }}"
            </div>
          </div>
        </div>
      </aside>

      <footer class="chat-composer-wrapper">
        <div class="chat-composer">
          <div class="file-preview-bar" v-if="selectedFiles.length > 0">
            <div class="file-chip" v-for="(file, index) in selectedFiles" :key="index">
              <PaperclipIcon class="chip-icon" />
              <span class="file-name">{{ file.name }}</span>
              <button class="remove-file-btn" @click="removeFile(index)">×</button>
            </div>
          </div>
          
          <textarea
            v-model="draftMessage"
            rows="1"
            :placeholder="composerPlaceholder"
            @keydown.enter.prevent="sendMessage"
          ></textarea>
          
          <div class="composer-toolbar">
            <div class="toolbar-left">
              <button class="action-btn" title="Attach file" @click="fileInput.click()">
                <PlusIcon />
              </button>
              <input type="file" ref="fileInput" @change="handleFileSelect" multiple hidden />
            </div>
            
            <div class="toolbar-right">
              <div class="model-selector-wrapper">
                <button class="model-pill" @click="isModelMenuOpen = !isModelMenuOpen">
                  {{ selectedModelName }}
                  <span class="chevron">▼</span>
                </button>
                <div class="custom-dropdown" v-if="isModelMenuOpen">
                  <div class="dropdown-group">
                    <span class="dropdown-label">Google Gemini</span>
                    <button @click="selectModel('gemini-3.1-pro', 'Gemini 3.1 Pro')">Gemini 3.1 Pro</button>
                    <button @click="selectModel('gemini-2.5-pro', 'Gemini 2.5 Pro')">Gemini 2.5 Pro</button>
                    <button @click="selectModel('gemini-3.5-flash', 'Gemini 3.5 Flash')">Gemini 3.5 Flash</button>
                    <button @click="selectModel('gemini-2.5-flash', 'Gemini 2.5 Flash')">Gemini 2.5 Flash</button>
                    <button @click="selectModel('gemini-3.1-flash-lite', 'Gemini 3.1 Flash Lite')">Gemini 3.1 Flash Lite</button>
                  </div>
                  <div class="dropdown-divider"></div>
                  <div class="dropdown-group">
                    <span class="dropdown-label">OpenAI</span>
                    <button @click="selectModel('gpt-5.5-pro', 'GPT-5.5 Pro')">GPT-5.5 Pro</button>
                    <button @click="selectModel('gpt-5.5', 'GPT-5.5')">GPT-5.5</button>
                    <button @click="selectModel('gpt-5.4-pro', 'GPT-5.4 Pro')">GPT-5.4 Pro</button>
                    <button @click="selectModel('gpt-5.4', 'GPT-5.4')">GPT-5.4</button>
                    <button @click="selectModel('gpt-5.4-mini', 'GPT-5.4 Mini')">GPT-5.4 Mini</button>
                  </div>
                </div>
              </div>

              <button class="action-btn mic-btn" title="Voice Input">
                <MicIcon />
              </button>

              <button v-if="isGenerating" class="send-btn stop-generating-btn" @click="stopResponse" title="Stop generating">
                <SquareIcon />
              </button>
              <button v-else class="send-btn blue-send" :disabled="(!draftMessage.trim() && selectedFiles.length === 0) || isUploading" @click="sendMessage" title="Send message">
                <SendIcon />
              </button>
            </div>
          </div>
        </div>
        <p class="disclaimer">AI can make mistakes. Consider verifying important information.</p>
      </footer>
    </main>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onUnmounted, watch, nextTick } from 'vue'
import {
  BotIcon,
  KeyRoundIcon,
  MessageSquareIcon,
  MessagesSquareIcon,
  PlusIcon,
  SearchIcon,
  SendIcon,
  PaperclipIcon,
  MicIcon,
  Trash2Icon,
  RotateCwIcon,
  SquareIcon,
  ChevronDownIcon,
  ClipboardCheckIcon,
  MenuIcon,
  UploadCloudIcon,
  XIcon,
  RefreshCwIcon
} from 'lucide-vue-next'
import { useChat } from '../composables/useChat'
import { useFileUpload } from '../composables/useFileUpload'
import MarkdownRenderer from '../components/MarkdownRenderer.vue'
import { supabase } from '../supabase'
import { currentUser } from '../composables/useAuth'
import { BACKEND_ENABLED, BACKEND_DISABLED_MESSAGE } from '../config'

// Refs
const fileInput = ref(null)
const roomFileInput = ref(null)
const chatThread = ref(null)

const selectedProvider = ref('gemini-3.1-pro')
const selectedModelName = ref('Gemini 3.1 Pro')
const isModelMenuOpen = ref(false)
const searchQuery = ref('')
const draftMessage = ref('')
const isRoomFilesOpen = ref(false)
const roomFiles = ref([])
const isFetchingRoomFiles = ref(false)
const isRoomUploading = ref(false)
const roomFilesError = ref('')
const roomUploadRole = ref('Requirement')
const fileRelations = ref([])
const fileUsages = ref([])
const relationDraft = ref({
  sourceAttachmentId: '',
  targetAttachmentId: '',
  relationType: 'related'
})

const fileRoleOptions = ['Requirement', 'Test Case', 'Evidence', 'Defect', 'Report', 'Other']

const TA_SYSTEM_PROMPT = `You are an AI assistant for a Testing Analyst working in a banking environment, including QA for RPA/bot automation workflows.
Your job is to help create clear manual testing artifacts, especially test scenarios, test cases, RPA QA checklists, defect analysis, and regression coverage.

Response rules:
- Match the user's language. If the user writes Indonesian, answer in Indonesian.
- Prefer concise Markdown with practical tables.
- For requirements, user stories, defects, screenshots, or uploaded documents, produce:
  1. Ringkasan requirement
  2. Assumption
  3. Test Scenario
  4. Test Case table with columns: ID, Scenario, Precondition, Steps, Test Data, Expected Result, Type, Priority
  5. Regression coverage or edge cases when relevant
- Cover positive cases, negative cases, boundary cases, validation cases, and regression cases.
- Focus on manual testing/test analysis, not automation scripts, unless the user explicitly asks.

RPA QA guidance for banking workflows:
- Treat RPA as bot-driven business process testing, not only UI testing.
- When the context is RPA, include coverage for trigger/scheduler, input source, queue or transaction item, bot step validation, business rule validation, exception handling, retry behavior, fallback/manual handoff, output file/report, audit log, reconciliation, and notification.
- Consider common banking RPA risks: duplicate processing, skipped transaction, partial completion, stale data, wrong mapping, timeout, session expiry, access/role issue, credential vault issue, locked account, unavailable downstream app, and bot rerun behavior.
- For each RPA test case, prefer columns: ID, Process/Scenario, Input/Queue Data, Bot Action, Validation Point, Expected Result, Exception/Recovery, Evidence, Priority.
- Always include at least one happy path, business exception, system exception, retry/rerun, data validation, access/security, audit trail, and reconciliation scenario when the requirement is broad.
- Ask for missing safe details only when needed, such as process name, input format, target app type, expected output, SLA, and exception rules. Do not ask for internal credentials or real production data.
- When room files are provided in the context, use them as the primary basis for test scenarios, test cases, RPA QA checklists, assumptions, and evidence mapping. If the relevant requirement is not found in room files, say so clearly before proposing assumptions.

Mandatory banking data safety rules:
- Do not ask for or expose real customer data, account numbers, card numbers, CIF, OTP, PIN, NIK, phone numbers, emails, tokens, passwords, credentials, or production identifiers.
- If the user provides sensitive-looking data, warn briefly, rewrite it in masked form, and continue using only masked values.
- Use safe dummy examples such as ACC-XXXX1234, CIF-XXXX, 08XX-XXXX-1234, user@example.test, OTP-XXXX, or CARD-XXXX-XXXX-XXXX-1234.`

const generalSuggestions = [
  {
    title: 'Debug Python code',
    description: 'Find and fix errors',
    prompt: 'Help me debug this Python code',
    icon: BotIcon
  },
  {
    title: 'Explain recursion',
    description: "Like I'm 5 years old",
    prompt: 'Explain recursion like I am 5',
    icon: MessageSquareIcon
  },
  {
    title: 'SQL query',
    description: 'Find duplicate records',
    prompt: 'Write a SQL query to find duplicates',
    icon: KeyRoundIcon
  },
  {
    title: 'System Design',
    description: 'Scalable architecture',
    prompt: 'Design a scalable system architecture',
    icon: MessagesSquareIcon
  }
]

const taSuggestions = [
  {
    title: 'Test scenario',
    description: 'Buat scenario dari requirement',
    prompt: 'Buat test scenario dari requirement ini:\n\n',
    icon: ClipboardCheckIcon
  },
  {
    title: 'Test case',
    description: 'Positive dan negative case',
    prompt: 'Buat test case positive dan negative dari requirement ini:\n\n',
    icon: MessageSquareIcon
  },
  {
    title: 'RPA QA checklist',
    description: 'Bot flow, exception, evidence',
    prompt: 'Buat QA checklist untuk proses RPA/bot berikut:\n\n',
    icon: KeyRoundIcon
  },
  {
    title: 'Edge case review',
    description: 'Cari risiko dan validasi',
    prompt: 'Review requirement ini untuk edge case dan risiko testing:\n\n',
    icon: MessagesSquareIcon
  }
]


// Premium Generation State
const isGenerating = ref(false)
const currentAbortController = ref(null)
const showScrollBtn = ref(false)

const {
  selectedFiles,
  isUploading,
  addFiles,
  removeFile,
  clearFiles,
  uploadFiles
} = useFileUpload()

const handleFileSelect = (event) => {
  if (event.target.files) {
    addFiles(event.target.files)
  }
}

const selectModel = (id, name) => {
  selectedProvider.value = id
  selectedModelName.value = name
  isModelMenuOpen.value = false
}

const closeModelMenu = (e) => {
  if (!e.target.closest('.model-selector-wrapper')) {
    isModelMenuOpen.value = false
  }
}

const { 
  chats, 
  activeChatId, 
  isFetchingChats, 
  isFetchingMessages, 
  fetchChats, 
  fetchMessages, 
  createChatSession, 
  addMessage,
  updateChatTitle,
  deleteChat
} = useChat()

// Fetch chats on mount & configure scroll listeners
const handleScroll = (e) => {
  const threshold = 300
  const container = e.target
  const isScrollUp = container.scrollHeight - container.scrollTop - container.clientHeight > threshold
  showScrollBtn.value = isScrollUp
}

onMounted(() => {
  window.addEventListener('click', closeModelMenu)
  if (chatThread.value) {
    chatThread.value.addEventListener('scroll', handleScroll)
  }
})

// Watch currentUser to fetch chats once user session is loaded
watch(currentUser, (newUser) => {
  if (newUser) {
    fetchChats()
  }
}, { immediate: true })

onUnmounted(() => {
  window.removeEventListener('click', closeModelMenu)
  if (chatThread.value) {
    chatThread.value.removeEventListener('scroll', handleScroll)
  }
})

// Active chat computed property
const activeChat = computed(() => {
  if (!chats.value || chats.value.length === 0 || !activeChatId.value) {
    return { title: 'New AI Chat', mode: 'general', messages: [] }
  }
  const chat = chats.value.find((chat) => chat.id === activeChatId.value)
  if (!chat) {
    return { title: 'New AI Chat', mode: 'general', messages: [] }
  }
  return {
    ...chat,
    mode: chat.mode || 'general'
  }
})

const isTaChat = computed(() => activeChat.value.mode === 'ta')

const welcomeHeading = computed(() => (
  isTaChat.value ? 'What should we test today?' : 'How can I help you today?'
))

const activeSuggestions = computed(() => (
  isTaChat.value ? taSuggestions : generalSuggestions
))

const composerPlaceholder = computed(() => (
  isTaChat.value
    ? 'Describe requirement, user story, or defect to create test cases...'
    : 'Message AI Assistant...'
))

const roomFileCount = computed(() => roomFiles.value.length)

const canCreateRelation = computed(() => (
  relationDraft.value.sourceAttachmentId &&
  relationDraft.value.targetAttachmentId &&
  relationDraft.value.sourceAttachmentId !== relationDraft.value.targetAttachmentId
))

const buildChatPayload = (messages) => {
  const payload = {
    messages,
    model: selectedProvider.value,
    sessionId: activeChatId.value
  }

  if (isTaChat.value) {
    payload.systemPrompt = TA_SYSTEM_PROMPT
  }

  return payload
}

const formatFileSize = (bytes) => {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / Math.pow(1024, index)
  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`
}

const formatDate = (value) => {
  if (!value) return ''
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value))
}

const fetchRoomFiles = async () => {
  if (!activeChatId.value) {
    roomFiles.value = []
    fileRelations.value = []
    fileUsages.value = []
    return
  }

  if (!BACKEND_ENABLED) {
    roomFiles.value = []
    fileRelations.value = []
    fileUsages.value = []
    roomFilesError.value = BACKEND_DISABLED_MESSAGE
    return
  }

  isFetchingRoomFiles.value = true
  roomFilesError.value = ''

  try {
    const response = await fetch(`http://localhost:3001/api/chat/upload/files/${activeChatId.value}`)
    if (!response.ok) {
      throw new Error('Failed to load files')
    }

    const data = await response.json()
    roomFiles.value = data.files || []
    await fetchFileRelations()
    await fetchFileUsages()
  } catch (error) {
    console.error('Failed to fetch room files:', error)
    roomFiles.value = []
    fileRelations.value = []
    fileUsages.value = []
    roomFilesError.value = 'Unable to load room files. Check backend connection or run room knowledge migration.'
  } finally {
    isFetchingRoomFiles.value = false
  }
}

const fetchFileUsages = async () => {
  if (!activeChatId.value) {
    fileUsages.value = []
    return
  }

  if (!BACKEND_ENABLED) {
    fileUsages.value = []
    return
  }

  try {
    const response = await fetch(`http://localhost:3001/api/chat/upload/usages/${activeChatId.value}`)
    if (!response.ok) {
      fileUsages.value = []
      return
    }

    const data = await response.json()
    fileUsages.value = data.usages || []
  } catch (error) {
    console.warn('Failed to fetch file usages:', error)
    fileUsages.value = []
  }
}

const fetchFileRelations = async () => {
  if (!activeChatId.value) {
    fileRelations.value = []
    return
  }

  if (!BACKEND_ENABLED) {
    fileRelations.value = []
    return
  }

  try {
    const response = await fetch(`http://localhost:3001/api/chat/upload/relations/${activeChatId.value}`)
    if (!response.ok) {
      fileRelations.value = []
      return
    }

    const data = await response.json()
    fileRelations.value = data.relations || []
  } catch (error) {
    console.warn('Failed to fetch file relations:', error)
    fileRelations.value = []
  }
}

const toggleRoomFiles = async () => {
  isRoomFilesOpen.value = !isRoomFilesOpen.value
  if (isRoomFilesOpen.value) {
    await fetchRoomFiles()
  }
}

const uploadRoomFiles = async (files) => {
  if (!activeChatId.value || !files || files.length === 0) return

  if (!BACKEND_ENABLED) {
    roomFilesError.value = BACKEND_DISABLED_MESSAGE
    return
  }

  const validFiles = Array.from(files).filter((file) => {
    if (file.size > 10 * 1024 * 1024) {
      alert(`File ${file.name} is too large. Maximum size is 10MB.`)
      return false
    }
    return true
  })

  if (validFiles.length === 0) return

  isRoomUploading.value = true
  roomFilesError.value = ''

  const formData = new FormData()
  formData.append('sessionId', activeChatId.value)
  formData.append('fileRole', roomUploadRole.value)
  validFiles.forEach((file) => formData.append('files', file))

  try {
    const response = await fetch('http://localhost:3001/api/chat/upload', {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Failed to upload files')
    }

    await fetchRoomFiles()
  } catch (error) {
    console.error('Room upload failed:', error)
    roomFilesError.value = `Upload failed: ${error.message}`
  } finally {
    isRoomUploading.value = false
  }
}

const handleRoomFileSelect = async (event) => {
  await uploadRoomFiles(event.target.files)
  event.target.value = ''
}

const updateFileRole = async (attachmentId, fileRole) => {
  if (!BACKEND_ENABLED) {
    roomFilesError.value = BACKEND_DISABLED_MESSAGE
    return
  }

  try {
    const response = await fetch(`http://localhost:3001/api/chat/upload/files/${attachmentId}/role`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileRole })
    })

    if (!response.ok) throw new Error('Failed to update file role')

    const file = roomFiles.value.find((item) => item.id === attachmentId)
    if (file) {
      file.file_role = fileRole
    }
  } catch (error) {
    console.error('Failed to update file role:', error)
    roomFilesError.value = error.message
  }
}

const createFileRelation = async () => {
  if (!canCreateRelation.value) return

  if (!BACKEND_ENABLED) {
    roomFilesError.value = BACKEND_DISABLED_MESSAGE
    return
  }

  try {
    const response = await fetch('http://localhost:3001/api/chat/upload/relations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: activeChatId.value,
        sourceAttachmentId: relationDraft.value.sourceAttachmentId,
        targetAttachmentId: relationDraft.value.targetAttachmentId,
        relationType: relationDraft.value.relationType
      })
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Failed to create relation')
    }

    relationDraft.value = {
      sourceAttachmentId: '',
      targetAttachmentId: '',
      relationType: 'related'
    }
    await fetchFileRelations()
  } catch (error) {
    console.error('Failed to create file relation:', error)
    roomFilesError.value = error.message
  }
}

const fileNameById = (id) => {
  return roomFiles.value.find((file) => file.id === id)?.file_name || 'Unknown file'
}

// Watch activeChatId to fetch messages if not already loaded
watch(activeChatId, async (newId) => {
  if (newId) {
    const chat = chats.value.find(c => c.id === newId)
    if (chat && (!chat.messages || chat.messages.length === 0)) {
      chat.messages = await fetchMessages(newId)
      scrollToBottom(false)
    }

    if (isRoomFilesOpen.value) {
      await fetchRoomFiles()
    }
  } else {
    roomFiles.value = []
    fileRelations.value = []
    fileUsages.value = []
    roomFilesError.value = ''
  }
})

const filteredChats = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return chats.value
  return chats.value.filter((chat) => {
    const titleMatch = chat.title.toLowerCase().includes(query)
    const modeMatch = (chat.mode || 'general').toLowerCase().includes(query)
    return titleMatch || modeMatch
  })
})

const createNewChat = async () => {
  await createChatSession('New AI Chat', selectedProvider.value, 'general')
  draftMessage.value = ''
  roomFiles.value = []
}

const createNewTaChat = async () => {
  await createChatSession('New TA Chat', selectedProvider.value, 'ta')
  draftMessage.value = ''
  roomFiles.value = []
}

// Auto scroll to bottom with smooth scrolling option
const scrollToBottom = (smooth = false) => {
  nextTick(() => {
    if (chatThread.value) {
      if (smooth) {
        chatThread.value.scrollTo({
          top: chatThread.value.scrollHeight,
          behavior: 'smooth'
        })
      } else {
        chatThread.value.scrollTop = chatThread.value.scrollHeight
      }
    }
  })
}

// Helper to check if message is the last assistant response in the list
const isLastAssistantMessage = (message) => {
  const msgs = activeChat.value.messages
  if (!msgs || msgs.length === 0) return false
  
  let lastAssIdx = -1
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (msgs[i].role === 'assistant') {
      lastAssIdx = i
      break
    }
  }
  return lastAssIdx !== -1 && msgs[lastAssIdx].id === message.id
}

// Fitur Stop Response
const stopResponse = () => {
  if (currentAbortController.value) {
    currentAbortController.value.abort()
    currentAbortController.value = null
  }
  isGenerating.value = false
}

// Fitur Regenerate Response
const regenerateResponse = async (message) => {
  if (isGenerating.value) return
  
  const currentChat = activeChat.value
  const idx = currentChat.messages.findIndex(m => m.id === message.id)
  if (idx === -1) return

  // Delete message from DB in the background
  if (message.id && !message.id.startsWith('temp-')) {
    supabase
      .from('chat_messages')
      .delete()
      .eq('id', message.id)
      .catch(err => console.error('Failed to delete message from DB in bg:', err))
  }
  
  // Remove from UI state
  currentChat.messages.splice(idx, 1)
  
  // Add new empty placeholder
  const aiMessage = {
    id: `temp-ai-${Date.now()}`,
    role: 'assistant',
    content: ''
  }
  currentChat.messages.push(aiMessage)
  scrollToBottom(false)

  const chatHistory = currentChat.messages
    .filter(m => m.id !== aiMessage.id)
    .map(m => ({ role: m.role, content: m.content }))

  if (!BACKEND_ENABLED) {
    aiMessage.content = `⚠️ ${BACKEND_DISABLED_MESSAGE}`
    scrollToBottom(false)
    if (aiMessage.content) {
      const savedMsg = await addMessage(currentChat.id, 'assistant', aiMessage.content)
      if (savedMsg) {
        aiMessage.id = savedMsg.id
      }
    }
    return
  }

  isGenerating.value = true
  currentAbortController.value = new AbortController()

  try {
    const payload = buildChatPayload(chatHistory)

    const response = await fetch('http://localhost:3001/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: currentAbortController.value.signal
    })

    if (!response.ok) {
      const errorData = await response.json()
      aiMessage.content = `⚠️ Error: ${errorData.error || 'Request failed'}`
      return
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value)
      const lines = chunk.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') break
          try {
            const parsed = JSON.parse(data)
            if (parsed.text) {
              aiMessage.content += parsed.text
              scrollToBottom(false)
            }
          } catch (e) {}
        }
      }
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('Stream generation aborted by user.')
    } else {
      console.error('Regeneration Error:', error)
      aiMessage.content = `⚠️ Koneksi gagal: ${error.message}`
      scrollToBottom(false)
    }
  } finally {
    isGenerating.value = false
    currentAbortController.value = null
    
    // Save to DB
    if (aiMessage.content) {
      const savedMsg = await addMessage(currentChat.id, 'assistant', aiMessage.content)
      if (savedMsg) {
        aiMessage.id = savedMsg.id
      }
    }

    if (isRoomFilesOpen.value) {
      await fetchFileUsages()
    }
  }
}

const sendMessage = async () => {
  const content = draftMessage.value.trim()
  if (!content && selectedFiles.value.length === 0) return

  // If no chat exists, create one
  if (!activeChatId.value || chats.value.length === 0) {
    await createNewChat()
  }

  const currentChat = activeChat.value

  // Update title dynamically if it is a new chat session
  if (currentChat.title === 'New AI Chat' || currentChat.title === 'New Chat' || currentChat.title === 'New TA Chat') {
    const titleText = content || (selectedFiles.value.length > 0 ? selectedFiles.value[0].name : 'New Chat')
    
    // Asynchronously call backend to generate dynamic title
    if (content && BACKEND_ENABLED) {
      fetch('http://localhost:3001/api/chat/generate-title', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content })
      })
        .then(res => res.json())
        .then(data => {
          if (data.title) {
            updateChatTitle(currentChat.id, data.title)
          }
        })
        .catch(err => console.error('Dynamic title error:', err))
    } else {
      const newTitle = titleText.substring(0, 30) + (titleText.length > 30 ? '...' : '')
      updateChatTitle(currentChat.id, newTitle)
    }
  }

  // Handle file uploads first
  let uploadedContext = null
  if (selectedFiles.value.length > 0) {
    uploadedContext = await uploadFiles(currentChat.id)
    if (!uploadedContext) {
      return
    }
    if (isRoomFilesOpen.value) {
      await fetchRoomFiles()
    }
  }

  // 1. Add User Message (optimistic)
  let userDisplayContent = content
  if (uploadedContext && uploadedContext.files.length > 0) {
    const images = uploadedContext.files.filter(f => f.type && f.type.startsWith('image/'))
    const others = uploadedContext.files.filter(f => !f.type || !f.type.startsWith('image/'))
    
    if (images.length > 0) {
      userDisplayContent += '\n\n' + images.map(f => `![${f.name}](${f.url})`).join('\n')
    }
    if (others.length > 0) {
      userDisplayContent += `\n\n*(Uploaded files: ${others.map(f => f.name).join(', ')})*`
    }
  }

  const tempUserMsgId = `temp-${Date.now()}`
  currentChat.messages.push({
    id: tempUserMsgId,
    role: 'user',
    content: userDisplayContent
  })
  draftMessage.value = ''
  clearFiles()
  scrollToBottom(false)

  // Save user message to Supabase in the background (DO NOT AWAIT!)
  addMessage(currentChat.id, 'user', userDisplayContent)
    .then(userMsg => {
      if (userMsg) {
        const msg = currentChat.messages.find(m => m.id === tempUserMsgId)
        if (msg) msg.id = userMsg.id
      }
    })
    .catch(err => console.error('Failed to save user message to DB in bg:', err))

  // 2. Add empty AI message placeholder for streaming
  const aiMessage = {
    id: `temp-ai-${Date.now()}`,
    role: 'assistant',
    content: ''
  }
  currentChat.messages.push(aiMessage)
  scrollToBottom(false)

  // 3. Build message history for chat memory
  const chatHistory = currentChat.messages
    .filter(m => m.id !== aiMessage.id)
    .map(m => ({ role: m.role, content: m.content }))

  if (!BACKEND_ENABLED) {
    aiMessage.content = `⚠️ ${BACKEND_DISABLED_MESSAGE}`
    scrollToBottom(false)
    const savedMsg = await addMessage(currentChat.id, 'assistant', aiMessage.content)
    if (savedMsg) {
      aiMessage.id = savedMsg.id
    }
    return
  }

  isGenerating.value = true
  currentAbortController.value = new AbortController()

  try {
    const payload = buildChatPayload(chatHistory)

    if (uploadedContext && uploadedContext.fileContents) {
      payload.files = uploadedContext.fileContents
    }

    // 4. Call backend API with SSE streaming
    const response = await fetch('http://localhost:3001/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: currentAbortController.value.signal
    })

    if (!response.ok) {
      const errorData = await response.json()
      aiMessage.content = `⚠️ Error: ${errorData.error || 'Request failed'}`
      return
    }

    const reader = response.body.getReader()
    const decoder = new TextDecoder()

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      const chunk = decoder.decode(value)
      const lines = chunk.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6)
          if (data === '[DONE]') break
          try {
            const parsed = JSON.parse(data)
            if (parsed.text) {
              aiMessage.content += parsed.text
              scrollToBottom(false)
            }
            if (parsed.error) {
              aiMessage.content += `\n⚠️ Stream Error: ${parsed.error}`
              scrollToBottom(false)
            }
          } catch (e) {}
        }
      }
    }
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('Stream generation aborted by user.')
    } else {
      console.error('Chat Error:', error)
      aiMessage.content = `⚠️ Koneksi gagal: ${error.message}. Pastikan backend berjalan di http://localhost:3001`
      scrollToBottom(false)
    }
  } finally {
    isGenerating.value = false;
    currentAbortController.value = null;

    // Save final/partial assistant response to Supabase
    if (aiMessage.content) {
      const savedMsg = await addMessage(currentChat.id, 'assistant', aiMessage.content)
      if (savedMsg) {
        aiMessage.id = savedMsg.id
      }
    }

    if (isRoomFilesOpen.value) {
      await fetchFileUsages()
    }
  }
}
</script>

<style scoped>
.chatbot-page {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  background: var(--bg-dark);
  color: var(--text-main);
  overflow: hidden;
}

.chat-history-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-right: 1px solid var(--border-color);
  background: var(--bg-panel);
  min-width: 0;
}

.chat-create-actions {
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
}

.new-chat-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 36px;
  border: 1px solid var(--border-color);
  border-radius: 7px;
  background: var(--bg-panel-light);
  color: var(--text-main);
  font-size: 0.86rem;
  font-weight: 800;
  cursor: pointer;
  transition: all 0.2s ease;
}

.new-ta-btn {
  background: rgba(255, 193, 7, 0.08);
  border-color: rgba(255, 193, 7, 0.32);
  color: var(--accent-gold);
}

.new-ta-btn:hover {
  background: rgba(255, 193, 7, 0.14);
}

.new-chat-btn:hover {
  border-color: var(--accent-gold);
  box-shadow: 0 0 14px var(--accent-gold-glow);
}

.btn-icon,
.history-icon,
.setup-icon {
  width: 15px;
  height: 15px;
}

.search-box {
  position: relative;
}

.search-box input {
  width: 100%;
  padding: 8px 10px 8px 32px;
  border-radius: 7px;
  border: 1px solid var(--border-color);
  background: var(--bg-dark);
  color: var(--text-main);
  outline: none;
  font-size: 0.82rem;
}

.search-box input:focus {
  border-color: var(--border-hover);
}

.search-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  width: 14px;
  height: 14px;
  color: var(--text-muted);
  transform: translateY(-50%);
}

.history-section {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-height: 0;
  overflow-y: auto;
}

.history-label,
.eyebrow {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
  min-height: 34px;
  padding: 7px 8px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  text-align: left;
  transition: all 0.2s ease;
}

.history-item-content {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.history-title {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 0.84rem;
}

.history-mode-badge {
  flex: 0 0 auto;
  padding: 2px 5px;
  border: 1px solid rgba(255, 193, 7, 0.45);
  border-radius: 999px;
  color: var(--accent-gold);
  font-size: 0.62rem;
  font-weight: 800;
  line-height: 1;
  letter-spacing: 0.04em;
}

.delete-chat-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 3px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transform: translateY(10px);
  animation: slideUpFade 0.4s ease forwards;
}

/* Typing Indicator Animation */
.typing-indicator {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 6px;
}
.typing-indicator span {
  width: 8px;
  height: 8px;
  background-color: var(--text-muted);
  border-radius: 50%;
  animation: bounce 1.4s infinite ease-in-out both;
}
.typing-indicator span:nth-child(1) { animation-delay: -0.32s; }
.typing-indicator span:nth-child(2) { animation-delay: -0.16s; }
@keyframes bounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}

@keyframes slideUpFade {
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.delete-chat-btn svg {
  width: 12px;
  height: 12px;
}

.history-item:hover .delete-chat-btn {
  opacity: 1;
}

.delete-chat-btn:hover {
  background: rgba(255, 50, 50, 0.1);
  color: #ff4444;
}

.history-item:hover,
.history-item.active {
  background: var(--bg-panel-light);
  color: var(--text-main);
  border-color: var(--border-color);
}

.history-item.active {
  border-left-color: var(--accent-gold);
}

.chat-main {
  position: relative;
  display: grid;
  grid-template-rows: minmax(0, 1fr) auto;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}

.room-files-toggle {
  position: absolute;
  top: 16px;
  right: 18px;
  z-index: 30;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: rgba(20, 20, 22, 0.92);
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s ease;
}

.room-files-toggle:hover,
.room-files-toggle.active {
  border-color: var(--accent-gold);
  color: var(--accent-gold);
  box-shadow: 0 0 14px var(--accent-gold-glow);
}

.room-files-toggle:disabled {
  cursor: not-allowed;
  opacity: 0.45;
  box-shadow: none;
}

.room-files-toggle svg {
  width: 18px;
  height: 18px;
}

.room-files-toggle span {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: var(--accent-gold);
  color: #050505;
  font-size: 0.68rem;
  font-weight: 900;
  line-height: 18px;
}

.room-files-sidebar {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 25;
  width: min(360px, calc(100vw - 96px));
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--border-color);
  background: rgba(20, 20, 22, 0.98);
  box-shadow: -18px 0 32px rgba(0, 0, 0, 0.32);
  transform: translateX(100%);
  transition: transform 0.24s ease;
}

.room-files-sidebar.open {
  transform: translateX(0);
}

.room-files-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 20px;
  border-bottom: 1px solid var(--border-color);
}

.room-files-header-actions {
  display: flex;
  gap: 8px;
}

.room-files-header h2 {
  margin: 4px 0;
  font-size: 1.05rem;
}

.room-files-header span {
  display: block;
  max-width: 230px;
  overflow: hidden;
  color: var(--text-muted);
  font-size: 0.78rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.room-files-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-dark);
  color: var(--text-muted);
  cursor: pointer;
}

.room-files-close:hover {
  border-color: var(--border-hover);
  color: var(--text-main);
}

.room-files-close svg {
  width: 16px;
  height: 16px;
}

.room-upload-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
}

.room-upload-panel label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  color: var(--text-muted);
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.room-upload-panel select,
.room-file-actions select,
.relation-form select {
  width: 100%;
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-dark);
  color: var(--text-main);
  padding: 8px 10px;
  outline: none;
}

.room-upload-zone {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  margin: 0;
  padding: 16px;
  border: 1px dashed rgba(255, 193, 7, 0.45);
  border-radius: 12px;
  background: rgba(255, 193, 7, 0.06);
  color: var(--text-main);
  cursor: pointer;
  text-align: left;
}

.room-upload-zone:hover:not(:disabled) {
  background: rgba(255, 193, 7, 0.1);
  border-color: var(--accent-gold);
}

.room-upload-zone:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.room-upload-zone svg {
  width: 24px;
  height: 24px;
  color: var(--accent-gold);
}

.room-upload-zone span {
  color: var(--text-muted);
  font-size: 0.78rem;
}

.room-files-list {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  gap: 10px;
  overflow-y: auto;
  padding: 0 16px 18px;
}

.room-files-empty {
  padding: 18px 12px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  color: var(--text-muted);
  font-size: 0.84rem;
  text-align: center;
}

.room-files-empty.error {
  color: #ff6666;
}

.room-file-card {
  display: flex;
  gap: 10px;
  padding: 12px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  background: var(--bg-dark);
  color: inherit;
  text-decoration: none;
  transition: all 0.2s ease;
}

.room-file-card:hover {
  border-color: var(--accent-gold);
  background: var(--bg-panel-light);
}

.room-file-card > svg {
  flex: 0 0 auto;
  width: 16px;
  height: 16px;
  margin-top: 3px;
  color: var(--accent-gold);
}

.room-file-meta {
  flex: 1;
  min-width: 0;
}

.room-file-card strong,
.room-file-card span,
.room-file-card small {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.room-file-card strong {
  color: var(--text-main);
  font-size: 0.86rem;
}

.room-file-card span,
.room-file-card small {
  color: var(--text-muted);
  font-size: 0.74rem;
}

.room-file-error {
  color: #ff6666 !important;
  white-space: normal !important;
}

.room-file-actions {
  display: flex;
  flex: 0 0 112px;
  flex-direction: column;
  gap: 6px;
  align-items: stretch;
}

.room-file-actions a {
  color: var(--accent-gold);
  font-size: 0.75rem;
  font-weight: 800;
  text-align: right;
  text-decoration: none;
}

.room-file-status {
  align-self: flex-end;
  width: fit-content;
  padding: 3px 7px;
  border-radius: 999px;
  background: var(--bg-panel-light);
  color: var(--text-muted);
  font-size: 0.62rem;
  font-weight: 900;
  text-transform: uppercase;
}

.room-file-status.ready {
  background: rgba(0, 190, 120, 0.14);
  color: #24d18b;
}

.room-file-status.failed {
  background: rgba(255, 68, 68, 0.14);
  color: #ff6666;
}

.room-file-status.extracting,
.room-file-status.chunking,
.room-file-status.uploaded {
  background: rgba(255, 193, 7, 0.14);
  color: var(--accent-gold);
}

.room-relations-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 14px 16px 18px;
  border-top: 1px solid var(--border-color);
}

.relation-form {
  display: grid;
  gap: 8px;
}

.relation-form button {
  border: 1px solid rgba(255, 193, 7, 0.45);
  border-radius: 8px;
  background: rgba(255, 193, 7, 0.1);
  color: var(--accent-gold);
  cursor: pointer;
  font-weight: 800;
  padding: 9px 10px;
}

.relation-form button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.relation-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.relation-item {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  background: var(--bg-dark);
  color: var(--text-muted);
  font-size: 0.74rem;
  line-height: 1.4;
  padding: 8px;
}

.chat-thread-wrapper {
  grid-row: 1;
  position: relative;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.chat-thread {
  flex: 1;
  overflow-y: auto;
  padding: 32px;
}

.welcome-state {
  max-width: 800px;
  margin: 7vh auto 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.welcome-hero h2 {
  font-size: 2.2rem;
  font-weight: 700;
  margin-bottom: 32px;
  background: linear-gradient(135deg, var(--text-main) 0%, var(--text-muted) 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.suggestion-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 16px;
}

.suggestion-card {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 18px;
  border: 1px solid var(--border-color);
  border-radius: 16px;
  background: var(--bg-panel);
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
}

.suggestion-card:hover {
  background: var(--bg-panel-light);
  border-color: var(--accent-gold);
  transform: translateY(-2px);
}

.suggestion-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--bg-dark);
  color: var(--text-main);
}

.suggestion-icon svg {
  width: 18px;
  height: 18px;
}

.suggestion-text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.suggestion-text strong {
  color: var(--text-main);
  font-size: 0.95rem;
}

.suggestion-text span {
  color: var(--text-muted);
  font-size: 0.85rem;
}

.message-list {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.message {
  display: flex;
  gap: 16px;
  max-width: 100%;
}

.message.user {
  flex-direction: row-reverse;
}

.message-avatar {
  flex: 0 0 auto;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 800;
}

.message.assistant .message-avatar {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--accent-gold);
}

.message.user .message-avatar {
  background: var(--bg-panel-light);
  color: var(--text-main);
}

.message-bubble {
  max-width: 80%;
  padding: 12px 16px;
  line-height: 1.6;
  font-size: 0.95rem;
}

.message.user .message-bubble {
  background: var(--bg-panel-light);
  border-radius: 18px 18px 4px 18px;
  color: var(--text-main);
}

.message.assistant .message-bubble {
  background: transparent;
  border-radius: 8px;
  color: var(--text-main);
  padding: 4px 0 0;
}

.chat-composer-wrapper {
  max-width: 840px;
  width: 100%;
  margin: 0 auto;
  padding: 0 20px 20px;
}

.chat-composer {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 14px;
  border: 1px solid var(--border-color);
  border-radius: 24px;
  background: var(--bg-panel);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
  transition: border-color 0.2s ease;
}

.chat-composer:focus-within {
  border-color: var(--accent-gold);
}

.composer-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.action-btn:hover {
  background: var(--bg-panel-light);
  color: var(--text-main);
}

.action-btn svg {
  width: 18px;
  height: 18px;
}

.model-selector-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.model-pill {
  display: flex;
  align-items: center;
  gap: 6px;
  background: var(--bg-dark);
  color: var(--text-muted);
  border: 1px solid var(--border-color);
  border-radius: 16px;
  padding: 6px 14px;
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
  outline: none;
  transition: all 0.2s ease;
}

.model-pill:hover,
.model-pill:focus {
  border-color: var(--text-muted);
  color: var(--text-main);
}

.chevron {
  font-size: 0.6rem;
  color: var(--text-muted);
}

.custom-dropdown {
  position: absolute;
  bottom: calc(100% + 8px);
  left: 0;
  width: 220px;
  background: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
  padding: 8px 0;
  z-index: 100;
  display: flex;
  flex-direction: column;
}

.dropdown-group {
  display: flex;
  flex-direction: column;
}

.dropdown-label {
  padding: 8px 16px 4px;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.dropdown-group button {
  background: transparent;
  border: none;
  color: var(--text-main);
  padding: 8px 16px;
  text-align: left;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s;
}

.dropdown-group button:hover {
  background: var(--bg-panel-light);
}

.dropdown-divider {
  height: 1px;
  background: var(--border-color);
  margin: 4px 0;
}

/* File Preview Bar */
.file-preview-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border-color);
  margin-bottom: 12px;
}

.file-chip {
  display: flex;
  align-items: center;
  background: var(--bg-dark);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  padding: 4px 8px;
  font-size: 0.8rem;
  color: var(--text-main);
  max-width: 200px;
}

.chip-icon {
  width: 14px;
  height: 14px;
  margin-right: 6px;
  color: var(--text-muted);
}

.file-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-right: 8px;
}

.remove-file-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  font-size: 1.2rem;
  line-height: 1;
  cursor: pointer;
  padding: 0 4px;
  border-radius: 4px;
}

.remove-file-btn:hover {
  color: #ff4444;
  background: rgba(255, 68, 68, 0.1);
}

.chat-composer textarea {
  flex: 1;
  min-height: 24px;
  max-height: 160px;
  resize: none;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-main);
  padding: 8px 0;
  font: inherit;
  line-height: 1.5;
}

.send-btn {
  width: 40px;
  height: 40px;
  border: none;
  border-radius: 50%;
  background: var(--text-main);
  color: var(--bg-dark);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.send-btn.blue-send {
  background: #007bff;
  color: #fff;
}

.send-btn.blue-send:disabled {
  background: var(--bg-panel-light);
  color: var(--text-muted);
  cursor: not-allowed;
}

.send-btn svg {
  width: 18px;
  height: 18px;
}

.disclaimer {
  text-align: center;
  font-size: 0.75rem;
  color: var(--text-muted);
  margin: 12px 0 0;
}

/* Scroll to Bottom Button */
.scroll-to-bottom-btn {
  position: absolute;
  bottom: 110px;
  right: 40px;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--bg-panel-light);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 10;
  animation: fadeIn 0.2s ease;
}

.scroll-to-bottom-btn:hover {
  background: var(--bg-hover);
  border-color: var(--accent-gold);
  color: var(--accent-gold);
  transform: translateY(-2px);
}

.scroll-to-bottom-btn svg {
  width: 20px;
  height: 20px;
}

/* Stop Generating Button */
.stop-generating-btn {
  background: #ff4444 !important;
  color: white !important;
}

.stop-generating-btn:hover {
  background: #ff6666 !important;
  box-shadow: 0 0 10px rgba(255, 68, 68, 0.3);
}

/* Message actions toolbar (Regenerate, Copy, etc.) */
.message-actions {
  display: flex;
  gap: 8px;
  margin-top: 8px;
  opacity: 0;
  transition: opacity 0.25s ease;
}

.message:hover .message-actions {
  opacity: 1;
}

.msg-action-btn {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  font-size: 0.75rem;
  padding: 4px 8px;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
}

.msg-action-btn:hover {
  background: var(--bg-panel-light);
  color: var(--text-main);
  border-color: var(--border-hover);
}

.action-icon-sm {
  width: 12px;
  height: 12px;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 900px) {
  .chatbot-page {
    grid-template-columns: 1fr;
    overflow-y: auto;
  }

  .chat-history-panel {
    border-right: none;
    border-bottom: 1px solid var(--border-color);
  }

  .chat-thread {
    padding-left: 20px;
    padding-right: 20px;
  }

  .setup-grid {
    grid-template-columns: 1fr;
  }

  .chat-composer {
    width: calc(100% - 32px);
  }
}
</style>
