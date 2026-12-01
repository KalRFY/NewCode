<template>
  <div class="markdown-body" ref="markdownContainer" v-html="renderedMarkdown"></div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { marked } from 'marked';
import hljs from 'highlight.js';
import 'highlight.js/styles/github-dark.css'; // Dark theme for syntax highlighting
import katex from 'katex';
import 'katex/dist/katex.min.css';

const props = defineProps({
  content: {
    type: String,
    required: true,
    default: ''
  }
});

const markdownContainer = ref(null);

// Configure custom marked extensions for LaTeX Math
const inlineMath = {
  name: 'inlineMath',
  level: 'inline',
  start(src) { return src.indexOf('$'); },
  tokenizer(src) {
    // Standard inline math matching (e.g. $e = mc^2$ or $a$) without space padding
    const match = src.match(/^\$([^\s$][^$\n]*?[^\s$]|[^\s$])\$/);
    if (match) {
      return {
        type: 'inlineMath',
        raw: match[0],
        text: match[1].trim()
      };
    }
  },
  renderer(token) {
    try {
      return katex.renderToString(token.text, { displayMode: false, throwOnError: false });
    } catch (err) {
      return token.raw;
    }
  }
};

const blockMath = {
  name: 'blockMath',
  level: 'block',
  start(src) { return src.indexOf('$$'); },
  tokenizer(src) {
    const match = src.match(/^\$\$([\s\S]+?)\$\$/);
    if (match) {
      return {
        type: 'blockMath',
        raw: match[0],
        text: match[1].trim()
      };
    }
  },
  renderer(token) {
    try {
      return `<div class="math-block">${katex.renderToString(token.text, { displayMode: true, throwOnError: false })}</div>`;
    } catch (err) {
      return `<div class="math-block-error">${token.raw}</div>`;
    }
  }
};

// Custom marked renderer for premium Code Blocks with Headers and Copy Button
const customRenderer = {
  code({ text, lang }) {
    const language = lang || 'plaintext';
    let highlightedCode;
    
    if (language && hljs.getLanguage(language)) {
      try {
        highlightedCode = hljs.highlight(text, { language }).value;
      } catch (err) {
        highlightedCode = hljs.highlightAuto(text).value;
      }
    } else {
      highlightedCode = hljs.highlightAuto(text).value;
    }

    const escapedCode = encodeURIComponent(text);

    return `
      <div class="code-block-container">
        <div class="code-block-header">
          <span class="code-block-lang">${language}</span>
          <button class="copy-code-btn" data-code="${escapedCode}">
            <svg class="copy-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
            <span class="copy-text">Copy code</span>
          </button>
        </div>
        <pre><code class="hljs ${language}">${highlightedCode}</code></pre>
      </div>
    `;
  }
};

// Use the extensions and renderer
marked.use({ 
  extensions: [blockMath, inlineMath],
  renderer: customRenderer,
  breaks: true,
  gfm: true
});

const renderedMarkdown = computed(() => {
  if (!props.content) return '';
  return marked(props.content);
});

// Clipboard Copy Handler
const handleCopyClick = async (event) => {
  const btn = event.target.closest('.copy-code-btn');
  if (!btn) return;

  const encodedCode = btn.getAttribute('data-code');
  if (!encodedCode) return;

  const code = decodeURIComponent(encodedCode);

  try {
    await navigator.clipboard.writeText(code);

    const textSpan = btn.querySelector('.copy-text');
    const originalText = textSpan.textContent;
    textSpan.textContent = 'Copied!';
    btn.classList.add('copied');

    setTimeout(() => {
      textSpan.textContent = originalText;
      btn.classList.remove('copied');
    }, 2000);
  } catch (err) {
    console.error('Failed to copy code:', err);
  }
};

onMounted(() => {
  if (markdownContainer.value) {
    markdownContainer.value.addEventListener('click', handleCopyClick);
  }
});

onUnmounted(() => {
  if (markdownContainer.value) {
    markdownContainer.value.removeEventListener('click', handleCopyClick);
  }
});
</script>

