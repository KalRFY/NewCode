<template>
  <div class="modules-page">
    <div class="content-wrapper">
      <div class="header-section">
        <h1>Learning Modules</h1>
        <p class="subtitle">Structured paths to mastery. Follow curated curriculums to ace your interviews and level up.</p>
      </div>
      
      <div class="tracks-grid">
        <!-- Blind 75 Module -->
        <div class="track-card reveal">
          <div class="track-header">
            <div class="lang-icon blind-icon">75</div>
            <div class="track-title-wrapper">
              <h3>Blind 75</h3>
              <span class="badge">Interview Prep</span>
            </div>
          </div>
          <div class="track-content">
            <p class="desc">
              Curated list of the top 75 LeetCode questions to ace your technical interviews. Covers fundamental data structures and algorithms.
            </p>
            <div class="modules-list">
              <h4>Topics Include:</h4>
              <ul>
                <li><span class="dot"></span> Arrays & Hashing</li>
                <li><span class="dot"></span> Two Pointers</li>
                <li><span class="dot"></span> Sliding Window</li>
                <li><span class="dot"></span> Dynamic Programming</li>
              </ul>
            </div>
          </div>
          <div class="track-footer">
            <router-link to="/modules/blind-75" class="btn btn-primary w-full">Open Module</router-link>
          </div>
        </div>
        
        <!-- Road to Easy Module -->
        <div class="track-card reveal">
          <div class="track-header">
            <div class="lang-icon ds-icon">E</div>
            <div class="track-title-wrapper">
              <h3>Road to Easy</h3>
              <span class="badge">Beginner</span>
            </div>
          </div>
          <div class="track-content">
            <p class="desc">
              Progressive Python exercises designed for absolute beginners to bridge the gap to LeetCode Easy problems like Two Sum.
            </p>
            <div class="modules-list">
              <h4>Topics Include:</h4>
              <ul>
                <li><span class="dot"></span> Basic Variables & Math</li>
                <li><span class="dot"></span> Conditionals</li>
                <li><span class="dot"></span> Loops & Arrays</li>
                <li><span class="dot"></span> Hash Maps (Dictionaries)</li>
              </ul>
            </div>
          </div>
          <div class="track-footer">
            <router-link to="/modules/road-to-easy" class="btn btn-primary w-full">Open Module</router-link>
          </div>
        </div>
        
        <!-- GoTo Module -->
        <div class="track-card reveal">
          <div class="track-header">
            <div class="lang-icon" style="background: linear-gradient(135deg, #00aa5b, #008744); color: white;">G</div>
            <div class="track-title-wrapper">
              <h3>GoTo Interview Prep</h3>
              <span class="badge" style="border-color: #00aa5b; color: #00aa5b;">Company</span>
            </div>
          </div>
          <div class="track-content">
            <p class="desc">
              Real interview questions sourced from GoTo technical assessments.
            </p>
            <div class="modules-list">
              <h4>Topics Include:</h4>
              <ul>
                <li><span class="dot"></span> String Manipulation</li>
                <li><span class="dot"></span> Algorithms</li>
              </ul>
            </div>
          </div>
          <div class="track-footer">
            <router-link to="/modules/goto" class="btn btn-primary w-full">Open Module</router-link>
          </div>
        </div>

        <!-- Grab Module -->
        <div class="track-card reveal">
          <div class="track-header">
            <div class="lang-icon" style="background: linear-gradient(135deg, #00b14f, #009140); color: white;">Gr</div>
            <div class="track-title-wrapper">
              <h3>Grab Interview Prep</h3>
              <span class="badge" style="border-color: #00b14f; color: #00b14f;">Company</span>
            </div>
          </div>
          <div class="track-content">
            <p class="desc">
              Real interview questions sourced from Grab technical assessments.
            </p>
            <div class="modules-list">
              <h4>Topics Include:</h4>
              <ul>
                <li><span class="dot"></span> Streams / RxJS</li>
                <li><span class="dot"></span> System Design Concepts</li>
              </ul>
            </div>
          </div>
          <div class="track-footer">
            <router-link to="/modules/grab" class="btn btn-primary w-full">Open Module</router-link>
          </div>
        </div>

        <!-- IBM Module -->
        <div class="track-card reveal">
          <div class="track-header">
            <div class="lang-icon" style="background: linear-gradient(135deg, #0f62fe, #002d9c); color: white;">I</div>
            <div class="track-title-wrapper">
              <h3>IBM Interview Prep</h3>
              <span class="badge" style="border-color: #0f62fe; color: #0f62fe;">Company</span>
            </div>
          </div>
          <div class="track-content">
            <p class="desc">
              Real interview questions sourced from IBM technical assessments.
            </p>
            <div class="modules-list">
              <h4>Topics Include:</h4>
              <ul>
                <li><span class="dot"></span> Palindromes</li>
                <li><span class="dot"></span> Array Weights</li>
              </ul>
            </div>
          </div>
          <div class="track-footer">
            <router-link to="/modules/ibm" class="btn btn-primary w-full">Open Module</router-link>
          </div>
        </div>

      </div>
    </div>
  </div>
