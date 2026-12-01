<template>
  <div class="learn-page">
    <div class="content-wrapper">
      <div class="header-section">
        <h1>Language Tracks</h1>
        <p class="subtitle">Master a new programming language through bite-sized explanations and exercises.</p>
      </div>
      
      <div class="tracks-grid">
        <!-- Python Track -->
        <div class="track-card reveal">
          <div class="track-header">
            <div class="lang-icon python-icon">Py</div>
            <div class="track-title-wrapper">
              <h3>Python Fundamentals</h3>
              <span class="badge">Beginner</span>
            </div>
          </div>
          <div class="track-content">
            <p class="desc">
              Python is a high-level, interpreted programming language known for its strict readability and simplicity. It's the go-to choice for Data Science, AI, and backend web development.
            </p>
            <div class="modules">
              <h4>Course Modules:</h4>
              <ul>
                <li><span class="dot"></span> Variables & Data Types</li>
                <li><span class="dot"></span> Control Flow (If/Else)</li>
                <li><span class="dot"></span> Loops & Functions</li>
                <li><span class="dot"></span> Lists & Dictionaries</li>
              </ul>
            </div>
          </div>
          <div class="track-footer">
            <button class="btn btn-outline w-full" @click="$router.push('/learn/python-basics')">Cheatsheet</button>
            <button class="btn btn-primary w-full" @click="startCourse('python')">Start Learning</button>
          </div>
        </div>
        
        <!-- JavaScript Track -->
        <div class="track-card reveal">
          <div class="track-header">
            <div class="lang-icon js-icon">JS</div>
            <div class="track-title-wrapper">
              <h3>Modern JavaScript</h3>
              <span class="badge">Intermediate</span>
            </div>
          </div>
          <div class="track-content">
            <p class="desc">
              The native language of the web. Learn ES6+ features, asynchronous programming, and how to build highly interactive user interfaces.
            </p>
            <div class="modules">
              <h4>Course Modules:</h4>
              <ul>
                <li><span class="dot"></span> Let, Const, & Arrow Functions</li>
                <li><span class="dot"></span> Array Methods (Map, Filter)</li>
                <li><span class="dot"></span> Promises & Async/Await</li>
                <li><span class="dot"></span> DOM Manipulation</li>
              </ul>
            </div>
          </div>
          <div class="track-footer">
            <button class="btn btn-primary w-full" @click="startCourse('javascript')">Start Learning</button>
          </div>
        </div>

        <!-- Node.js Track -->
        <div class="track-card reveal">
          <div class="track-header">
            <div class="lang-icon node-icon">Nd</div>
            <div class="track-title-wrapper">
              <h3>Node.js Essentials</h3>
              <span class="badge">Intermediate</span>
            </div>
          </div>
          <div class="track-content">
            <p class="desc">
              JavaScript di server. Pelajari module system, HTTP, file system, streams, Express, autentikasi, hingga deployment produksi.
            </p>
            <div class="modules">
              <h4>Course Modules:</h4>
              <ul>
                <li><span class="dot"></span> Modules & Built-in APIs (fs, path, http)</li>
                <li><span class="dot"></span> Express, Middleware & REST</li>
                <li><span class="dot"></span> Streams, Buffers & EventEmitter</li>
                <li><span class="dot"></span> Auth, Database & Deployment</li>
              </ul>
            </div>
          </div>
          <div class="track-footer">
            <button class="btn btn-primary w-full" @click="startCourse('nodejs')">Start Learning</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const startCourse = (lang) => {
  const routes = {
    python: '/learn/python',
    javascript: '/learn/javascript-basics',
    nodejs: '/learn/nodejs-basics'
  }
  router.push(routes[lang] || '/learn')
}
</script>

<style scoped>
.learn-page {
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
  border-color: #444;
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

.python-icon {
  background: linear-gradient(135deg, #3776AB 0%, #FFD43B 100%);
  color: #fff;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
}

.js-icon {
  background: linear-gradient(135deg, #F7DF1E 0%, #D4B800 100%);
  color: #000;
}

.node-icon {
  background: linear-gradient(135deg, #68A063 0%, #3C873A 100%);
  color: #fff;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.3);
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

.modules {
  background-color: var(--bg-dark);
  padding: 15px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  margin-bottom: 25px;
}

.modules h4 {
  margin: 0 0 10px 0;
  color: var(--text-main);
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.modules ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.modules li {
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
  .learn-page {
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
