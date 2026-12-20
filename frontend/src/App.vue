<template>
  <!-- Landing page tampil layar penuh, tanpa sidebar & header aplikasi -->
  <router-view v-if="route.meta.landing" />
  <div v-else class="app-container" :class="{ 'focus-mode': route.meta.focus }">
    <Sidebar />
    <div class="main-content">
      <TopNav />
      <div class="page-container" ref="pageContainer">
        <router-view v-slot="{ Component }">
          <transition name="page" mode="out-in">
            <component :is="Component" :key="route.path" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import TopNav from './components/TopNav.vue'
import { initAuth } from './composables/useAuth'

const route = useRoute()
const pageContainer = ref(null)

// Halaman baru selalu mulai dari atas
watch(() => route.path, () => {
  if (pageContainer.value) pageContainer.value.scrollTop = 0
})

onMounted(() => {
  initAuth()
})
</script>

<style>
.app-container {
  display: flex;
  height: 100vh;
  height: 100dvh;
  width: 100%;
  overflow: hidden;
}

.main-content {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-container {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;
  -webkit-overflow-scrolling: touch;
}

@media (max-width: 768px) {
  .page-container {
    /* ruang untuk navigasi bawah */
    padding-bottom: calc(var(--bottomnav-h) + var(--safe-bottom));
  }
  .focus-mode .page-container {
    padding-bottom: 0;
  }
  /* Navigasi bawah disembunyikan di mode fokus (mis. editor soal) */
  .focus-mode .sidebar {
    transform: translateY(110%);
  }
}
</style>
