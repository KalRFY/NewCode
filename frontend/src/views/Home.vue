<template>
  <div class="home-dashboard">
    <!-- Heads Up Premium Notification Banner -->
    <div class="notification-banner">
      <span class="banner-badge">Heads Up!</span>
      <p class="banner-text">Unlock the full potential of your account – confirm your email to enable the full dojo experience!</p>
    </div>

    <!-- Main Dashboard Grid Layout -->
    <div class="dashboard-grid">
      
      <!-- Left Panel: Interactive Filter Dashboard -->
      <div class="filter-panel card-panel glow-card">
        <div class="panel-header">
          <div class="title-with-icon">
            <TargetIcon class="header-icon yellow-text" />
            <h2>Suggested Challenge</h2>
          </div>
          <button class="settings-btn" title="Filter Settings">
            <SlidersIcon class="btn-icon" />
          </button>
        </div>

        <div class="filter-section">
          <div class="input-group">
            <label>Language</label>
            <div class="custom-select-wrapper">
              <CodeIcon class="select-icon" />
              <select v-model="selectedLanguage" class="custom-select">
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
              </select>
              <ChevronDownIcon class="chevron-icon" />
            </div>
          </div>

          <div class="input-group">
            <label>Focus Focus</label>
            <div class="custom-select-wrapper">
              <FlameIcon class="select-icon" />
              <select v-model="selectedFocus" class="custom-select">
                <option value="rank-up">Rank Up</option>
                <option value="fundamental">Fundamentals</option>
                <option value="algorithm">Algorithms</option>
              </select>
              <ChevronDownIcon class="chevron-icon" />
            </div>
          </div>
        </div>

        <div class="panel-footer-actions">
          <button class="btn btn-action-primary" @click="trainSuggested">
            <ZapIcon class="action-icon" />
            TRAIN
          </button>
          <button class="btn btn-action-secondary" @click="skipSuggested">
            <SkipForwardIcon class="action-icon" />
            SKIP
          </button>
        </div>

        <div class="search-bar-wrapper">
          <div class="search-input-container">
            <SearchIcon class="search-icon" />
            <input type="text" placeholder="Search for challenges..." v-model="searchQuery" />
          </div>
        </div>
      </div>

      <!-- Right Panel: Dynamic Selected Coding Challenge -->
      <div class="main-challenge-panel card-panel glow-card-blue">
        <template v-if="suggestedKata">
          <div class="challenge-header">
            <span class="kyu-badge" :class="'kyu-' + suggestedKata.difficulty">{{ suggestedKata.difficulty }} kyu</span>
            <h1 class="challenge-title">{{ suggestedKata.title }}</h1>
          </div>

          <!-- Series Indicator -->
          <div class="series-container">
            <div class="series-badge">PART OF SERIES 1/3</div>
            <div class="series-desc">
              This kata is part of a series on the {{ suggestedKata.title }}. After you solve this kata, you may move to the next one.
            </div>
          </div>

          <!-- Description Section -->
          <div class="challenge-body">
            <p class="desc-text">{{ suggestedKata.description }}</p>
            <div class="tag-list">
              <span class="tag-badge">ALGORITHMS</span>
              <span class="tag-badge">FUNDAMENTALS</span>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="empty-loader">
            <Loader2Icon class="spinner" />
            <p>Loading the next epic challenge...</p>
          </div>
        </template>
      </div>

    </div>

    <!-- Secondary Features & Prompts (Google Stitch Style) -->
    <div class="promo-section-grid">
      <!-- Card 1: Upgrade Promo -->
      <div class="promo-card upgrade-card">
        <CrownIcon class="promo-badge-icon red-glow" />
        <div class="promo-content">
          <h3>Upgrade To CodeStitch Red!</h3>
          <p>Support CodeStitch and get some fancy upgrades like Pro Stats, Head-to-head comparisons, No ads and more.</p>
          <button class="btn-text-link">LEARN MORE <ArrowRightIcon class="link-arrow" /></button>
        </div>
      </div>

      <!-- Card 2: Community Promo -->
      <div class="promo-card">
        <UsersIcon class="promo-badge-icon blue-glow" />
        <div class="promo-content">
          <h3>The community has spoken.</h3>
          <p>See the top three priorities that have been chosen by the community. Read the announcement.</p>
          <button class="btn-text-link">READ ANNOUNCEMENT <ArrowRightIcon class="link-arrow" /></button>
        </div>
      </div>

      <!-- Card 3: Earn Honor -->
      <div class="promo-card">
        <TrophyIcon class="promo-badge-icon gold-glow" />
        <div class="promo-content">
          <h3>Climb the ranks by solving Katas!</h3>
          <p>Your Kyu rank increases as you solve more problems. Complete Katas to reach 1st Kyu.</p>
          <button class="btn-text-link">LEARN MORE <ArrowRightIcon class="link-arrow" /></button>
        </div>
      </div>

      <!-- Card 4: Technical Challenges Info -->
      <div class="promo-card">
        <DatabaseIcon class="promo-badge-icon green-glow" />
        <div class="promo-content">
          <h3>Would You Pass the Google SQL Interview?</h3>
          <p>Test Yourself with These 7 Concepts. Study up for your next SQL interview with these interview questions.</p>
          <button class="btn-text-link">TEST YOURSELF <ArrowRightIcon class="link-arrow" /></button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../supabase'
