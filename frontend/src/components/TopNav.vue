<template>
  <div class="topnav">
    <div class="left-section">
      <span class="route-name">{{ $route.name === 'problem' ? 'Kata Training' : 'Home' }}</span>
    </div>
    <div class="right-section">
      <template v-if="isLoggedIn">
        <div class="user-stats" title="Katas Solved">
          <ShieldIcon class="stat-icon rank-icon" />
          <span class="rank">{{ computedRank }}</span>
          <HexagonIcon class="stat-icon score-icon" />
          <span class="score">{{ userSolvedCount }}</span>
        </div>
        <button class="btn btn-ghost" @click="handleSignOut" style="margin-left:10px; padding:4px 8px; font-size:0.75rem;">Logout</button>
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
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ShieldIcon, HexagonIcon } from 'lucide-vue-next'
import AuthModal from './AuthModal.vue'
import { currentUser, userSolvedCount, computedRank, signOut } from '../composables/useAuth'

const isLoggedIn = computed(() => !!currentUser.value)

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
  height: 60px;
  background-color: var(--bg-panel);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
}
.left-section {
  font-weight: 500;
  color: var(--text-muted);
  text-transform: capitalize;
}
.right-section {
  display: flex;
  align-items: center;
}
.user-stats {
  display: flex;
  align-items: center;
  gap: 8px;
  background-color: var(--bg-dark);
  padding: 5px 15px;
  border-radius: 20px;
  border: 1px solid var(--border-color);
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
</style>
