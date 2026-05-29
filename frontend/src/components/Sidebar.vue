<template>
  <div class="sidebar">
    <div class="logo">
      <div class="logo-icon">C<span>S</span></div>
    </div>
    <div class="nav-items">
      <router-link to="/" class="nav-item" title="Dojo Arena">
        <SwordsIcon class="icon" />
        <div class="indicator"></div>
      </router-link>
      <router-link to="/learn" class="nav-item" title="Scrolls of Knowledge">
        <ScrollIcon class="icon" />
        <div class="indicator"></div>
      </router-link>
      <router-link to="/modules" class="nav-item" title="Learning Modules">
        <LibraryIcon class="icon" />
        <div class="indicator"></div>
      </router-link>
      <router-link to="/profile" class="nav-item" title="Warrior Profile">
        <ShieldIcon class="icon" />
        <div class="indicator"></div>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { SwordsIcon, ShieldIcon, ScrollIcon, LibraryIcon } from 'lucide-vue-next'
</script>

<style scoped>
.sidebar {
  width: 72px;
  background-color: var(--bg-panel);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
  z-index: 100;
}
.logo {
  margin-bottom: 40px;
}
.logo-icon {
  width: 44px;
  height: 44px;
  background: linear-gradient(135deg, var(--accent-red), #991b1b);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 1.25rem;
  border-radius: 12px;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.25);
  transition: all 0.3s ease;
  position: relative;
  letter-spacing: -1px;
}
.logo-icon span {
  color: var(--accent-gold);
}
.logo-icon:hover {
  transform: rotate(-5deg) scale(1.05);
  box-shadow: 0 6px 16px rgba(239, 68, 68, 0.4);
}
.nav-items {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}
.nav-item {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  text-decoration: none;
  height: 48px;
  width: 100%;
  position: relative;
  transition: color 0.2s ease;
}
.icon {
  width: 20px;
  height: 20px;
  transition: transform 0.2s ease;
}
.nav-item:hover {
  color: var(--text-main);
}
.nav-item:hover .icon {
  transform: scale(1.1);
}
.nav-item.router-link-active {
  color: var(--accent-gold);
}
.indicator {
  position: absolute;
  right: 0;
  top: 15%;
  height: 70%;
  width: 3px;
  background-color: var(--accent-gold);
  border-top-left-radius: 4px;
  border-bottom-left-radius: 4px;
  opacity: 0;
  transform: scaleY(0.3);
  transition: all 0.2s ease;
}
.nav-item.router-link-active .indicator {
  opacity: 1;
  transform: scaleY(1);
  box-shadow: -2px 0 8px var(--accent-gold);
}
</style>