<style>
.markdown-body {
  font-family: inherit;
  line-height: 1.6;
}

.markdown-body p {
  margin-bottom: 1em;
}

.markdown-body p:last-child {
  margin-bottom: 0;
}

.markdown-body code {
  font-family: 'JetBrains Mono', 'Courier New', Courier, monospace;
  font-size: 0.9em;
  background: var(--bg-dark);
  padding: 2px 6px;
  border-radius: 4px;
}

.markdown-body pre code {
  background: transparent;
  padding: 0;
  border-radius: 0;
}

.markdown-body ul, .markdown-body ol {
  margin-bottom: 1em;
  padding-left: 20px;
}

.markdown-body a {
  color: var(--accent-blue);
  text-decoration: none;
}

.markdown-body a:hover {
  text-decoration: underline;
}

/* Code container styling */
.code-block-container {
  margin: 1.5em 0;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--border-color);
  background: #0d1117;
}

.code-block-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #161b22;
  padding: 8px 16px;
  border-bottom: 1px solid var(--border-color);
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.8rem;
  color: var(--text-muted);
}

.code-block-lang {
  text-transform: uppercase;
  font-weight: 600;
  letter-spacing: 0.05em;
  font-size: 0.75rem;
}

.copy-code-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
  font-size: 0.75rem;
}

.copy-code-btn:hover {
  color: var(--text-main);
  background: rgba(255, 255, 255, 0.05);
}

.copy-code-btn.copied {
  color: var(--accent-green) !important;
}

.copy-icon {
  width: 14px;
  height: 14px;
}

.markdown-body .code-block-container pre {
  margin: 0 !important;
  border: none !important;
  border-radius: 0 !important;
  background: transparent !important;
  padding: 16px !important;
}

/* Tables styling */
.markdown-body table {
  width: 100%;
  border-collapse: collapse;
  margin: 1.5em 0;
  font-size: 0.9rem;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid var(--border-color);
}

.markdown-body th {
  background-color: var(--bg-panel-light);
  color: var(--text-main);
  font-weight: 600;
  padding: 10px 14px;
  border-bottom: 2px solid var(--border-color);
  text-align: left;
}

.markdown-body td {
  padding: 10px 14px;
  border-bottom: 1px solid var(--border-color);
  color: var(--text-muted);
}

.markdown-body tr:last-child td {
  border-bottom: none;
}

.markdown-body tr:nth-child(even) {
  background-color: rgba(255, 255, 255, 0.01);
}

.markdown-body tr:hover td {
  color: var(--text-main);
  background-color: rgba(255, 255, 255, 0.02);
}

/* Custom scrollbar for pre blocks */
.markdown-body pre::-webkit-scrollbar {
  height: 8px;
}

.markdown-body pre::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 4px;
}

/* Beautiful Image Rendering for Chat Bubbles */
.markdown-body img {
  max-width: 100%;
  max-height: 350px;
  border-radius: 8px;
  margin-top: 10px;
  margin-bottom: 10px;
  object-fit: contain;
  background-color: rgba(255, 255, 255, 0.05);
  border: 1px solid var(--border-color);
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  display: block;
}

/* Math blocks styling */
.math-block {
  overflow-x: auto;
  padding: 14px;
  margin: 1.2em 0;
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  display: flex;
  justify-content: center;
}

.math-block-error {
  color: var(--accent-red);
  padding: 8px;
  border: 1px dashed var(--accent-red);
  border-radius: 6px;
  font-family: monospace;
  font-size: 0.85rem;
}

/* Premium Blockquotes & Alerts */
.markdown-body blockquote {
  margin: 1.5em 0;
  padding: 12px 20px;
  border-left: 4px solid var(--accent-gold);
  background: rgba(251, 192, 45, 0.03);
  color: var(--text-muted);
  border-radius: 0 8px 8px 0;
}

.markdown-body blockquote p {
  margin: 0;
}
</style>
