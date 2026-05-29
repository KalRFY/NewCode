<template>
  <div class="app-container">
    <Sidebar />
    <div class="main-content">
      <TopNav />
      <div class="page-container">
        <router-view></router-view>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import Sidebar from './components/Sidebar.vue'
import TopNav from './components/TopNav.vue'
import { initAuth } from './composables/useAuth'

onMounted(() => {
  initAuth()
})
</script>

<style>
.app-container {
  display: flex;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-container {
  flex: 1;
  overflow-y: auto;
  position: relative;
}
</style>
