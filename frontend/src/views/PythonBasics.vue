<template>
  <div class="python-course-page">
    <!-- Fixed Sidebar Navigation -->
    <aside class="course-sidebar">
      <div class="sidebar-header">
        <router-link to="/learn" class="back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
          Back
        </router-link>
        <div class="brand-row">
          <div class="course-mark">Py</div>
          <div class="brand-text">
            <h1>Python</h1>
            <span class="brand-sub">Basics & Syntax</span>
          </div>
        </div>
      </div>

      <!-- Module Navigation -->
      <nav class="lesson-nav" aria-label="Python topics">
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

    <!-- Main Content -->
    <main class="course-main">
      <!-- Hero Banner -->
      <section class="hero-banner">
        <div class="hero-content">
          <div class="hero-badge">CHEATSHEET</div>
          <h2>Panduan Cepat Sintaks Dasar Python</h2>
          <p>Pelajari fondasi dari bahasa pemrograman Python. Gunakan navigasi di samping untuk melihat penjelasan singkat dan contoh kode untuk setiap topik mulai dari variabel hingga struktur data.</p>
        </div>
      </section>

      <!-- Active Topic Section -->
      <section v-if="activeTopic" :key="activeTopic.id" class="lesson-card reveal">
        <!-- Lesson Header -->
        <div class="lesson-header">
          <div class="lesson-header-left">
            <span class="lesson-eyebrow">FUNDAMENTAL</span>
            <h2>{{ activeTopic.title }}</h2>
          </div>
        </div>

        <div class="lesson-content-wrapper">
          <!-- Two-Column: Explanation + Code -->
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
                <span class="code-label">Python</span>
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
    explanation: 'Python adalah bahasa <strong>dynamically typed</strong>. Anda tidak perlu mendeklarasikan tipe data secara eksplisit saat membuat variabel.<br><br>Tipe data dasar meliputi <code>int</code> (bilangan bulat), <code>float</code> (bilangan desimal), <code>str</code> (teks), dan <code>bool</code> (True/False).',
    code: `# Data Types
age = 25           # Integer
price = 19.99      # Float
name = "Budi"      # String
is_active = True   # Boolean

# Type conversion
x = str(age)       # "25"
y = int("100")     # 100`
  },
  {
    id: 'control-flow',
    title: 'Control Flow (If/Else)',
    explanation: 'Gunakan indentasi (spasi) untuk mendefinisikan blok kode di dalam Python (tidak menggunakan kurung kurawal). Kondisi dievaluasi menjadi <code>True</code> atau <code>False</code>.',
    code: `score = 85

if score >= 90:
    print("Grade: A")
elif score >= 80:
    print("Grade: B")
else:
    print("Grade: C")`
  },
  {
    id: 'loops',
    title: 'Loops (Perulangan)',
    explanation: 'Ulangi aksi menggunakan <code>for</code> (biasanya untuk iterasi melalui urutan seperti list atau range) atau <code>while</code> (berdasarkan kondisi benar).',
    code: `# For loop (mengulang 3 kali)
for i in range(3):
    print(i) # Output: 0, 1, 2

# While loop
count = 0
while count < 3:
    print(count)
    count += 1`
  },
  {
    id: 'functions',
    title: 'Functions',
    explanation: 'Blok kode yang dapat digunakan kembali, didefinisikan menggunakan kata kunci <code>def</code>. Fungsi dapat menerima parameter dan mengembalikan nilai dengan <code>return</code>.',
    code: `def greet(name, msg="Hello"):
    return f"{msg}, {name}!"

# Memanggil fungsi
user_greeting = greet("Ani")
print(user_greeting) 
# Output: "Hello, Ani!"`
  },
  {
    id: 'lists',
    title: 'Lists (Arrays)',
    explanation: 'Urutan item yang teratur (ordered) dan dapat diubah (mutable). Dapat menampung tipe data yang dicampur dalam satu list. Item diakses menggunakan indeks yang dimulai dari 0.',
    code: `fruits = ["apple", "banana"]

fruits.append("cherry") # Menambah ke akhir
fruits[0] = "mango"     # Mengubah elemen ke-1

print(fruits[1])   # Output: "banana"
print(len(fruits)) # Output: 3`
  },
  {
    id: 'dictionaries',
    title: 'Dictionaries',
    explanation: 'Kumpulan pasangan <code>key-value</code> (kunci-nilai) yang tidak berurutan. Kunci harus unik dan tidak dapat diubah (immutable). Mirip dengan objek di JavaScript atau JSON.',
    code: `user = {
    "name": "Budi",
    "age": 20
}

# Menambah properti baru
user["job"] = "Student"

print(user["name"]) # Output: "Budi"

# Memeriksa keberadaan key
if "age" in user:
    print("Age exists")`
  },
  {
    id: 'tuples-sets',
    title: 'Tuples & Sets',
    explanation: '<strong>Tuple</strong>: Mirip list tapi nilainya tetap (immutable). Biasanya untuk menyimpan kumpulan data terstruktur.<br><br><strong>Set</strong>: Kumpulan nilai unik (tidak ada duplikat) dan tidak memiliki urutan. Sangat cepat untuk mengecek keberadaan suatu data.',
    code: `# Tuple
koordinat = (10, 20)
# koordinat[0] = 15 # Error! Tuple tak bisa diubah

# Set
angka_unik = {1, 2, 2, 3}
print(angka_unik) # Output: {1, 2, 3}

angka_unik.add(4)
print(2 in angka_unik) # True`
  },
  {
    id: 'oop',
    title: 'Classes & Objects',
    explanation: 'Python mendukung Object-Oriented Programming (OOP). <strong>Class</strong> adalah cetak biru untuk membuat objek. Fungsi di dalam class disebut <em>method</em>, dan variabel disebut <em>attribute</em>.',
    code: `class Kucing:
    # Konstruktor
    def __init__(self, nama):
        self.nama = nama
        
    def meong(self):
        print(f"{self.nama} bilang: Meong!")

# Membuat objek
kucing_oren = Kucing("Oren")
kucing_oren.meong()
# Output: "Oren bilang: Meong!"`
  },
  {
    id: 'exceptions',
    title: 'Exception Handling',
    explanation: 'Gunakan blok <code>try...except</code> untuk menangkap dan menangani error (exception) agar program tidak tiba-tiba berhenti saat terjadi kesalahan.',
    code: `try:
    angka = int("bukan angka")
    hasil = 10 / angka
except ValueError:
    print("Bukan angka yang valid!")
except ZeroDivisionError:
    print("Tidak bisa dibagi nol!")
finally:
    print("Selesai.")`
  },
  {
    id: 'file-handling',
    title: 'File Handling',
    explanation: 'Python memudahkan operasi baca/tulis ke dalam file. Selalu gunakan sintaks <code>with open(...) as f</code> karena ia akan otomatis menutup file tersebut ketika blok kode selesai dieksekusi.',
    code: `# Menulis ke file
with open("data.txt", "w") as file:
    file.write("Halo dunia!")

# Membaca dari file
with open("data.txt", "r") as file:
    isi = file.read()
    print(isi) # "Halo dunia!"`
  },
  {
    id: 'comprehensions',
    title: 'List & Dict Comprehensions',
    explanation: '<strong>Comprehension</strong> adalah cara ringkas membuat list, dict, atau set dari iterable lain. Biasanya satu baris dan jauh lebih <em>Pythonic</em> daripada loop + append.<br><br>Bentuk umum: <code>[ekspresi for item in iterable if kondisi]</code>.',
    code: `# List comprehension
squares = [x * x for x in range(5)]
# [0, 1, 4, 9, 16]

# Dengan filter
even_squares = [x * x for x in range(10) if x % 2 == 0]
# [0, 4, 16, 36, 64]

# Dict comprehension
word = "hello"
char_count = {c: word.count(c) for c in set(word)}
# {'h': 1, 'e': 1, 'l': 2, 'o': 1}

# Set comprehension
unique_lengths = {len(w) for w in ["ai", "bca", "de"]}
# {2, 3}

# Nested
matrix = [[i * j for j in range(3)] for i in range(3)]`
  },
  {
    id: 'higher-order',
    title: 'Lambda & Higher-Order Functions',
    explanation: '<strong>Lambda</strong> adalah fungsi anonim satu baris, biasanya dipakai sekali-pakai sebagai argumen. <strong>Higher-order function</strong> adalah fungsi yang menerima atau mengembalikan fungsi lain seperti <code>map</code>, <code>filter</code>, dan <code>sorted</code>.',
    code: `# Lambda
double = lambda x: x * 2
print(double(5))  # 10

nums = [1, 2, 3, 4, 5]

# map: transform
doubled = list(map(lambda x: x * 2, nums))
# [2, 4, 6, 8, 10]

# filter: pilih yang cocok
even = list(filter(lambda x: x % 2 == 0, nums))
# [2, 4]

# reduce: gabungkan jadi satu nilai
from functools import reduce
total = reduce(lambda a, b: a + b, nums)  # 15

# sorted dengan key
users = [{"n": "B", "age": 30}, {"n": "A", "age": 20}]
sorted_users = sorted(users, key=lambda u: u["age"])`
  },
  {
    id: 'generators',
    title: 'Generators & Iterators',
    explanation: 'Generator adalah fungsi yang menghasilkan nilai satu per satu menggunakan <code>yield</code>, tanpa menyimpan semua di memori. Sangat berguna untuk <strong>data besar</strong> atau <strong>stream</strong>.<br><br>Generator <em>lazy</em>: nilai baru dihitung saat dibutuhkan.',
    code: `# Generator function
def count_up_to(n):
    i = 0
    while i < n:
        yield i
        i += 1

for num in count_up_to(3):
    print(num)  # 0, 1, 2

# Generator expression (seperti list comp tapi lazy)
squares_gen = (x * x for x in range(1_000_000))
# Tidak membuat list 1 juta; hitung saat dipakai
first_ten = [next(squares_gen) for _ in range(10)]

# Iterator manual
it = iter([1, 2, 3])
print(next(it))  # 1
print(next(it))  # 2`
  },
  {
    id: 'decorators',
    title: 'Decorators',
    explanation: 'Decorator adalah fungsi yang membungkus fungsi lain untuk <em>menambah perilaku</em> tanpa mengubah kode aslinya. Dipakai lewat sintaks <code>@decorator</code>. Umum untuk logging, timing, caching, dan authorization.',
    code: `import time
from functools import wraps

def timer(func):
    @wraps(func)  # jaga nama & docstring asli
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        duration = time.perf_counter() - start
        print(f"{func.__name__} took {duration:.4f}s")
        return result
    return wrapper

@timer
def slow_add(a, b):
    time.sleep(0.1)
    return a + b

print(slow_add(2, 3))
# slow_add took 0.1012s
# 5

# Built-in: cache hasil pemanggilan
from functools import lru_cache

@lru_cache
def fib(n):
    return n if n < 2 else fib(n-1) + fib(n-2)`
  },
  {
    id: 'context-managers',
    title: 'Context Managers',
    explanation: 'Context manager adalah objek yang mendukung <code>with</code>. Berguna untuk <strong>resource management</strong> (file, koneksi, lock) agar selalu dibersihkan meski terjadi error.<br><br>Bisa dibuat dengan class (<code>__enter__</code>/<code>__exit__</code>) atau dekorator <code>@contextmanager</code>.',
    code: `# Pakai class
class Timer:
    def __enter__(self):
        import time
        self.start = time.perf_counter()
        return self

    def __exit__(self, exc_type, exc, tb):
        import time
        print(f"Elapsed: {time.perf_counter() - self.start:.4f}s")
        # return True kalau mau menelan exception

with Timer():
    sum(range(1_000_000))

# Pakai decorator (lebih ringkas)
from contextlib import contextmanager

@contextmanager
def tag(name):
    print(f"<{name}>")
    yield
    print(f"</{name}>")

with tag("div"):
    print("isi")`
  },
  {
    id: 'advanced-oop',
    title: 'Advanced OOP (Dunder & Property)',
    explanation: 'OOP lanjutan Python: <strong>inheritance</strong>, <strong>polymorphism</strong>, <code>@property</code> untuk getter/setter, dan <strong>dunder methods</strong> (<code>__str__</code>, <code>__eq__</code>, <code>__len__</code>, dll) yang membuat objek berperilaku seperti tipe bawaan.',
    code: `class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        raise NotImplementedError

class Dog(Animal):
    def speak(self):
        return "Woof!"

class Money:
    def __init__(self, amount):
        self._amount = amount

    @property
    def amount(self):
        return self._amount

    @amount.setter
    def amount(self, value):
        if value < 0:
            raise ValueError("No negatif")
        self._amount = value

    # Dunder methods
    def __str__(self):
        return f"Rp{self._amount:,}"

    def __eq__(self, other):
        return self._amount == other._amount

    def __add__(self, other):
        return Money(self._amount + other._amount)

m = Money(1000) + Money(500)
print(m)  # Rp1,500`
  },
  {
    id: 'typing-dataclass',
    title: 'Type Hints & Dataclasses',
    explanation: '<strong>Type hints</strong> membuat kode lebih mudah dibaca dan bisa dicek statis (lewat mypy, pyright). <code>@dataclass</code> otomatis membuat <code>__init__</code>, <code>__repr__</code>, dan <code>__eq__</code> dari annotation.',
    code: `from dataclasses import dataclass, field
from typing import Optional

def greet(name: str, times: int = 1) -> str:
    return f"Hi {name}! " * times

# Dataclass menghilangkan boilerplate
@dataclass
class User:
    name: str
    age: int
    email: Optional[str] = None
    tags: list[str] = field(default_factory=list)

u = User(name="Budi", age=20)
print(u)  # User(name='Budi', age=20, email=None, tags=[])

# Frozen (immutable)
@dataclass(frozen=True)
class Point:
    x: float
    y: float

p = Point(1.0, 2.0)
# p.x = 5  # Error: can't modify frozen`
  },
  {
    id: 'regex',
    title: 'Regular Expressions',
    explanation: 'Modul <code>re</code> memakai <em>regex</em> untuk mencari dan memanipulasi teks berdasarkan pola. Gunakan <strong>raw string</strong> <code>r"..."</code> agar backslash tidak diinterpretasi Python.',
    code: `import re

text = "Email saya ani@mail.com dan budi@shop.id"

# findall: semua match
emails = re.findall(r"[\\w.]+@[\\w.]+", text)
# ['ani@mail.com', 'budi@shop.id']

# search: match pertama
match = re.search(r"(\\w+)@(\\w+)", text)
if match:
    print(match.group(0))  # ani@mail
    print(match.group(1))  # ani (group 1)

# sub: ganti pola
masked = re.sub(r"[\\w.]+@[\\w.]+", "***", text)
# "Email saya *** dan ***"

# Compile untuk reuse
phone_re = re.compile(r"^\\d{3}-\\d{4}$")
print(bool(phone_re.match("021-1234")))  # True`
  },
  {
    id: 'asyncio',
    title: 'Async/Await (asyncio)',
    explanation: 'Konkurensi I/O-bound: <code>async def</code> mendefinisikan <strong>coroutine</strong>, <code>await</code> menunggu coroutine lain tanpa memblokir thread. <code>asyncio.gather</code> menjalankan banyak coroutine bersamaan.<br><br>Cocok untuk API calls, DB query, file async. Bukan untuk CPU-bound.',
    code: `import asyncio

async def fetch(name, delay):
    print(f"{name}: start")
    await asyncio.sleep(delay)  # non-blocking
    print(f"{name}: done")
    return f"{name} result"

async def main():
    # Serial (total ~3 detik)
    # a = await fetch("A", 1)
    # b = await fetch("B", 2)

    # Paralel (total ~2 detik)
    results = await asyncio.gather(
        fetch("A", 1),
        fetch("B", 2),
    )
    print(results)

asyncio.run(main())`
  },
  {
    id: 'metaclass',
    title: 'Metaclasses & Descriptors',
    explanation: 'Topik paling advanced di Python. <strong>Metaclass</strong> adalah "class dari class" — mengontrol bagaimana class dibuat. <strong>Descriptor</strong> adalah objek yang mendefinisikan <code>__get__</code>/<code>__set__</code> untuk mengontrol akses atribut.<br><br>Jarang dipakai sehari-hari, tapi jadi dasar framework seperti Django ORM dan SQLAlchemy.',
    code: `# Descriptor: validasi tipe otomatis
class Typed:
    def __init__(self, expected_type):
        self.expected_type = expected_type

    def __set_name__(self, owner, name):
        self.name = name

    def __get__(self, instance, owner):
        return instance.__dict__.get(self.name)

    def __set__(self, instance, value):
        if not isinstance(value, self.expected_type):
            raise TypeError(f"{self.name} must be {self.expected_type.__name__}")
        instance.__dict__[self.name] = value

class User:
    name = Typed(str)
    age = Typed(int)

u = User()
u.name = "Budi"
# u.age = "20"  # TypeError!

# Metaclass: auto-register semua subclass
class PluginMeta(type):
    registry = {}
    def __new__(mcs, name, bases, attrs):
        cls = super().__new__(mcs, name, bases, attrs)
        if bases:  # bukan base class sendiri
            PluginMeta.registry[name] = cls
        return cls

class Plugin(metaclass=PluginMeta):
    pass

class ImageExporter(Plugin): pass
class PdfExporter(Plugin): pass

print(PluginMeta.registry)
# {'ImageExporter': ..., 'PdfExporter': ...}`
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
/* ========== Base Layout ========== */
.python-course-page {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  background: var(--bg-dark);
  color: var(--text-main);
  overflow: hidden;
}

/* ========== Sidebar ========== */
.course-sidebar {
  border-right: 1px solid var(--border-color);
  background: var(--bg-panel);
  display: flex;
  flex-direction: column;
  padding: 24px 20px;
  gap: 32px;
  overflow-y: auto;
}

.sidebar-header {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--text-muted);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 600;
  transition: color 0.2s;
}

