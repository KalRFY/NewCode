<template>
  <header class="topnav">
    <div class="left-section">
      <button v-if="backTarget" class="icon-btn back-btn" aria-label="Kembali" @click="goBack">
        <ArrowLeftIcon class="nav-icon" />
      </button>
      <router-link v-else to="/" class="mini-logo" aria-label="Beranda">C<span>S</span></router-link>
      <transition name="title" mode="out-in">
        <span class="route-name" :key="pageTitle">{{ pageTitle }}</span>
      </transition>
    </div>

    <div class="right-section">
      <template v-if="isLoggedIn">
        <router-link to="/profile" class="user-stats" title="Katas Solved">
          <ShieldIcon class="stat-icon rank-icon" />
          <span class="rank">{{ computedRank }}</span>
          <HexagonIcon class="stat-icon score-icon" />
          <span class="score">{{ userSolvedCount }}</span>
        </router-link>
        <button class="icon-btn logout-btn" @click="handleSignOut" title="Logout" aria-label="Logout">
          <LogOutIcon class="nav-icon" />
          <span class="logout-text">Logout</span>
        </button>
      </template>
      <template v-else>
        <div class="auth-buttons">
          <button class="btn btn-ghost" @click="openAuth('login')">Log In</button>
          <button class="btn btn-primary" @click="openAuth('register')">Register</button>
        </div>
      </template>
    </div>

    <AuthModal
      :isOpen="isAuthOpen"
      :initialMode="authMode"
      @close="isAuthOpen = false"
      @success="handleAuthSuccess"
    />
  </header>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ShieldIcon, HexagonIcon, ArrowLeftIcon, LogOutIcon } from 'lucide-vue-next'
import AuthModal from './AuthModal.vue'
import { currentUser, userSolvedCount, computedRank, signOut } from '../composables/useAuth'

const route = useRoute()
const router = useRouter()

const isLoggedIn = computed(() => !!currentUser.value)
const moduleTitles = {
  'blind-75': 'Blind 75',
  'road-to-easy': 'Road to Easy',
  goto: 'GoTo Interview Prep',
  grab: 'Grab Interview Prep',
  ibm: 'IBM Interview Prep'
}
const pageTitle = computed(() => {
  if (route.name === 'module-detail') return moduleTitles[route.params.id] || 'Module'
  return route.meta.title || 'NewCode'
})
const backTarget = computed(() => route.meta.back || null)

const goBack = () => {
  // Kembali ke halaman sebelumnya kalau ada riwayat di dalam app
  if (window.history.state && window.history.state.back) {
    router.back()
  } else {
    router.push(backTarget.value)
  }
}

const isAuthOpen = ref(false)
const authMode = ref('login')

const openAuth = (mode) => {
  authMode.value = mode
  isAuthOpen.value = true
}

const handleAuthSuccess = () => {
  isAuthOpen.value = false
}

const handleSignOut = async () => {
  await signOut()
}
</script>

<style scoped>
.topnav {
  height: var(--topnav-h);
  flex-shrink: 0;
  background-color: var(--bg-panel);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 0 20px;
  position: relative;
  z-index: 50;
}
.left-section {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.route-name {
  font-weight: 600;
  color: var(--text-main);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.mini-logo {
  display: none;
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 9px;
  background: linear-gradient(135deg, var(--accent-red), #991b1b);
  color: #fff;
  font-weight: 800;
  font-size: 0.9rem;
  letter-spacing: -1px;
  align-items: center;
  justify-content: center;
  text-decoration: none;
}
.mini-logo span {
  color: var(--accent-gold);
}
.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-width: 36px;
  height: 36px;
  padding: 0 8px;
  border-radius: 10px;
  border: 1px solid var(--border-color);
  background: var(--bg-panel-light);
  color: var(--text-main);
  cursor: pointer;
  transition: background 0.2s ease, border-color 0.2s ease;
}
.icon-btn:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}
.nav-icon {
  width: 18px;
  height: 18px;
}
.logout-btn {
  margin-left: 10px;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-muted);
}
.right-section {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.user-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--bg-dark);
  padding: 5px 15px;
  border-radius: 20px;
  border: 1px solid var(--border-color);
  text-decoration: none;
}
.stat-icon {
  width: 16px;
  height: 16px;
}
.rank-icon {
  color: var(--text-main);
}
.score-icon {
  color: var(--accent-gold);
  margin-left: 8px;
}
.rank {
  color: var(--text-main);
  font-weight: bold;
  font-size: 0.9rem;
}
.score {
  color: var(--accent-gold);
  font-family: 'JetBrains Mono', monospace;
}
.auth-buttons {
  display: flex;
  gap: 10px;
  align-items: center;
}
.auth-buttons .btn {
  font-size: 0.85rem;
  padding: 8px 16px;
}

.title-enter-active,
.title-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.title-enter-from {
  opacity: 0;
  transform: translateY(4px);
}
.title-leave-to {
  opacity: 0;
}

@media (max-width: 768px) {
  .topnav {
    padding: 0 12px;
    background-color: rgba(20, 20, 22, 0.92);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }
  .mini-logo {
    display: inline-flex;
  }
  .route-name {
    font-size: 0.98rem;
  }
  .auth-buttons {
    gap: 6px;
  }
  .auth-buttons .btn {
    min-height: 36px;
    padding: 6px 12px;
    font-size: 0.75rem;
  }
  .user-stats {
    padding: 4px 10px;
    gap: 6px;
  }
  .score-icon {
    margin-left: 4px;
  }
  .logout-btn {
    margin-left: 6px;
    padding: 0;
  }
  .logout-text {
    display: none;
  }
}
</style>