import { 
  TargetIcon, SlidersIcon, ChevronDownIcon, CodeIcon, FlameIcon, 
  SearchIcon, ZapIcon, SkipForwardIcon, CrownIcon, UsersIcon, 
  TrophyIcon, DatabaseIcon, ArrowRightIcon, Loader2Icon 
} from 'lucide-vue-next'

const router = useRouter()

const selectedLanguage = ref('javascript')
const selectedFocus = ref('rank-up')
const searchQuery = ref('')

const suggestedKata = ref({
  id: '1',
  title: 'Decode the Morse code',
  difficulty: '6',
  description: 'In this kata you have to write a simple Morse code decoder. While the Morse code is now mostly superseded by voice and digital data communication channels, it still has its use in algorithmic thinking and patterns.'
})

// Fetch dynamis from Supabase if table has data
const fetchSuggestedKata = async () => {
  try {
    const { data, error } = await supabase
      .from('katas')
      .select('*')
      .limit(1)
    
    if (data && data.length > 0) {
      suggestedKata.value = data[0]
    }
  } catch (err) {
    console.error('Error fetching from Supabase, utilizing premium fallback local state:', err)
  }
}

onMounted(() => {
  fetchSuggestedKata()
})

const trainSuggested = () => {
  if (suggestedKata.value) {
    router.push('/kata/' + suggestedKata.value.id)
  }
}

const skipSuggested = () => {
  // Simulate next kata fetch
  suggestedKata.value = {
    id: '2',
    title: 'Multiply',
    difficulty: '8',
    description: 'This code does not execute properly. Try to figure out why and make the calculation correct.'
  }
}
</script>

<style scoped>
.home-dashboard {
  padding: 24px;
  overflow-y: auto;
  height: calc(100vh - 60px);
  background-color: var(--bg-dark);
}

/* Premium heads up banner */
.notification-banner {
  background: linear-gradient(90deg, #b91c1c, #991b1b);
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: var(--radius);
  padding: 12px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  box-shadow: 0 4px 20px rgba(185, 28, 28, 0.15);
}
.banner-badge {
  background-color: white;
  color: #b91c1c;
  font-weight: 800;
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 20px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
}
.banner-text {
  margin: 0;
  color: #fee2e2;
  font-size: 0.88rem;
  font-weight: 500;
}

/* Dashboard main columns */
.dashboard-grid {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.card-panel {
  background-color: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  padding: 24px;
  display: flex;
  flex-direction: column;
}

/* Glowing effects inspired by Google Stitch */
.glow-card {
  position: relative;
  transition: border-color 0.3s ease;
}
.glow-card::after {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  border-radius: var(--radius);
  border: 1px solid var(--accent-gold);
  opacity: 0.15;
  pointer-events: none;
}
.glow-card-blue {
  position: relative;
}
.glow-card-blue::after {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  border-radius: var(--radius);
  border: 1px solid var(--accent-blue);
  opacity: 0.2;
  pointer-events: none;
}

/* Left panel styles */
.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.title-with-icon {
  display: flex;
  align-items: center;
  gap: 8px;
}
.header-icon {
  width: 20px;
  height: 20px;
}
.yellow-text {
  color: var(--accent-gold);
}
.panel-header h2 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}
.settings-btn {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  transition: all 0.2s;
}
.settings-btn:hover {
  background-color: var(--bg-hover);
  color: var(--text-main);
}
.btn-icon {
  width: 18px;
  height: 18px;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}
.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.input-group label {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-weight: 700;
  color: var(--text-muted);
}
.custom-select-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}
.select-icon {
  position: absolute;
  left: 12px;
  width: 16px;
  height: 16px;
  color: var(--text-muted);
  pointer-events: none;
}
.chevron-icon {
  position: absolute;
  right: 12px;
  width: 16px;
  height: 16px;
  color: var(--text-muted);
  pointer-events: none;
}
.custom-select {
  width: 100%;
  background-color: var(--bg-panel-light);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 12px 35px 12px 38px;
  border-radius: var(--radius-sm);
  font-weight: 600;
  font-size: 0.9rem;
  appearance: none;
  cursor: pointer;
  transition: all 0.2s;
}
.custom-select:hover, .custom-select:focus {
  border-color: var(--border-hover);
  background-color: var(--bg-hover);
  outline: none;
}

