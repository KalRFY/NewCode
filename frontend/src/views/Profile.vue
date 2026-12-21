<template>
  <div class="profile-dashboard">
    <div class="dashboard-container" v-if="isLoggedIn">
      
      <!-- Top Row: Warrior Identity Card -->
      <div class="identity-card card-panel glow-card">
        <div class="identity-header">
          <div class="avatar-wrapper">
            <div class="avatar-icon">{{ usernameLetter }}</div>
            <div class="badge-dot animate-pulse"></div>
          </div>
          <div class="identity-info">
            <span class="warrior-label">ACTIVE WARRIOR</span>
            <h2 class="username">{{ profileName }}</h2>
            <div class="rank-container">
              <span class="kyu-badge" :class="'kyu-' + rankNumeric">{{ computedRank }}</span>
              <span class="role-label">⚔️ Dojo Challenger</span>
            </div>
          </div>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <span class="stat-title">Katas Solved</span>
            <span class="stat-value font-mono blue-text">{{ userSolvedCount }}</span>
          </div>
          <div class="stat-card">
            <span class="stat-title">Member Since</span>
            <span class="stat-value font-mono text-white" style="font-size: 1.2rem; margin-top: auto;">{{ joinDate }}</span>
          </div>
        </div>
      </div>

      <!-- Main Layout: Grid settings vs history -->
      <div class="layout-grid">
        
        <!-- Left Pane: Settings & Controls -->
        <div class="settings-panel card-panel">
          <div class="section-title">
            <SlidersIcon class="section-icon text-gold" />
            <h3>Warrior customization</h3>
          </div>

          <!-- Feedback Banners -->
          <div v-if="successMessage" class="feedback-banner success-banner">
            <CheckCircleIcon class="feedback-icon" />
            <span>{{ successMessage }}</span>
          </div>
          <div v-if="errorMessage" class="feedback-banner error-banner">
            <AlertCircleIcon class="feedback-icon" />
            <span>{{ errorMessage }}</span>
          </div>

          <!-- Section A: Change Username -->
          <div class="settings-section">
            <h4>Update Username</h4>
            <form @submit.prevent="updateUsername" class="settings-form">
              <div class="input-group">
                <label>New Username</label>
                <div class="input-wrapper">
                  <UserIcon class="field-icon" />
                  <input type="text" v-model="newUsername" placeholder="Enter new ninja name..." required />
                </div>
              </div>
              <button type="submit" class="btn btn-action-primary" :disabled="updatingUsername">
                {{ updatingUsername ? 'Updating...' : 'Save Name' }}
              </button>
            </form>
          </div>

          <!-- Section B: Change Password -->
          <div class="settings-section">
            <h4>Change Password</h4>
            <form @submit.prevent="updatePassword" class="settings-form">
              <div class="input-group">
                <label>New Password</label>
                <div class="input-wrapper">
                  <KeyRoundIcon class="field-icon" />
                  <input type="password" v-model="newPassword" placeholder="Minimum 6 characters..." required />
                </div>
              </div>
              <div class="input-group">
                <label>Confirm Password</label>
                <div class="input-wrapper">
                  <KeyRoundIcon class="field-icon" />
                  <input type="password" v-model="confirmPassword" placeholder="Confirm new password..." required />
                </div>
              </div>
              <button type="submit" class="btn btn-action-danger" :disabled="updatingPassword">
                {{ updatingPassword ? 'Changing...' : 'Change Password' }}
              </button>
            </form>
          </div>
        </div>

        <!-- Right Pane: History of Battles -->
        <div class="history-panel card-panel">
          <div class="section-title">
            <HistoryIcon class="section-icon text-blue" />
            <h3>Kumite History</h3>
          </div>

          <div v-if="historyLoading" class="history-loader">
            <Loader2Icon class="spinner" />
            <p>Loading battle history...</p>
          </div>

          <div v-else-if="challengeHistory.length > 0" class="history-list">
            <div class="history-card-item" v-for="item in challengeHistory" :key="item.id">
              <div class="history-info">
                <span class="kyu-badge sm" :class="'kyu-' + (item.katas?.difficulty || 8)">
                  {{ item.katas?.difficulty || 8 }} kyu
                </span>
                <span class="kata-title">{{ item.katas?.title || 'Unknown Kata' }}</span>
              </div>
              <div class="history-meta">
                <span class="status-badge solved">SOLVED</span>
                <span class="completed-date">{{ formatDate(item.completed_at || item.created_at) }}</span>
              </div>
            </div>
          </div>

          <div v-else class="empty-history text-center">
            <TrophyIcon class="empty-icon" />
            <h4>No combat history yet</h4>
            <p>Train in the Dojo Arena to list your completed challenges here.</p>
            <router-link to="/dojo" class="btn btn-primary btn-sm inline-flex">ENTER DOJO</router-link>
          </div>
        </div>

      </div>

    </div>

    <!-- Fallback if not logged in -->
    <div class="not-logged-in text-center flex flex-col items-center justify-center" v-else>
      <ShieldAlertIcon class="lock-icon text-red" />
      <h2>Dojo Crest Locked</h2>
      <p>Please log in or register to inspect and edit your warrior statistics.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { supabase } from '../supabase'