.back-link:hover {
  color: var(--text-main);
}

.brand-row {
  display: flex;
  align-items: center;
  gap: 14px;
}

.course-mark {
  width: 48px; height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: 'JetBrains Mono', monospace;
  font-size: 1.1rem;
  font-weight: 700;
  background: linear-gradient(135deg, #3776ab 0%, #ffd43b 100%);
  text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
  flex-shrink: 0;
}

.brand-text h1 {
  margin: 0;
  font-size: 1.15rem;
  line-height: 1.2;
}

.brand-sub {
  color: var(--text-muted);
  font-size: 0.78rem;
  font-weight: 500;
}

/* ========== Module Nav ========== */
.lesson-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.lesson-link {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  color: var(--text-main);
  text-decoration: none;
  font-size: 0.85rem;
  font-weight: 500;
  transition: all 0.2s;
}

.lesson-link:hover {
  background: var(--bg-hover);
}

.lesson-link.active {
  background: var(--accent-gold-glow);
  border-left: 3px solid var(--accent-gold);
}

.link-index {
  width: 24px; height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: var(--bg-panel-light);
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 800;
  flex-shrink: 0;
}

.lesson-link.active .link-index {
  background: var(--accent-gold);
  color: #000;
}

.link-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ========== Main Content ========== */
.course-main {
  overflow-y: auto;
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-height: 0;
}

/* ========== Hero Banner ========== */
.hero-banner {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 24px;
  padding: 28px 32px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  background: linear-gradient(135deg, rgba(251,192,45,0.06) 0%, rgba(55,118,171,0.06) 100%);
  flex-shrink: 0;
}

.hero-badge {
  display: inline-block;
  padding: 4px 10px;
  background: var(--accent-gold);
  color: #000;
  border-radius: 999px;
  font-size: 0.65rem;
  font-weight: 800;
  letter-spacing: 0.05em;
  margin-bottom: 12px;
}

.hero-content h2 {
  margin: 0 0 12px;
  font-size: 1.6rem;
}

.hero-content p {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.6;
  font-size: 0.95rem;
  max-width: 600px;
}

/* ========== Lesson Card ========== */
.lesson-card {
  border: 1px solid var(--border-color);
  border-radius: var(--radius);
  background: var(--bg-panel);
  overflow: hidden;
  scroll-margin-top: 20px;
  flex-shrink: 0;
}

.lesson-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 24px 28px;
  border-bottom: 1px solid transparent;
}

