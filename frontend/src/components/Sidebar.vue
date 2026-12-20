<template>
  <nav class="sidebar" aria-label="Navigasi utama">
    <router-link to="/" class="logo" aria-label="Halaman depan NewCode">
      <div class="logo-icon">C<span>S</span></div>
    </router-link>
    <div class="nav-items">
      <router-link
        v-for="item in items"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :class="{ active: isActive(item) }"
        :title="item.title"
      >
        <component :is="item.icon" class="icon" />
        <span class="nav-label">{{ item.label }}</span>
        <div class="indicator"></div>
      </router-link>
    </div>
  </nav>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { SwordsIcon, ShieldIcon, ScrollIcon, LibraryIcon } from 'lucide-vue-next'

const route = useRoute()

const items = [
  { to: '/dojo', label: 'Home', title: 'Dojo Arena', icon: SwordsIcon, match: ['/dojo', '/kata'] },
  { to: '/learn', label: 'Learn', title: 'Scrolls of Knowledge', icon: ScrollIcon, match: ['/learn'] },
  { to: '/modules', label: 'Modules', title: 'Learning Modules', icon: LibraryIcon, match: ['/modules'] },
  { to: '/profile', label: 'Profile', title: 'Warrior Profile', icon: ShieldIcon, match: ['/profile'] }
]

const isActive = (item) =>
  item.match.some((m) => (m === '/' ? route.path === '/' : route.path.startsWith(m)))
</script>

<style scoped>
.sidebar {
  width: 72px;
  flex-shrink: 0;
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
  text-decoration: none;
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
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.25);
  transition: all 0.3s ease;
  letter-spacing: -1px;
}
.logo-icon span {
  color: var(--accent-gold);
}
.logo:hover .logo-icon {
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
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: var(--text-muted);
  text-decoration: none;
  height: 56px;
  width: 100%;
  position: relative;
  transition: color 0.2s ease;
}
.icon {
  width: 20px;
  height: 20px;
  transition: transform 0.2s ease;
}
.nav-label {
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}
.nav-item:hover {
  color: var(--text-main);
}
.nav-item:hover .icon {
  transform: scale(1.1);
}
.nav-item.active {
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
.nav-item.active .indicator {
  opacity: 1;
  transform: scaleY(1);
  box-shadow: -2px 0 8px var(--accent-gold);
}

/* ===== Mobile: jadi navigasi bawah ===== */
@media (max-width: 768px) {
  .sidebar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    width: 100%;
    height: calc(var(--bottomnav-h) + var(--safe-bottom));
    padding: 0 8px var(--safe-bottom);
    flex-direction: row;
    border-right: none;
    border-top: 1px solid var(--border-color);
    background-color: rgba(20, 20, 22, 0.97);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    transition: transform 0.25s var(--ease-out);
  }
  .logo {
    display: none;
  }
  .nav-items {
    flex-direction: row;
    gap: 0;
    height: 100%;
  }
  .nav-item {
    flex: 1;
    height: 100%;
  }
  .nav-label {
    font-size: 0.68rem;
  }
  .icon {
    width: 22px;
    height: 22px;
  }
  .nav-item.active .icon {
    transform: translateY(-1px);
  }
  .indicator {
    top: 0;
    right: auto;
    left: 30%;
    width: 40%;
    height: 3px;
    border-radius: 0 0 4px 4px;
    transform: scaleX(0.3);
  }
  .nav-item.active .indicator {
    transform: scaleX(1);
    box-shadow: 0 2px 8px var(--accent-gold);
  }
}
</style>
