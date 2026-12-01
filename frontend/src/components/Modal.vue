<template>
  <Teleport to="body">
  <Transition name="modal">
    <div v-if="isOpen" class="modal-overlay" @click.self="close">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ title }}</h3>
          <button class="close-btn" @click="close"><XIcon class="icon-sm" /></button>
        </div>
        <div class="modal-body">
          <pre v-if="isCode">{{ message }}</pre>
          <p v-else>{{ message }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-primary" @click="close">OK</button>
        </div>
      </div>
    </div>
  </Transition>
  </Teleport>
</template>

<script setup>
import { XIcon } from 'lucide-vue-next'

const props = defineProps({
  isOpen: Boolean,
  title: String,
  message: String,
  isCode: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['close'])

const close = () => {
  emit('close')
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
}

.modal-content {
  background-color: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  width: 90%;
  max-width: 600px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.6);
  overflow: hidden;
}

.modal-header {
  padding: 16px 24px;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: var(--bg-panel-light);
}

.modal-header h3 {
  margin: 0;
  color: var(--text-main);
  font-size: 1.1rem;
  font-weight: 600;
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background-color: rgba(255, 255, 255, 0.1);
  color: var(--accent-red);
}

.icon-sm {
  width: 18px;
  height: 18px;
}

.modal-body {
  padding: 24px;
  overflow-y: auto;
  color: var(--text-muted);
  line-height: 1.6;
  font-size: 1rem;
}

.modal-body pre {
  background-color: var(--bg-dark);
  padding: 16px;
  border-radius: var(--radius);
  border: 1px solid var(--border-color);
  overflow-x: auto;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.9rem;
  color: var(--text-main);
  margin: 0;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid var(--border-color);
  display: flex;
  justify-content: flex-end;
  background-color: var(--bg-panel-light);
}

/* Vue Transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
  transform: scale(0.97) translateY(-10px);
}

/* Mobile: tampil sebagai bottom sheet */
@keyframes sheet-up {
  from { transform: translateY(100%); }
  to { transform: none; }
}
@media (max-width: 768px) {
  .modal-overlay {
    align-items: flex-end;
    width: 100%;
    height: 100%;
    padding: 0;
  }
  .modal-content {
    width: 100%;
    max-width: none;
    max-height: 88dvh;
    border-radius: 20px 20px 0 0;
    border-bottom: none;
    padding-bottom: var(--safe-bottom);
    animation: sheet-up 0.3s var(--ease-out);
    overflow-y: auto;
  }
  .modal-content::before {
    content: "";
    display: block;
    width: 40px;
    height: 4px;
    border-radius: 2px;
    background: var(--border-hover);
    margin: 10px auto 0;
  }
  .modal-header { padding: 12px 18px; }
  .modal-body { padding: 18px; }
}
</style>