import { currentUser, userProfile, fetchProfile, userSolvedCount, computedRank, rankNumeric } from '../composables/useAuth'
import { 
  SlidersIcon, UserIcon, KeyRoundIcon, HistoryIcon, CheckCircleIcon, 
  AlertCircleIcon, TrophyIcon, ShieldAlertIcon, Loader2Icon 
} from 'lucide-vue-next'

const isLoggedIn = computed(() => !!currentUser.value)
const profileName = computed(() => userProfile.value?.username || 'Warrior')
const usernameLetter = computed(() => profileName.value.charAt(0).toUpperCase())
const joinDate = computed(() => userProfile.value?.created_at ? new Date(userProfile.value.created_at).getFullYear() : '2026')

const challengeHistory = ref([])
const historyLoading = ref(true)

const newUsername = ref('')
const newPassword = ref('')
const confirmPassword = ref('')

const updatingUsername = ref(false)
const updatingPassword = ref(false)

const successMessage = ref('')
const errorMessage = ref('')

const clearMessages = () => {
  successMessage.value = ''
  errorMessage.value = ''
}

const fetchStatsAndHistory = async () => {
  if (!currentUser.value) return
  historyLoading.value = true
  try {
    // 1. Fetch challenge history
    const { data: historyData, error: historyErr } = await supabase
      .from('user_katas')
      .select('id, status, completed_at, created_at, katas (title, difficulty)')
      .eq('user_id', currentUser.value.id)
      .eq('status', 'solved')
      .order('completed_at', { ascending: false })

    if (historyErr) throw historyErr
    challengeHistory.value = historyData || []
  } catch (err) {
    console.error('Error fetching statistics:', err.message)
  } finally {
    historyLoading.value = false
  }
}

// Reactively fetch stats as soon as the user logs in and session loads
watch(currentUser, (newVal) => {
  if (newVal) {
    fetchStatsAndHistory()
  } else {
    challengeHistory.value = []
  }
}, { immediate: true })

const updateUsername = async () => {
  if (!newUsername.value.trim()) return
  updatingUsername.value = true
  clearMessages()
  try {
    const { error } = await supabase
      .from('profiles')
      .update({ username: newUsername.value.trim() })
      .eq('id', currentUser.value.id)

    if (error) throw error
    await fetchProfile(currentUser.value.id)
    successMessage.value = 'Username berhasil diperbarui!'
    newUsername.value = ''
  } catch (err) {
    errorMessage.value = err.message || 'Gagal memperbarui username.'
  } finally {
    updatingUsername.value = false
  }
}