.lesson-content-wrapper {
  border-top: 1px solid var(--border-color);
}

.lesson-eyebrow {
  display: inline-block;
  color: var(--accent-gold);
  font-size: 0.72rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  margin-bottom: 4px;
}

.lesson-header h2 {
  margin: 0 0 6px;
  font-size: 1.1rem;
}

/* ========== Two-Column: Explanation + Code ========== */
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
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
  margin-bottom: 16px;
}

.explain-text {
  margin: 0 0 20px;
  line-height: 1.6;
  font-size: 0.95rem;
  color: var(--text-main);
}

/* ========== Code Panel ========== */
.code-panel {
  display: flex;
  flex-direction: column;
  background: #0a0a0c;
}

.code-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-bottom: 1px solid var(--border-color);
}

.code-label {
  flex: 1;
  color: var(--text-muted);
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.copy-btn {
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-muted);
  padding: 4px 10px;
  font-size: 0.75rem;
  font-weight: 600;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.copy-btn:hover {
  background: var(--bg-hover);
  color: var(--text-main);
}

.copy-btn.copied {
  background: rgba(16, 185, 129, 0.1);
  border-color: var(--accent-green);
  color: var(--accent-green);
}

.code-content {
  margin: 0;
  padding: 20px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.85rem;
  line-height: 1.5;
  color: #e5e7eb;
  overflow-x: auto;
}

/* ========== Responsive ========== */
@media (max-width: 1024px) {
  .lesson-columns {
    grid-template-columns: 1fr;
  }
  .explanation-panel {
    border-right: none;
    border-bottom: 1px solid var(--border-color);
  }
}

@media (max-width: 768px) {
  .python-course-page {
    grid-template-columns: 1fr;
    grid-template-rows: auto minmax(0, 1fr);
  }
  
  .course-sidebar {
    border-right: none;
    border-bottom: 1px solid var(--border-color);
    padding: 16px;
    gap: 16px;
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
  .python-course-page {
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
