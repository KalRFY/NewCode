<template>
  <Teleport to="body">
  <Transition name="modal">
    <div v-if="isOpen" class="modal-overlay" @click.self="close">
      <div class="modal-content auth-card">
        <div class="modal-header">
          <h3>{{ successMessage ? '⛩️ Dojo Arena' : (isRegister ? 'Create Account' : 'Welcome Back') }}</h3>
          <button class="close-btn" @click="close">×</button>
        </div>
        <div class="modal-body">
          <!-- State A: Premium Success Screen -->
          <div v-if="successMessage" class="success-screen flex flex-col items-center text-center">
            <div class="success-icon-wrapper">
              <CheckCircleIcon class="success-icon" />
            </div>
            <h4 class="success-title">Pendaftaran Berhasil!</h4>
            <p class="success-desc">{{ successMessage }}</p>
            <button class="btn btn-success w-full close-success-btn" @click="handleSuccessConfirm">
              MASUK DOJO
            </button>
          </div>

          <!-- State B: Regular Signup/Login Form -->
          <div v-else>
            <p class="subtitle">{{ isRegister ? 'Join the training dojo today.' : 'Sign in to continue your training.' }}</p>
            
            <!-- Inline Premium Error Banner -->
            <div v-if="errorMessage" class="error-banner flex items-center gap-2">
              <AlertCircleIcon class="error-icon" />
              <span>{{ errorMessage }}</span>
            </div>

            <form class="auth-form" @submit.prevent="handleSubmit">
              <div class="form-group" v-if="isRegister">
                <label>Username</label>
                <input type="text" v-model="username" placeholder="CodeNinja99" required />
              </div>
              
              <div class="form-group">
                <label>Email</label>
                <input type="email" v-model="email" placeholder="ninja@example.com" required />
              </div>
              
              <div class="form-group">
                <label>Password</label>
                <input type="password" v-model="password" placeholder="••••••••" required />
              </div>
              
              <button type="submit" class="btn btn-primary w-full submit-btn" :disabled="loading">
                {{ loading ? 'Processing...' : (isRegister ? 'SIGN UP' : 'SIGN IN') }}
              </button>
            </form>
            
            <div class="auth-footer">
              <span v-if="isRegister">Already have an account? <a href="#" @click.prevent="isRegister = false">Sign In</a></span>
              <span v-else>New to the dojo? <a href="#" @click.prevent="isRegister = true">Create Account</a></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'
import { supabase } from '../supabase'
import { CheckCircleIcon, AlertCircleIcon } from 'lucide-vue-next'

const props = defineProps({
  isOpen: Boolean,
  initialMode: {
    type: String,
    default: 'login'
  }
})

const emit = defineEmits(['close', 'success'])

const isRegister = ref(props.initialMode === 'register')
const email = ref('')
const password = ref('')
const username = ref('')
const loading = ref(false)

const errorMessage = ref('')
const successMessage = ref('')

watch(() => props.isOpen, (newVal) => {
  if (newVal) {
    isRegister.value = props.initialMode === 'register'
    email.value = ''
    password.value = ''
    username.value = ''
    errorMessage.value = ''
    successMessage.value = ''
  }
})

const close = () => {
  emit('close')
}

const handleSuccessConfirm = () => {
  emit('success')
  close()
}

const handleSubmit = async () => {
  loading.value = true
  errorMessage.value = ''
  successMessage.value = ''
  try {
    if (isRegister.value) {
      const { error } = await supabase.auth.signUp({
        email: email.value,
        password: password.value,
        options: {
          data: {
            username: username.value
          }
        }
      })
      if (error) throw error
      successMessage.value = 'Akun Dojo Anda berhasil dibuat! Silakan periksa kotak masuk email Anda untuk melakukan verifikasi akun.'
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.value,
        password: password.value
      })
      if (error) throw error
      emit('success')
      close()
    }
  } catch (error) {
    errorMessage.value = error.message || 'Terjadi kesalahan saat memproses data.'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(8px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-content {
  background-color: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  width: 100%;
  max-width: 420px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.modal-header {
  padding: 24px 24px 12px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h3 {
  margin: 0;
  color: var(--text-main);
  font-size: 1.35rem;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-muted);
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  line-height: 1;
  transition: color 0.2s;
}

.close-btn:hover {
  color: var(--text-main);
}

.modal-body {
  padding: 0 24px 32px 24px;
}

.subtitle {
  margin: 0 0 20px 0;
  color: var(--text-muted);
  font-size: 0.9rem;
  font-weight: 500;
}

/* Inline Premium Error Banner */
.error-banner {
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  color: #f87171;
  padding: 10px 14px;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 20px;
}
.error-icon {
  width: 16px;
  height: 16px;
  flex-shrink: 0;
}

/* Success Screen Styles */
.success-screen {
  padding: 12px 0 0 0;
}
.success-icon-wrapper {
  background-color: rgba(16, 185, 129, 0.1);
  padding: 16px;
  border-radius: 50%;
  margin-bottom: 20px;
  display: inline-flex;
  border: 1px solid rgba(16, 185, 129, 0.2);
}
.success-icon {
  width: 48px;
  height: 48px;
  color: var(--accent-green);
}
.success-title {
  margin: 0 0 10px 0;
  font-size: 1.25rem;
  font-weight: 800;
}
.success-desc {
  font-size: 0.9rem;
  color: var(--text-muted);
  line-height: 1.5;
  margin: 0 0 24px 0;
}
.close-success-btn {
  padding: 12px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.form-group input {
  background-color: var(--bg-dark);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 12px 16px;
  border-radius: var(--radius-sm);
  font-family: inherit;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  outline: none;
}

.form-group input:focus {
  border-color: var(--border-hover);
  background-color: var(--bg-hover);
}

.submit-btn {
  margin-top: 10px;
  padding: 12px;
  font-size: 0.95rem;
  background-color: var(--accent-gold);
  color: #fff;
  border: none;
  font-weight: 800;
}
.submit-btn:hover {
  background-color: #ffd54f;
}

.auth-footer {
  margin-top: 20px;
  text-align: center;
  color: var(--text-muted);
  font-size: 0.85rem;
  font-weight: 500;
}

.auth-footer a {
  color: var(--accent-gold);
  font-weight: 700;
  text-decoration: none;
}

.auth-footer a:hover {
  text-decoration: underline;
}

.w-full {
  width: 100%;
}

/* Modal Transition */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .modal-content {
  animation: modal-pop 0.3s ease-out;
}

@keyframes modal-pop {
  0% { transform: scale(0.95) translateY(10px); opacity: 0; }
  100% { transform: scale(1) translateY(0); opacity: 1; }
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
  .form-group input { font-size: 16px; }
  .modal-header { padding: 16px 20px 8px; }
  .modal-body { padding: 0 20px 24px; }
}
</style>