.panel-footer-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 20px;
}
.btn-action-primary {
  background: var(--accent-gold);
  color: #0c0c0e;
  border: none;
  font-weight: 800;
}
.btn-action-primary:hover {
  background-color: #ffd54f;
  transform: translateY(-1px);
}
.btn-action-secondary {
  background-color: var(--bg-panel-light);
  color: var(--text-main);
  border: 1px solid var(--border-color);
}
.action-icon {
  width: 15px;
  height: 15px;
}

.search-bar-wrapper {
  border-top: 1px solid var(--border-color);
  padding-top: 16px;
}
.search-input-container {
  position: relative;
  display: flex;
  align-items: center;
}
.search-icon {
  position: absolute;
  left: 12px;
  width: 16px;
  height: 16px;
  color: var(--text-muted);
}
.search-input-container input {
  width: 100%;
  background-color: var(--bg-panel-light);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 10px 12px 10px 38px;
  border-radius: var(--radius-sm);
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s;
}
.search-input-container input:focus {
  border-color: var(--border-hover);
  background-color: var(--bg-hover);
  outline: none;
}

/* Right panel styles */
.challenge-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.challenge-title {
  margin: 0;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.series-container {
  background-color: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  display: flex;
  margin-bottom: 24px;
  overflow: hidden;
}
.series-badge {
  background-color: var(--border-color);
  color: var(--text-main);
  font-weight: 700;
  font-size: 0.7rem;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
}
.series-desc {
  padding: 12px 16px;
  font-size: 0.85rem;
  color: var(--text-muted);
  line-height: 1.4;
}

.challenge-body {
  display: flex;
  flex-direction: column;
  flex: 1;
}
.desc-text {
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--text-muted);
  margin: 0 0 24px 0;
}
.tag-list {
  display: flex;
  gap: 8px;
  margin-top: auto;
}
.tag-badge {
  background-color: rgba(255, 255, 255, 0.04);
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  padding: 4px 10px;
  border-radius: 4px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.05em;
}

/* Secondary Feature cards */
.promo-section-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
  margin-top: 12px;
}
.promo-card {
  background-color: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  padding: 20px;
  display: flex;
  gap: 16px;
  transition: all 0.2s ease;
}
.promo-card:hover {
  transform: translateY(-2px);
  border-color: var(--border-hover);
}
.promo-badge-icon {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  margin-top: 2px;
}
.red-glow { color: var(--accent-red); }
.blue-glow { color: var(--accent-blue); }
.gold-glow { color: var(--accent-gold); }
.green-glow { color: var(--accent-green); }

.promo-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.promo-content h3 {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
}
.promo-content p {
  margin: 0;
  font-size: 0.8rem;
  line-height: 1.4;
  color: var(--text-muted);
}
.btn-text-link {
  background: none;
  border: none;
  color: var(--accent-blue);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  padding: 0;
  margin-top: 4px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  text-align: left;
  transition: color 0.2s;
}
.btn-text-link:hover {
  color: #60a5fa;
}
.link-arrow {
  width: 12px;
  height: 12px;
}

.empty-loader {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  color: var(--text-muted);
  gap: 12px;
}
.spinner {
  width: 32px;
  height: 32px;
  animation: spin 1.2s linear infinite;
  color: var(--accent-blue);
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style>

