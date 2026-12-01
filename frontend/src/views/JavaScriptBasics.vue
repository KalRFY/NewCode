<template>
  <div class="js-course-page">
    <aside class="course-sidebar">
      <div class="sidebar-header">
        <router-link to="/learn" class="back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
          Back
        </router-link>
        <div class="brand-row">
          <div class="course-mark">JS</div>
          <div class="brand-text">
            <h1>JavaScript</h1>
            <span class="brand-sub">Basics to Advanced</span>
          </div>
        </div>
      </div>

      <nav class="lesson-nav" aria-label="JavaScript topics">
        <a
          v-for="(topic, idx) in topics"
          :key="topic.id"
          href="#"
          class="lesson-link"
          :class="{ active: activeTopicId === topic.id }"
          @click.prevent="activeTopicId = topic.id"
        >
          <span class="link-index">{{ idx + 1 }}</span>
          <span class="link-text">{{ topic.title }}</span>
        </a>
      </nav>
    </aside>

    <main class="course-main">
      <section class="hero-banner">
        <div class="hero-content">
          <div class="hero-badge">CHEATSHEET</div>
          <h2>Panduan Lengkap JavaScript: Basics ke Advanced</h2>
          <p>Dari sintaks dasar ES6+ sampai topik lanjutan seperti closure, prototype, generator, proxy, dan event loop. 20 topik berurutan untuk kamu kuasai.</p>
        </div>
      </section>

      <section v-if="activeTopic" :key="activeTopic.id" class="lesson-card reveal">
        <div class="lesson-header">
          <div class="lesson-header-left">
            <span class="lesson-eyebrow">{{ activeTopic.level || 'FUNDAMENTAL' }}</span>
            <h2>{{ activeTopic.title }}</h2>
          </div>
        </div>

        <div class="lesson-content-wrapper">
          <div class="lesson-columns">
            <div class="explanation-panel">
              <div class="panel-label">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
                Penjelasan
              </div>
              <p class="explain-text" v-html="activeTopic.explanation"></p>
            </div>

            <div class="code-panel">
              <div class="code-toolbar">
                <span class="code-label">JavaScript</span>
                <button class="copy-btn" @click="copyCode(activeTopic.code)" :class="{ copied: copiedId === activeTopic.id }">
                  {{ copiedId === activeTopic.id ? 'Copied!' : 'Copy' }}
                </button>
              </div>
              <pre class="code-content"><code>{{ activeTopic.code }}</code></pre>
            </div>
          </div>
        </div>
      </section>
      <!-- Navigasi topik sebelumnya / berikutnya -->
      <nav v-if="activeTopic" class="topic-pager" aria-label="Topic navigation">
        <button class="pager-btn" :disabled="activeIndex === 0" @click="goTopic(-1)">
          <span class="pager-dir">← Previous</span>
          <span class="pager-title">{{ topics[activeIndex - 1]?.title || 'Start' }}</span>
        </button>
        <span class="pager-pos">{{ activeIndex + 1 }} / {{ topics.length }}</span>
        <button class="pager-btn next" :disabled="activeIndex === topics.length - 1" @click="goTopic(1)">
          <span class="pager-dir">Next →</span>
          <span class="pager-title">{{ topics[activeIndex + 1]?.title || 'Done' }}</span>
        </button>
      </nav>
    </main>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'