const updatePassword = async () => {
  if (!newPassword.value) return
  if (newPassword.value.length < 6) {
    errorMessage.value = 'Sandi baru minimal harus berisi 6 karakter.'
    return
  }
  if (newPassword.value !== confirmPassword.value) {
    errorMessage.value = 'Konfirmasi sandi tidak sesuai.'
    return
  }

  updatingPassword.value = true
  clearMessages()
  try {
    const { error } = await supabase.auth.updateUser({
      password: newPassword.value
    })

    if (error) throw error
    successMessage.value = 'Kata sandi berhasil diubah!'
    newPassword.value = ''
    confirmPassword.value = ''
  } catch (err) {
    errorMessage.value = err.message || 'Gagal mengubah kata sandi.'
  } finally {
    updatingPassword.value = false
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return 'Recently'
  const d = new Date(dateStr)
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>

<style scoped>
.profile-dashboard {
  padding: 30px;
  overflow-y: auto;
  height: calc(100vh - 60px);
  background-color: var(--bg-dark);
}

.dashboard-container {
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.card-panel {
  background-color: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  padding: 24px;
}

/* Warrior identity card banner */
.identity-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  background: linear-gradient(135deg, var(--bg-panel), #18181c);
  position: relative;
  overflow: hidden;
}

.identity-card::after {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  border-radius: var(--radius);
  border: 1px solid var(--accent-red);
  opacity: 0.12;
  pointer-events: none;
}

@media (max-width: 768px) {
  .identity-card {
    flex-direction: column;
    align-items: flex-start;
  }
}

.identity-header {
  display: flex;
  align-items: center;
  gap: 20px;
}

.avatar-wrapper {
  position: relative;
}
.avatar-icon {
  width: 70px;
  height: 70px;
  background: linear-gradient(135deg, var(--accent-red), #991b1b);
  color: white;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
  font-weight: 800;
  border: 3px solid var(--border-color);
  box-shadow: 0 4px 15px rgba(239, 68, 68, 0.2);
}
.badge-dot {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 12px;
  height: 12px;
  background-color: var(--accent-green);
  border: 2.5px solid var(--bg-panel);
  border-radius: 50%;
}

.identity-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.warrior-label {
  font-size: 0.65rem;
  font-weight: 800;
  color: var(--text-muted);
  letter-spacing: 0.12em;
}
.username {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-main);
}
.rank-container {
  display: flex;
  align-items: center;
  gap: 8px;
}
.role-label {
  font-size: 0.78rem;
  color: var(--text-muted);
  font-weight: 500;
}

.stats-grid {
  display: flex;
  gap: 16px;
}
.stat-card {
  background-color: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 10px 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 105px;
}
.stat-title {
  font-size: 0.65rem;
  color: var(--text-muted);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 2px;
}
.stat-value {
  font-size: 1.25rem;
  font-weight: 800;
}
.yellow-text { color: var(--accent-gold); }
.blue-text { color: var(--accent-blue); }
.red-text { color: var(--accent-red); }

/* Main settings/history layouts */
.layout-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px;
}

@media (max-width: 850px) {
  .layout-grid {
    grid-template-columns: 1fr;
  }
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
  border-bottom: 1px solid var(--border-color);
  padding-bottom: 12px;
}
.section-icon {
  width: 18px;
  height: 18px;
}
.text-gold { color: var(--accent-gold); }
.text-blue { color: var(--accent-blue); }

.section-title h3 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

/* Feedback banners */
.feedback-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  font-size: 0.82rem;
  font-weight: 600;
  margin-bottom: 16px;
}
.feedback-icon {
  width: 15px;
  height: 15px;
  flex-shrink: 0;
}
.success-banner {
  background-color: rgba(16, 185, 129, 0.08);
  border: 1px solid rgba(16, 185, 129, 0.15);
  color: #34d399;
}
.error-banner {
  background-color: rgba(239, 68, 68, 0.08);
  border: 1px solid rgba(239, 68, 68, 0.15);
  color: #f87171;
}

.settings-section {
  margin-bottom: 36px;
}
.settings-section h4 {
  margin: 0 0 18px 0;
  font-size: 0.95rem;
  font-weight: 800;
  color: var(--text-main);
  border-left: 3px solid var(--accent-gold);
  padding-left: 10px;
  line-height: 1.2;
}
.settings-section:nth-of-type(2) h4 {
  border-left-color: var(--accent-red);
}
.settings-form {
  display: flex;
  flex-direction: column;
  gap: 0;
}
.input-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
}
.input-group label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 700;
  color: var(--text-muted);
  margin-bottom: 8px;
}
.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}
.field-icon {
  position: absolute;
  left: 12px;
  width: 15px;
  height: 15px;
  color: var(--text-muted);
}
.input-wrapper input {
  width: 100%;
  background-color: var(--bg-dark);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 12px 14px 12px 38px;
  border-radius: var(--radius-sm);
  font-size: 0.88rem;
  font-weight: 500;
  transition: all 0.2s;
}
.input-wrapper input:focus {
  border-color: var(--border-hover);
  background-color: var(--bg-hover);
  outline: none;
}
.settings-form .btn {
  align-self: flex-start;
  padding: 10px 22px;
  font-size: 0.8rem;
  border-radius: var(--radius-sm);
  margin-top: 8px;
}
.btn-action-primary {
  background-color: var(--accent-gold);
  color: #0c0c0e;
  border: none;
  font-weight: 800;
}
.btn-action-primary:hover {
  background-color: #ffd54f;
}
.btn-action-danger {
  background-color: var(--accent-red);
  color: white;
  border: none;
  font-weight: 800;
}
.btn-action-danger:hover {
  background-color: #f87171;
}

/* History list */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.history-card-item {
  background-color: rgba(255, 255, 255, 0.01);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s;
}
.history-card-item:hover {
  border-color: var(--border-hover);
  background-color: rgba(255, 255, 255, 0.02);
}
.history-info {
  display: flex;
  align-items: center;
  gap: 8px;
}
.kyu-badge.sm {
  font-size: 0.62rem;
  padding: 1px 5px;
}
.kata-title {
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--text-main);
}
.history-meta {
  display: flex;
  align-items: center;
  gap: 10px;
}
.status-badge.solved {
  color: var(--accent-green);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  background-color: rgba(16, 185, 129, 0.08);
  padding: 2px 6px;
  border-radius: 4px;
}
.completed-date {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.empty-history {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 15px;
  color: var(--text-muted);
  gap: 10px;
  height: 100%;
}
.empty-icon {
  width: 40px;
  height: 40px;
  color: var(--text-muted);
  margin-bottom: 5px;
}
.empty-history h4 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--text-main);
}
.empty-history p {
  margin: 0 0 10px 0;
  font-size: 0.78rem;
  max-width: 240px;
  line-height: 1.4;
}

.history-loader {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: var(--text-muted);
  gap: 12px;
}

.not-logged-in {
  padding: 80px 20px;
  color: var(--text-muted);
}
.lock-icon {
  width: 60px;
  height: 60px;
  margin-bottom: 20px;
}
.not-logged-in h2 {
  color: var(--text-main);
  font-weight: 800;
  margin-bottom: 8px;
}
.text-red { color: var(--accent-red); }
</style>