</template>

<style scoped>
.modules-page {
  padding: 40px;
  overflow-y: auto;
  height: 100%;
}

.content-wrapper {
  max-width: 1000px;
  margin: 0 auto;
}

.header-section {
  margin-bottom: 40px;
}

.header-section h1 {
  margin: 0 0 10px 0;
  color: var(--text-main);
  font-size: 2.2rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.subtitle {
  color: var(--text-muted);
  font-size: 1.1rem;
  margin: 0;
}

.tracks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
  gap: 30px;
}

.track-card {
  background-color: var(--bg-panel);
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  padding: 25px;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.track-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.4);
  border-color: rgba(250, 204, 21, 0.4);
}

.track-header {
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 20px;
}

.lang-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.4rem;
  font-family: 'JetBrains Mono', monospace;
  color: white;
}

.blind-icon {
  background: linear-gradient(135deg, #e11d48 0%, #f43f5e 100%);
  color: #fff;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
}

.ds-icon {
  background: linear-gradient(135deg, #0284c7 0%, #38bdf8 100%);
  color: #fff;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
}

.track-title-wrapper h3 {
  margin: 0 0 5px 0;
  font-size: 1.3rem;
  color: var(--text-main);
}

.badge {
  background-color: var(--bg-panel-light);
  color: var(--text-muted);
  padding: 3px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 1px solid var(--border-color);
}

.track-content {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.desc {
  color: var(--text-muted);
  line-height: 1.6;
  margin: 0 0 20px 0;
  font-size: 0.95rem;
}

.modules-list {
  background-color: var(--bg-dark);
  padding: 15px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  margin-bottom: 25px;
}

.modules-list h4 {
  margin: 0 0 10px 0;
  color: var(--text-main);
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.modules-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modules-list li {
  color: var(--text-muted);
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 10px;
}

.dot {
  width: 6px;
  height: 6px;
  background-color: var(--accent-gold);
  border-radius: 50%;
  display: inline-block;
}

.track-footer {
  margin-top: auto;
}

.w-full {
  width: 100%;
}

.btn {
  padding: 8px 16px; border-radius: 8px; font-weight: 600; cursor: pointer; transition: all 0.2s;
  text-decoration: none; display: inline-flex; align-items: center; justify-content: center;
}
.btn-primary {
  background: var(--accent-gold); color: #1e1e1e; border: none;
}
.btn-primary:hover { background: #facc15; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(250,204,21,0.2); }

.track-footer {
  display: flex;
  gap: 12px;
  margin-top: auto;
}
.track-card {
  border-radius: var(--radius-lg);
}
.track-card:nth-child(2) { animation-delay: 60ms; }
.track-card:nth-child(3) { animation-delay: 120ms; }
.track-card:nth-child(4) { animation-delay: 180ms; }
.track-card:nth-child(5) { animation-delay: 240ms; }
.track-card:active { transform: scale(0.99); }

@media (max-width: 768px) {
  .modules-page {
    padding: 20px var(--page-pad) 32px;
    height: auto;
    overflow: visible;
  }
  .header-section {
    margin-bottom: 22px;
  }
  .header-section h1 {
    font-size: 1.65rem;
  }
  .subtitle {
    font-size: 0.95rem;
    line-height: 1.5;
  }
  .tracks-grid {
    gap: 16px;
  }
  .track-card {
    padding: 18px;
  }
  .track-card:hover {
    transform: none;
  }
  .track-header {
    margin-bottom: 14px;
  }
  .lang-icon {
    width: 44px;
    height: 44px;
    font-size: 1.15rem;
  }
  .track-title-wrapper h3 {
    font-size: 1.1rem;
  }
  .desc {
    font-size: 0.9rem;
  }
}
</style>