const topics = [
  {
    id: 'variables',
    title: 'Variables & Types',
    level: 'FUNDAMENTAL',
    explanation: 'JavaScript adalah bahasa <strong>dynamically typed</strong>. Gunakan <code>const</code> untuk nilai konstan (default), <code>let</code> untuk yang bisa berubah, hindari <code>var</code> karena scoping-nya membingungkan.<br><br>Tipe primitif: <code>number</code>, <code>string</code>, <code>boolean</code>, <code>null</code>, <code>undefined</code>, <code>bigint</code>, <code>symbol</code>.',
    code: `const name = "Budi";
let age = 25;
age = 26;

const price = 19.99;       // number
const isActive = true;     // boolean
const nothing = null;
let notSet;                // undefined

// Type conversion
const n = Number("100");   // 100
const s = String(age);     // "26"
console.log(typeof name);  // "string"`
  },
  {
    id: 'control-flow',
    title: 'Control Flow',
    level: 'FUNDAMENTAL',
    explanation: 'Percabangan: <code>if/else if/else</code>, <code>switch</code>, dan ternary <code>cond ? a : b</code>.<br><br>Selalu pakai <code>===</code> (strict equality) untuk hindari type coercion yang tidak terduga.',
    code: `const score = 85;

if (score >= 90) console.log("A");
else if (score >= 80) console.log("B");
else console.log("C");

// Ternary
const status = score >= 60 ? "Lulus" : "Gagal";

// Switch
switch (status) {
  case "Lulus":
    console.log("Selamat!");
    break;
  default:
    console.log("Coba lagi");
}

// Short-circuit
const name = user?.name || "Guest";`
  },
  {
    id: 'loops',
    title: 'Loops',
    level: 'FUNDAMENTAL',
    explanation: '<code>for</code> klasik, <code>while</code>, <code>for...of</code> untuk nilai iterable, <code>for...in</code> untuk key object. Gunakan <code>break</code> untuk keluar, <code>continue</code> untuk skip iterasi.',
    code: `for (let i = 0; i < 3; i++) {
  console.log(i); // 0, 1, 2
}

let count = 0;
while (count < 3) {
  count++;
}

const fruits = ["apple", "banana"];
for (const fruit of fruits) {
  console.log(fruit);
}

const user = { name: "A", age: 20 };
for (const key in user) {
  console.log(key, user[key]);
}

fruits.forEach((f, i) => console.log(i, f));`
  },
  {
    id: 'functions',
    title: 'Functions',
    level: 'FUNDAMENTAL',
    explanation: 'Fungsi klasik vs <strong>arrow function</strong> (ringkas, tidak punya <code>this</code> sendiri). Parameter bisa punya default, dan <code>...rest</code> menampung sisa argumen sebagai array.',
    code: `function greet(name, msg = "Hello") {
  return \`\${msg}, \${name}!\`;
}

const add = (a, b) => a + b;

const sum = (...nums) =>
  nums.reduce((acc, n) => acc + n, 0);

// IIFE (immediately invoked)
(function() {
  console.log("run once");
})();

console.log(greet("Ani"));    // "Hello, Ani!"
console.log(sum(1, 2, 3, 4)); // 10`
  },
  {
    id: 'arrays',
    title: 'Arrays & Methods',
    level: 'FUNDAMENTAL',
    explanation: 'Method modern (<code>map</code>, <code>filter</code>, <code>reduce</code>, <code>find</code>) mengembalikan array baru dan lebih dipilih daripada loop manual. <code>push</code>/<code>pop</code>/<code>splice</code> mengubah array asli.',
    code: `const nums = [1, 2, 3, 4, 5];

const doubled = nums.map(n => n * 2);
const even = nums.filter(n => n % 2 === 0);
const total = nums.reduce((a, n) => a + n, 0);
const firstBig = nums.find(n => n > 3);
const hasBig = nums.some(n => n > 4);
const allPos = nums.every(n => n > 0);

// Mutasi
nums.push(6);
nums.sort((a, b) => b - a); // descending

// Spread untuk copy
const copy = [...nums];
const merged = [...nums, ...copy];`
  },
  {
    id: 'objects',
    title: 'Objects & Destructuring',
    level: 'FUNDAMENTAL',
    explanation: 'Object = kumpulan <code>key: value</code>. <strong>Destructuring</strong> memudahkan mengambil beberapa properti. <strong>Spread</strong> <code>...</code> untuk menyalin / menggabungkan object.',
    code: `const user = { name: "Budi", age: 20, role: "student" };

console.log(user.name);
console.log(user["age"]);

// Destructuring + rename + default
const { name: n, age, city = "JKT" } = user;

// Nested
const data = { user: { profile: { email: "a@b.com" } } };
const { user: { profile: { email } } } = data;

// Spread: merge + override
const updated = { ...user, age: 21 };

// Shorthand property
const city = "Jakarta";
const profile = { name: n, city };`
  },
  {
    id: 'strings',
    title: 'Strings & Template Literals',
    level: 'FUNDAMENTAL',
    explanation: 'Template literal (backtick) mendukung interpolasi <code>${...}</code> dan multiline. String punya banyak method bawaan untuk pencarian, transformasi, dan split.',
    code: `const name = "Budi";
const age = 20;

// Template literal
const msg = \`Hi \${name}, umurmu \${age} tahun\`;

// Multiline
const html = \`
  <div>
    <p>Hi</p>
  </div>
\`;

// Method umum
const s = "Hello World";
s.length;              // 11
s.toLowerCase();       // "hello world"
s.includes("World");   // true
s.replace("World", "JS");
s.split(" ");          // ["Hello", "World"]
s.slice(0, 5);         // "Hello"
s.trim();              // hapus spasi awal/akhir`
  },
  {
    id: 'oop',
    title: 'Classes & OOP',
    level: 'FUNDAMENTAL',
    explanation: 'Sintaks <code>class</code> (di balik layar tetap prototype). <code>constructor</code> dijalankan saat <code>new</code>. Dukung <code>extends</code> untuk inheritance, <code>static</code> method, dan <code>#private</code> field.',
    code: `class Animal {
  constructor(name) {
    this.name = name;
  }
  speak() {
    console.log(\`\${this.name} bersuara\`);
  }
  static create(name) {
    return new Animal(name);
  }
}

class Dog extends Animal {
  #secret = "hidden";  // private field
  bark() {
    console.log(\`\${this.name}: Woof!\`);
  }
}

const d = new Dog("Rex");
d.speak(); d.bark();`
  },
  {
    id: 'errors',
    title: 'Error Handling',
    level: 'FUNDAMENTAL',
    explanation: '<code>try...catch...finally</code> menangkap error. <code>throw new Error(...)</code> untuk lempar sendiri. Bisa buat error class kustom dengan <code>extends Error</code>.',
    code: `class ValidationError extends Error {
  constructor(msg, field) {
    super(msg);
    this.name = "ValidationError";
    this.field = field;
  }
}

function parseAge(input) {
  const n = Number(input);
  if (Number.isNaN(n)) {
    throw new ValidationError("Bukan angka", "age");
  }
  return n;
}

try {
  parseAge("abc");
} catch (err) {
  if (err instanceof ValidationError) {
    console.log("Invalid field:", err.field);
  } else {
    throw err;  // re-throw kalau bukan yang diharapkan
  }
} finally {
  console.log("Selesai");
}`
  },
  {
    id: 'async',
    title: 'Promises & Async/Await',
    level: 'FUNDAMENTAL',
    explanation: 'Promise merepresentasikan nilai yang akan datang. <code>async/await</code> membuat kode async terbaca seperti sinkron. <code>Promise.all</code> jalankan paralel, <code>Promise.race</code> ambil yang tercepat.',
    code: `const delay = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

async function loadUser(id) {
  try {
    const res = await fetch(\`/api/users/\${id}\`);
    if (!res.ok) throw new Error("Not found");
    return await res.json();
  } catch (err) {
    console.error("Fail:", err.message);
    return null;
  }
}

// Paralel
const [a, b] = await Promise.all([
  loadUser(1),
  loadUser(2),
]);

// Yang tercepat selesai
const first = await Promise.race([
  loadUser(1),
  delay(5000).then(() => null),
]);`
  },
  {
    id: 'modules',
    title: 'Modules (ESM)',
    level: 'INTERMEDIATE',
    explanation: 'ES Modules: <code>export</code> named / default dari satu file, <code>import</code> dari file lain. Mendukung tree-shaking. Perlu <code>"type": "module"</code> di package.json atau extension <code>.mjs</code> saat run di Node.',
    code: `// math.js
export const PI = 3.14;
export function square(x) { return x * x; }
export default function add(a, b) { return a + b; }

// app.js
import add, { PI, square } from "./math.js";

// Rename
import { square as sq } from "./math.js";

// Namespace
import * as math from "./math.js";
math.PI; math.square(4);

// Dynamic import (lazy)
const mod = await import("./math.js");`
  },
  {
    id: 'closures',
    title: 'Closures & Scope',
    level: 'INTERMEDIATE',
    explanation: '<strong>Closure</strong>: fungsi "mengingat" variabel dari scope luar tempat ia didefinisikan, meski scope tersebut sudah selesai. Dasar dari banyak pattern (counter, factory, module).',
    code: `function makeCounter() {
  let count = 0;             // tertutup oleh closure
  return {
    inc() { return ++count; },
    get() { return count; }
  };
}

const c = makeCounter();
c.inc(); c.inc();
console.log(c.get()); // 2

// Private-like via closure
function createUser(name) {
  let password = "secret";
  return {
    name,
    check(p) { return p === password; }
  };
}

// Common gotcha: var di loop (gunakan let!)
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 10);
} // 0, 1, 2`
  },
  {
    id: 'this',
    title: 'this, call, apply, bind',
    level: 'INTERMEDIATE',
    explanation: 'Nilai <code>this</code> tergantung <strong>cara fungsi dipanggil</strong>, bukan tempat didefinisikan. Arrow function mewarisi <code>this</code> dari scope luar.<br><br><code>call</code>/<code>apply</code> panggil fungsi dengan <code>this</code> tertentu, <code>bind</code> buat fungsi baru dengan <code>this</code> yang terkunci.',
    code: `const user = {
  name: "Budi",
  greet() {
    return \`Hi, \${this.name}\`;
  }
};
user.greet();          // "Hi, Budi"

const g = user.greet;
g();                   // "Hi, undefined" (this hilang)

// Fix dengan bind
const bound = user.greet.bind(user);
bound();               // "Hi, Budi"

// call / apply
function intro(city, job) {
  return \`\${this.name} dari \${city}, \${job}\`;
}
intro.call(user, "JKT", "Dev");
intro.apply(user, ["JKT", "Dev"]);

// Arrow ikut this dari luar
const obj = {
  nums: [1, 2, 3],
  total: 0,
  sum() {
    this.nums.forEach(n => this.total += n);
  }
};`
  },
  {
    id: 'prototypes',
    title: 'Prototypes & Inheritance',
    level: 'INTERMEDIATE',
    explanation: 'Semua object JS punya <strong>prototype chain</strong>. Saat akses properti, JS cari di object, lalu di prototype-nya, naik terus sampai <code>null</code>. Class hanyalah "syntax sugar" di atas prototype.',
    code: `// Prototype manual
function Animal(name) {
  this.name = name;
}
Animal.prototype.speak = function() {
  console.log(\`\${this.name} bersuara\`);
};

const a = new Animal("Rex");
a.speak();

// Cek prototype
Object.getPrototypeOf(a) === Animal.prototype; // true
a instanceof Animal;                            // true

// Object.create: bikin object dengan prototype tertentu
const dog = Object.create(Animal.prototype);
dog.name = "Milo";
dog.speak();

// Extend tanpa class
function Dog(name) {
  Animal.call(this, name);
}
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog;`
  },
  {
    id: 'iterators-generators',
    title: 'Iterators & Generators',
    level: 'ADVANCED',
    explanation: 'Iterator = object dengan method <code>next()</code> yang return <code>{ value, done }</code>. Generator (<code>function*</code> + <code>yield</code>) cara mudah membuat iterator, cocok untuk stream / lazy sequence.',
    code: `function* counter(limit) {
  for (let i = 0; i < limit; i++) {
    yield i;
  }
}

const it = counter(3);
it.next(); // { value: 0, done: false }
it.next(); // { value: 1, done: false }

for (const n of counter(3)) {
  console.log(n); // 0, 1, 2
}

// Infinite sequence (aman karena lazy)
function* naturals() {
  let n = 1;
  while (true) yield n++;
}

// Custom iterable
const range = {
  from: 1, to: 3,
  [Symbol.iterator]() {
    let cur = this.from, last = this.to;
    return {
      next: () => cur <= last
        ? { value: cur++, done: false }
        : { done: true }
    };
  }
};
[...range]; // [1, 2, 3]`
  },
  {
    id: 'regex',
    title: 'Regular Expressions',
    level: 'ADVANCED',
    explanation: 'Regex untuk cari dan ubah teks berdasarkan pola. Dibuat dengan literal <code>/pattern/flags</code>. Flag umum: <code>g</code> (global), <code>i</code> (case-insensitive), <code>m</code> (multiline).',
    code: `const text = "Email: ani@mail.com, budi@shop.id";

// Match semua
const emails = text.match(/[\\w.]+@[\\w.]+/g);
// ["ani@mail.com", "budi@shop.id"]

// Capture group
const m = "2025-03-14".match(/(\\d{4})-(\\d{2})-(\\d{2})/);
m[1]; m[2]; m[3]; // "2025", "03", "14"

// Named group
const d = "2025-03-14".match(
  /(?<year>\\d{4})-(?<month>\\d{2})/
);
d.groups.year;   // "2025"

// Replace
"foo bar".replace(/bar/, "baz");
"a1b2c3".replace(/\\d/g, "*"); // "a*b*c*"

// Test
/^\\d+$/.test("12345");  // true`
  },
  {
    id: 'es6-advanced',
    title: 'ES6+ Collections (Set, Map, Symbol)',
    level: 'ADVANCED',
    explanation: '<code>Set</code>: koleksi nilai unik. <code>Map</code>: key-value dengan key tipe apapun (bukan hanya string). <code>Symbol</code>: identifier unik, cocok untuk key tersembunyi di object.<br><br>Fitur modern: optional chaining <code>?.</code>, nullish coalescing <code>??</code>.',
    code: `// Set
const s = new Set([1, 2, 2, 3]);
s.add(4);
s.has(2);       // true
s.size;         // 4
[...s];         // [1, 2, 3, 4]

// Map
const m = new Map();
const keyObj = {};
m.set(keyObj, "value for obj");
m.set("str", 123);
m.get(keyObj);

// Symbol
const id = Symbol("id");
const user = { name: "A", [id]: 123 };

// Optional chaining & nullish coalescing
const city = user?.address?.city ?? "unknown";
const count = data?.items?.length ?? 0;

// Logical assignment
let a = null;
a ??= "default";  // assign kalau nullish`
  },
  {
    id: 'proxy',
    title: 'Proxy & Reflect',
    level: 'VERY ADVANCED',
    explanation: '<strong>Proxy</strong> membungkus object dan mencegat operasi (<code>get</code>, <code>set</code>, <code>has</code>, dll). Dasar untuk reactive system (Vue 3), ORM, validation, mock. <strong>Reflect</strong> menyediakan method default untuk operasi tersebut.',
    code: `const target = { name: "Budi", age: 20 };

const handler = {
  get(obj, prop) {
    console.log(\`baca \${prop}\`);
    return Reflect.get(obj, prop);
  },
  set(obj, prop, value) {
    if (prop === "age" && typeof value !== "number") {
      throw new TypeError("age harus number");
    }
    return Reflect.set(obj, prop, value);
  }
};

const user = new Proxy(target, handler);
user.name;       // "baca name"
user.age = 21;   // ok
// user.age = "20"; // TypeError

// Reactive pattern sederhana
function reactive(obj, onChange) {
  return new Proxy(obj, {
    set(o, k, v) {
      o[k] = v;
      onChange(k, v);
      return true;
    }
  });
}`
  },
  {
    id: 'dom',
    title: 'DOM Manipulation',
    level: 'ADVANCED',
    explanation: 'DOM = struktur pohon dari dokumen HTML. JS bisa cari element (<code>querySelector</code>), ubah isi/style, dan dengar event. Hanya berjalan di browser, bukan Node.',
    code: `// Select
const btn = document.querySelector("#submit");
const items = document.querySelectorAll(".item");

// Ubah konten & style
btn.textContent = "Kirim";
btn.classList.add("active");
btn.style.backgroundColor = "gold";

// Buat & sisipkan element
const li = document.createElement("li");
li.textContent = "New item";
document.querySelector("ul").appendChild(li);

// Event listener
btn.addEventListener("click", (e) => {
  e.preventDefault();
  console.log("diklik");
});

// Delegation (efisien untuk banyak child)
document.querySelector("ul").addEventListener("click", (e) => {
  if (e.target.matches(".item")) {
    console.log("item:", e.target.textContent);
  }
});`
  },
  {
    id: 'event-loop',
    title: 'Event Loop & Microtasks',
    level: 'VERY ADVANCED',
    explanation: 'JS single-threaded. <strong>Event loop</strong> ambil task dari queue dan jalankan. <strong>Microtask</strong> (promise callback, queueMicrotask) selalu dijalankan sebelum <strong>macrotask</strong> berikutnya (setTimeout, I/O).<br><br>Paham ini wajib untuk debug async dan performance.',
    code: `console.log("1");

setTimeout(() => console.log("2 - macrotask"), 0);

Promise.resolve().then(() => console.log("3 - microtask"));

queueMicrotask(() => console.log("4 - microtask"));

console.log("5");

// Output:
// 1
// 5
// 3 - microtask
// 4 - microtask
// 2 - macrotask

// Ekor microtask selalu dihabiskan dulu
Promise.resolve().then(() => {
  console.log("a");
  Promise.resolve().then(() => console.log("b"));
});
setTimeout(() => console.log("c"), 0);
// a, b, c

// Blocking: jangan lakukan ini
// while(true) {}  — event loop freeze`
  }
]

const activeTopicId = ref(topics[0].id)
const activeTopic = computed(() => topics.find(t => t.id === activeTopicId.value))
const activeIndex = computed(() => topics.findIndex(t => t.id === activeTopicId.value))

const goTopic = (step) => {
  const next = topics[activeIndex.value + step]
  if (next) activeTopicId.value = next.id
}

// Geser chip topik aktif ke tengah (tanpa mengganggu scroll halaman)
const centerActiveChip = () => {
  const nav = document.querySelector('.lesson-nav')
  const chip = nav?.querySelector('.lesson-link.active')
  if (!nav || !chip || nav.scrollWidth <= nav.clientWidth) return
  const navRect = nav.getBoundingClientRect()
  const chipRect = chip.getBoundingClientRect()
  nav.scrollTo({
    left: nav.scrollLeft + (chipRect.left - navRect.left) - (navRect.width - chipRect.width) / 2,
    behavior: 'smooth'
  })
}

// Saat topik berganti: geser chip aktif ke tengah & bawa konten ke atas
watch(activeTopicId, () => {
  nextTick(() => {
    centerActiveChip()
    document.querySelector('.lesson-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
})
const copiedId = ref(null)

const copyCode = (text) => {
  navigator.clipboard.writeText(text)
  copiedId.value = activeTopicId.value
  setTimeout(() => {
    copiedId.value = null
  }, 2000)
}
</script>

<style scoped>
.js-course-page {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  background: var(--bg-dark);
  color: var(--text-main);
  overflow: hidden;
}

.course-sidebar {
  border-right: 1px solid var(--border-color);
  background: var(--bg-panel);
  display: flex;
  flex-direction: column;
  padding: 24px 20px;
  gap: 32px;
  overflow-y: auto;
}

.sidebar-header { display: flex; flex-direction: column; gap: 20px; }

.back-link {
  display: inline-flex; align-items: center; gap: 6px;
  color: var(--text-muted); text-decoration: none;
  font-size: 0.85rem; font-weight: 600; transition: color 0.2s;
}
.back-link:hover { color: var(--text-main); }

.brand-row { display: flex; align-items: center; gap: 14px; }

.course-mark {
  width: 48px; height: 48px;
  border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  font-family: 'JetBrains Mono', monospace;
  font-size: 1.1rem; font-weight: 800;
  background: linear-gradient(135deg, #F7DF1E 0%, #D4B800 100%);
  color: #000;
  flex-shrink: 0;
}

.brand-text h1 { margin: 0; font-size: 1.15rem; line-height: 1.2; }
.brand-sub { color: var(--text-muted); font-size: 0.78rem; font-weight: 500; }

.lesson-nav { display: flex; flex-direction: column; gap: 4px; }

.lesson-link {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; border-radius: 8px;
  color: var(--text-main); text-decoration: none;
  font-size: 0.85rem; font-weight: 500;
  transition: all 0.2s;
}
.lesson-link:hover { background: var(--bg-hover); }
.lesson-link.active {
  background: var(--accent-gold-glow);
  border-left: 3px solid var(--accent-gold);
}

.link-index {
  width: 24px; height: 24px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 6px;
  background: var(--bg-panel-light);
  color: var(--text-muted);
  font-size: 0.75rem; font-weight: 800;
  flex-shrink: 0;
}
.lesson-link.active .link-index { background: var(--accent-gold); color: #000; }

.link-text {
  flex: 1; min-width: 0;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}

.course-main {
  overflow-y: auto; padding: 28px 32px;
  display: flex; flex-direction: column; gap: 24px;
  min-height: 0;
}

.hero-banner {
  display: flex; justify-content: space-between; align-items: flex-start;
  flex-wrap: wrap; gap: 24px;
  padding: 28px 32px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  background: linear-gradient(135deg, rgba(247,223,30,0.08) 0%, rgba(212,184,0,0.04) 100%);
  flex-shrink: 0;
}

.hero-badge {
  display: inline-block; padding: 4px 10px;
  background: var(--accent-gold); color: #000;
  border-radius: 999px; font-size: 0.65rem; font-weight: 800;
  letter-spacing: 0.05em; margin-bottom: 12px;
}

.hero-content h2 { margin: 0 0 12px; font-size: 1.6rem; }
.hero-content p { margin: 0; color: var(--text-muted); line-height: 1.6; font-size: 0.95rem; max-width: 600px; }

.lesson-card {
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  background: var(--bg-panel);
  overflow: hidden; scroll-margin-top: 20px;
  flex-shrink: 0;
}

.lesson-header {
  display: flex; justify-content: space-between; align-items: flex-start;
  gap: 16px; padding: 24px 28px;
  border-bottom: 1px solid transparent;
}

.lesson-content-wrapper { border-top: 1px solid var(--border-color); }

.lesson-eyebrow {
  display: inline-block; color: var(--accent-gold);
  font-size: 0.72rem; font-weight: 800;
  text-transform: uppercase; letter-spacing: 0.1em;
  margin-bottom: 4px;
}

.lesson-header h2 { margin: 0 0 6px; font-size: 1.1rem; }

.lesson-columns {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 0.9fr);
  gap: 0;
}

.explanation-panel {
  padding: 24px 28px;
  border-right: 1px solid var(--border-color);
}

.panel-label {
  display: flex; align-items: center; gap: 8px;
  font-size: 0.75rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.05em;
  color: var(--text-muted); margin-bottom: 16px;
}

.explain-text {
  margin: 0 0 20px; line-height: 1.6;
  font-size: 0.95rem; color: var(--text-main);
}

.code-panel { display: flex; flex-direction: column; background: #0a0a0c; }

.code-toolbar {
  display: flex; align-items: center; gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-color);
}

.code-label {
  flex: 1; color: var(--text-muted);
  font-size: 0.75rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.06em;
}

.copy-btn {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  padding: 4px 10px; font-size: 0.75rem; font-weight: 600;
  border-radius: 6px; cursor: pointer; transition: all 0.2s;
}
.copy-btn:hover { background: var(--bg-hover); color: var(--text-main); }
.copy-btn.copied {
  background: rgba(16, 185, 129, 0.1);
  border-color: var(--accent-green);
  color: var(--accent-green);
}

.code-content {
  margin: 0; padding: 20px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.85rem; line-height: 1.5;
  color: #e5e7eb; overflow-x: auto;
}

@media (max-width: 1024px) {
  .lesson-columns { grid-template-columns: 1fr; }
  .explanation-panel {
    border-right: none;
    border-bottom: 1px solid var(--border-color);
  }
}

@media (max-width: 768px) {
  .js-course-page {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
  }
  .course-sidebar {
    border-right: none;
    border-bottom: 1px solid var(--border-color);
    padding: 16px; gap: 16px;
  }
}

/* ========== Pager ========== */
.topic-pager {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.pager-btn {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 12px 14px;
  border-radius: var(--radius);
  border: 1px solid var(--border-color);
  background: var(--bg-panel);
  color: var(--text-main);
  font: inherit;
  text-align: left;
  cursor: pointer;
  min-width: 0;
  transition: border-color 0.2s ease, transform 0.15s ease;
}
.pager-btn.next { text-align: right; }
.pager-btn:hover:not(:disabled) { border-color: var(--accent-gold); }
.pager-btn:active:not(:disabled) { transform: scale(0.98); }
.pager-btn:disabled { opacity: 0.35; cursor: default; }
.pager-dir { font-size: 0.72rem; color: var(--accent-gold); font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; }
.pager-title { font-size: 0.85rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pager-pos { color: var(--text-muted); font-family: 'JetBrains Mono', monospace; font-size: 0.8rem; }

/* ========== Mobile: topik jadi chip geser di atas ========== */
@media (max-width: 768px) {
  .js-course-page {
    position: static;
    display: block;
    overflow: visible;
    min-height: 100%;
  }
  .course-sidebar {
    position: sticky;
    top: 0;
    z-index: 20;
    padding: 10px 0 !important;
    gap: 0 !important;
    overflow: visible;
    border-right: none;
    border-bottom: 1px solid var(--border-color);
    background: var(--bg-panel);
  }
  .sidebar-header { display: none; }
  .lesson-nav {
    flex-direction: row;
    gap: 8px;
    overflow-x: auto;
    padding: 0 var(--page-pad);
    scrollbar-width: none;
    scroll-padding: 0 var(--page-pad);
  }
  .lesson-nav::-webkit-scrollbar { display: none; }
  .lesson-link {
    flex-shrink: 0;
    padding: 7px 12px 7px 7px;
    border-radius: 999px;
    border: 1px solid var(--border-color);
    background: var(--bg-panel-light);
    gap: 8px;
  }
  .lesson-link.active {
    border: 1px solid rgba(251, 192, 45, 0.6);
    border-left-width: 1px;
  }
  .link-index { width: 22px; height: 22px; border-radius: 50%; }
  .link-text { overflow: visible; }
  .course-main {
    overflow: visible;
    padding: 16px var(--page-pad) 24px;
    gap: 16px;
  }
  .hero-banner { padding: 18px; gap: 12px; }
  .hero-content h2 { font-size: 1.25rem; }
  .hero-content p { font-size: 0.88rem; }
  .lesson-card { scroll-margin-top: 64px; }
  .lesson-header { padding: 16px 18px !important; }
  .pager-title { font-size: 0.8rem; }
  .pager-pos { display: none; }
  .topic-pager { grid-template-columns: 1fr 1fr; }
}

@media (max-width: 1024px) {
  .lesson-columns { grid-template-columns: minmax(0, 1fr) !important; }
  .lesson-columns > * { min-width: 0; }
}
</style>
