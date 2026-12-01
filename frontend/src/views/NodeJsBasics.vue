<template>
  <div class="node-course-page">
    <aside class="course-sidebar">
      <div class="sidebar-header">
        <router-link to="/learn" class="back-link">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
          Back
        </router-link>
        <div class="brand-row">
          <div class="course-mark">Node</div>
          <div class="brand-text">
            <h1>Node.js</h1>
            <span class="brand-sub">Server-Side JavaScript</span>
          </div>
        </div>
      </div>

      <nav class="lesson-nav" aria-label="Node.js topics">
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
          <h2>Panduan Lengkap Node.js: dari REPL ke Produksi</h2>
          <p>Pelajari Node.js dari dasar sampai topik produksi: module system, fs, HTTP server, streams, Express, middleware, database, autentikasi, testing, hingga deployment.</p>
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
                <span class="code-label">Node.js</span>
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
    id: 'intro',
    title: 'What is Node.js & REPL',
    level: 'FUNDAMENTAL',
    explanation: 'Node.js adalah <strong>runtime JavaScript</strong> di luar browser, dibangun di atas mesin V8. Cocok untuk server, CLI tool, build tool, dan automation. Single-threaded event loop, non-blocking I/O.<br><br><strong>REPL</strong> (Read-Eval-Print-Loop) adalah shell interaktif Node: jalankan <code>node</code> di terminal.',
    code: `# Cek versi
node --version      # v20.x
npm --version

# Jalankan file
node app.js

# Buka REPL
node
> 1 + 2
3
> const nums = [1, 2, 3]
> nums.map(n => n * 2)
[ 2, 4, 6 ]
> .exit

# Eksekusi inline
node -e "console.log(Date.now())"`
  },
  {
    id: 'modules',
    title: 'Modules: CommonJS vs ESM',
    level: 'FUNDAMENTAL',
    explanation: 'Node mendukung dua sistem modul: <strong>CommonJS</strong> (lama, pakai <code>require</code>/<code>module.exports</code>) dan <strong>ES Modules</strong> (standar modern, pakai <code>import</code>/<code>export</code>). Aktifkan ESM dengan <code>"type": "module"</code> di package.json atau extension <code>.mjs</code>.',
    code: `// ====== CommonJS ======
// math.js
function add(a, b) { return a + b; }
module.exports = { add };
// atau: module.exports.add = add;

// app.js
const { add } = require("./math");
console.log(add(2, 3));

// ====== ES Modules ======
// math.mjs
export function add(a, b) { return a + b; }
export default function sub(a, b) { return a - b; }

// app.mjs
import sub, { add } from "./math.mjs";

// Node built-in juga bisa:
import { readFile } from "node:fs/promises";`
  },
  {
    id: 'builtin',
    title: 'Built-in Modules Overview',
    level: 'FUNDAMENTAL',
    explanation: 'Node punya banyak modul bawaan yang tidak perlu di-install. Awalan <code>node:</code> direkomendasikan supaya jelas membedakan dari paket npm.<br><br>Yang sering dipakai: <code>fs</code>, <code>path</code>, <code>os</code>, <code>http</code>, <code>url</code>, <code>crypto</code>, <code>events</code>, <code>stream</code>.',
    code: `import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";

// Info sistem
console.log(os.platform());    // 'win32' / 'linux'
console.log(os.cpus().length); // jumlah CPU
console.log(os.homedir());

// Path operations
path.join("src", "views", "home.vue");
path.resolve("src");           // absolut
path.extname("file.txt");      // ".txt"
path.basename("/a/b.txt");     // "b.txt"

// Crypto: hash & random
crypto.randomUUID();
crypto.createHash("sha256")
  .update("password")
  .digest("hex");`
  },
  {
    id: 'fs',
    title: 'File System (fs)',
    level: 'FUNDAMENTAL',
    explanation: 'Modul <code>fs</code> untuk baca/tulis file. Tersedia dalam 3 bentuk: <strong>sync</strong> (blocking, jarang dipakai di server), <strong>callback</strong> (klasik), dan <strong>promise</strong> (modern, pakai <code>fs/promises</code>).',
    code: `import fs from "node:fs/promises";
import { existsSync } from "node:fs";

// Baca file
const content = await fs.readFile("data.txt", "utf-8");

// Tulis file (replace)
await fs.writeFile("out.txt", "Halo dunia");

// Append
await fs.appendFile("log.txt", "new line\\n");

// Cek keberadaan
if (existsSync("config.json")) {
  const json = JSON.parse(
    await fs.readFile("config.json", "utf-8")
  );
}

// Buat / hapus folder
await fs.mkdir("./tmp", { recursive: true });
await fs.rm("./tmp", { recursive: true, force: true });

// List isi folder
const files = await fs.readdir("./src");`
  },
  {
    id: 'path',
    title: 'Path Module & __dirname',
    level: 'FUNDAMENTAL',
    explanation: 'Modul <code>path</code> membantu menangani path file lintas OS (Windows pakai <code>\\</code>, Unix pakai <code>/</code>). Di ESM, <code>__dirname</code> tidak ada secara default — turunkan dari <code>import.meta.url</code>.',
    code: `import path from "node:path";
import { fileURLToPath } from "node:url";

// ESM: dapatkan __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// CommonJS: sudah tersedia
// const abs = path.join(__dirname, "data.json");

// Operasi umum
path.join("a", "b", "..", "c");  // "a/c"
path.resolve("src", "app.js");    // absolut
path.parse("/x/y.txt");
// { root, dir, base, ext, name }

// Pisahkan dengan separator OS
const parts = somePath.split(path.sep);`
  },
  {
    id: 'http',
    title: 'HTTP Server',
    level: 'INTERMEDIATE',
    explanation: 'Modul <code>http</code> bawaan Node untuk membuat server HTTP tanpa framework. Cocok untuk belajar konsep dan tool kecil. Untuk produksi biasanya pakai Express/Fastify/Hono di atasnya.',
    code: `import http from "node:http";

const server = http.createServer((req, res) => {
  const { method, url } = req;

  if (method === "GET" && url === "/") {
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end("<h1>Hello Node!</h1>");
    return;
  }

  if (method === "GET" && url === "/api/users") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify([{ id: 1, name: "Budi" }]));
    return;
  }

  res.writeHead(404);
  res.end("Not Found");
});

server.listen(3000, () => {
  console.log("Server di http://localhost:3000");
});`
  },
  {
    id: 'url-query',
    title: 'URL & Query Parsing',
    level: 'INTERMEDIATE',
    explanation: 'Modul <code>URL</code> dan <code>URLSearchParams</code> (standar WHATWG, sama seperti di browser) untuk parse & build URL. <code>querystring</code> adalah modul lama, hindari untuk code baru.',
    code: `// Parse URL lengkap
const u = new URL("https://example.com:8080/path?id=5&tag=js#top");
u.protocol;    // "https:"
u.hostname;    // "example.com"
u.port;        // "8080"
u.pathname;    // "/path"
u.searchParams.get("id");     // "5"
u.searchParams.getAll("tag"); // ["js"]
u.hash;        // "#top"

// Build / modifikasi
u.searchParams.set("page", 2);
u.searchParams.append("tag", "node");
console.log(u.toString());

// Parse body form-urlencoded
const params = new URLSearchParams("a=1&b=2&a=3");
params.get("a");      // "1"
params.getAll("a");   // ["1", "3"]`
  },
  {
    id: 'events',
    title: 'EventEmitter',
    level: 'INTERMEDIATE',
    explanation: 'Banyak API Node dibangun di atas <strong>EventEmitter</strong>: object yang memancarkan event bernama, dan listener bereaksi. Dasar dari <code>http</code>, <code>stream</code>, <code>process</code>, dan banyak lainnya.',
    code: `import { EventEmitter } from "node:events";

class OrderService extends EventEmitter {
  create(order) {
    // ... save order
    this.emit("created", order);
  }
}

const svc = new OrderService();

// Listener
svc.on("created", (order) => {
  console.log("Order baru:", order.id);
});

// Sekali saja
svc.once("ready", () => console.log("Siap"));

// Hapus listener
const handler = () => {};
svc.on("tick", handler);
svc.off("tick", handler);

// Trigger
svc.create({ id: 1, total: 50000 });

// Error event wajib dihandle, kalau tidak crash
svc.on("error", (e) => console.error(e));`
  },
  {
    id: 'streams',
    title: 'Streams & pipe',
    level: 'ADVANCED',
    explanation: 'Stream memproses data potong demi potong (chunk) — hemat memori untuk file besar atau koneksi jaringan. Jenis: <strong>Readable</strong>, <strong>Writable</strong>, <strong>Duplex</strong>, <strong>Transform</strong>.<br><br><code>pipe</code> menyambung output readable ke input writable.',
    code: `import fs from "node:fs";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

// Copy file besar tanpa muat semua ke memori
await pipeline(
  fs.createReadStream("big.log"),
  createGzip(),
  fs.createWriteStream("big.log.gz")
);

// HTTP response = writable stream
import http from "node:http";
http.createServer((req, res) => {
  fs.createReadStream("video.mp4").pipe(res);
}).listen(3000);

// Baca baris per baris
import readline from "node:readline";
const rl = readline.createInterface({
  input: fs.createReadStream("data.txt")
});
for await (const line of rl) {
  console.log(line);
}`
  },
  {
    id: 'buffers',
    title: 'Buffers',
    level: 'ADVANCED',
    explanation: '<code>Buffer</code> adalah array byte mentah — dipakai untuk data binary (file, network, crypto). Berbeda dari string yang punya encoding. Harus explicit konversi.',
    code: `// Buat buffer
const b1 = Buffer.from("Halo", "utf-8");
const b2 = Buffer.alloc(10);          // isi 0
const b3 = Buffer.allocUnsafe(10);    // lebih cepat, bisa ada data lama

console.log(b1.length);        // 4
console.log(b1[0]);            // 72 (byte 'H')
console.log(b1.toString());    // "Halo"

// Encoding
Buffer.from("Halo").toString("base64");  // "SGFsbw=="
Buffer.from("SGFsbw==", "base64").toString();  // "Halo"
Buffer.from("deadbeef", "hex");

// Concat
const joined = Buffer.concat([b1, Buffer.from(" Dunia")]);
console.log(joined.toString());  // "Halo Dunia"`
  },
  {
    id: 'process',
    title: 'process & Environment',
    level: 'INTERMEDIATE',
    explanation: 'Object global <code>process</code> menyediakan info tentang runtime: argumen CLI, env var, exit code, signal handler. <code>process.env</code> untuk konfigurasi environment.',
    code: `// CLI arguments
// node app.js --port 3000 user
console.log(process.argv);
// [ 'node', '/path/app.js', '--port', '3000', 'user' ]

// Env variables
const port = process.env.PORT || 3000;
const dbUrl = process.env.DATABASE_URL;

// Kerja direktori & info runtime
console.log(process.cwd());
console.log(process.version);
console.log(process.platform);

// Exit
if (!dbUrl) {
  console.error("DATABASE_URL harus diisi");
  process.exit(1);
}

// Signal handler (graceful shutdown)
process.on("SIGINT", () => {
  console.log("Menutup server...");
  process.exit(0);
});

// Uncaught error (last-resort)
process.on("uncaughtException", (err) => {
  console.error("Fatal:", err);
  process.exit(1);
});`
  },
  {
    id: 'npm',
    title: 'NPM & package.json',
    level: 'FUNDAMENTAL',
    explanation: '<strong>npm</strong> (atau <code>pnpm</code>/<code>yarn</code>) adalah package manager Node. <code>package.json</code> mendefinisikan proyek: nama, scripts, dependencies.<br><br><code>node_modules</code> tempat package di-install, <code>package-lock.json</code> mengunci versi persis untuk reproducibility.',
    code: `# Init project baru
npm init -y

# Install package
npm install express               # jadi dependency
npm install -D nodemon jest        # jadi devDependency
npm install express@^4.18.0        # versi tertentu

# Update / remove
npm update
npm uninstall express

# Run script (dari field "scripts")
npm run dev
npm test

# Lihat outdated
npm outdated

# package.json
{
  "name": "myapp",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node app.js",
    "dev": "nodemon app.js"
  },
  "dependencies": { "express": "^4.18.0" },
  "devDependencies": { "nodemon": "^3.0.0" }
}`
  },
  {
    id: 'express-basic',
    title: 'Express.js Basics',
    level: 'INTERMEDIATE',
    explanation: '<strong>Express</strong> adalah framework HTTP minimalis paling populer di Node. Menambah routing, middleware, dan utilitas respons di atas <code>http</code> bawaan.',
    code: `import express from "express";

const app = express();
app.use(express.json());  // parse JSON body

// Route handlers
app.get("/", (req, res) => {
  res.send("Hello Express");
});

app.get("/users/:id", (req, res) => {
  const { id } = req.params;
  const { full } = req.query;
  res.json({ id, full: full === "1" });
});

app.post("/users", (req, res) => {
  const user = req.body;
  // ... save
  res.status(201).json({ id: 1, ...user });
});

app.listen(3000, () =>
  console.log("http://localhost:3000")
);`
  },
  {
    id: 'middleware',
    title: 'Middleware Deep Dive',
    level: 'INTERMEDIATE',
    explanation: 'Middleware = fungsi dengan signature <code>(req, res, next)</code> yang dijalankan berurutan. Bisa modifikasi <code>req</code>/<code>res</code>, memutuskan kirim respons, atau panggil <code>next()</code>.<br><br>Error-handling middleware punya <strong>4 argumen</strong>: <code>(err, req, res, next)</code>.',
    code: `import express from "express";
const app = express();

// Global middleware (urutan penting)
app.use(express.json());

// Custom: logger
app.use((req, res, next) => {
  console.log(\`[\${new Date().toISOString()}] \${req.method} \${req.url}\`);
  next();
});

// Auth middleware
function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token) return res.status(401).json({ error: "No token" });
  // ... verify
  req.user = { id: 1 };
  next();
}

// Pakai per-route
app.get("/me", requireAuth, (req, res) => {
  res.json(req.user);
});

// Error handler (HARUS 4 argumen, ditaruh paling bawah)
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});`
  },
  {
    id: 'rest-api',
    title: 'REST API & JSON',
    level: 'INTERMEDIATE',
    explanation: 'REST API: resource direpresentasikan oleh URL, aksi oleh HTTP method. Konvensi: <code>GET /users</code> list, <code>GET /users/:id</code> detail, <code>POST /users</code> buat, <code>PUT/PATCH /users/:id</code> update, <code>DELETE /users/:id</code> hapus.',
    code: `import express from "express";
const app = express();
app.use(express.json());

// In-memory store (contoh saja)
let users = [{ id: 1, name: "Budi" }];
let nextId = 2;

// List
app.get("/users", (_, res) => res.json(users));

// Detail
app.get("/users/:id", (req, res) => {
  const u = users.find(x => x.id === +req.params.id);
  if (!u) return res.status(404).json({ error: "Not found" });
  res.json(u);
});

// Create
app.post("/users", (req, res) => {
  const user = { id: nextId++, ...req.body };
  users.push(user);
  res.status(201).json(user);
});

// Update
app.patch("/users/:id", (req, res) => {
  const u = users.find(x => x.id === +req.params.id);
  if (!u) return res.sendStatus(404);
  Object.assign(u, req.body);
  res.json(u);
});

// Delete
app.delete("/users/:id", (req, res) => {
  users = users.filter(x => x.id !== +req.params.id);
  res.sendStatus(204);
});`
  },
  {
    id: 'async-patterns',
    title: 'Async Patterns & Error Handling',
    level: 'ADVANCED',
    explanation: 'Di Node modern pakai <code>async/await</code>. Di Express 4, error di async handler <strong>tidak otomatis</strong> masuk ke error middleware — bungkus pakai wrapper atau pakai Express 5 (yang handle otomatis).<br><br>Hindari callback hell dan "unhandled promise rejection".',
    code: `// Wrapper untuk async handler di Express 4
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

app.get("/users/:id", asyncHandler(async (req, res) => {
  const user = await db.findUser(req.params.id);
  if (!user) throw new Error("Not found");
  res.json(user);
}));

// Paralel
const [user, orders] = await Promise.all([
  db.findUser(id),
  db.findOrders(id),
]);

// Race dengan timeout
const withTimeout = (p, ms) => Promise.race([
  p,
  new Promise((_, rej) =>
    setTimeout(() => rej(new Error("timeout")), ms)
  ),
]);

// Catch global unhandled
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled:", reason);
});`
  },
  {
    id: 'database',
    title: 'Working with Databases',
    level: 'ADVANCED',
    explanation: 'Node bisa konek ke hampir semua database. Untuk PostgreSQL pakai <code>pg</code>, MySQL <code>mysql2</code>, MongoDB <code>mongodb</code>/<code>mongoose</code>, SQLite <code>better-sqlite3</code>. Untuk ORM populer: <strong>Prisma</strong>, <strong>Drizzle</strong>, <strong>Sequelize</strong>.',
    code: `// ====== Raw PostgreSQL (pg) ======
import pg from "pg";
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const { rows } = await pool.query(
  "SELECT * FROM users WHERE id = $1",  // parameterized!
  [userId]
);

// ====== Prisma ORM ======
// schema.prisma: model User { id Int @id; name String }
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

const user = await prisma.user.findUnique({
  where: { id: 1 },
  include: { orders: true }
});

const newUser = await prisma.user.create({
  data: { name: "Ani", email: "ani@x.com" }
});

// ====== MongoDB ======
import { MongoClient } from "mongodb";
const client = new MongoClient(uri);
const db = client.db("app");
await db.collection("users").insertOne({ name: "Budi" });`
  },
  {
    id: 'auth-jwt',
    title: 'Authentication & JWT',
    level: 'ADVANCED',
    explanation: 'Pola umum: hash password dengan <strong>bcrypt</strong>, terbitkan <strong>JWT</strong> saat login, verifikasi JWT pada request berikutnya. JWT = token signed yang bawa payload claims (user id, exp).<br><br>Simpan JWT di httpOnly cookie (lebih aman dari XSS) atau Authorization header.',
    code: `import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET;

// Register
app.post("/register", async (req, res) => {
  const { email, password } = req.body;
  const hash = await bcrypt.hash(password, 10);
  const user = await db.user.create({ email, password: hash });
  res.status(201).json({ id: user.id });
});

// Login
app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await db.user.findByEmail(email);
  if (!user) return res.status(401).end();

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).end();

  const token = jwt.sign({ sub: user.id }, SECRET, { expiresIn: "7d" });
  res.json({ token });
});

// Middleware verifikasi
function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Invalid token" });
  }
}`
  },
  {
    id: 'testing',
    title: 'Testing (Node & Jest)',
    level: 'ADVANCED',
    explanation: 'Node 20+ punya <strong>test runner bawaan</strong> (<code>node:test</code>). Yang populer: <strong>Vitest</strong> (cepat, ESM-first), <strong>Jest</strong> (matang, ekosistem besar). Supertest untuk tes endpoint HTTP tanpa listen beneran.',
    code: `// ====== Built-in node:test ======
import { test } from "node:test";
import assert from "node:assert";
import { add } from "./math.js";

test("add dua angka", () => {
  assert.strictEqual(add(2, 3), 5);
});

test("async test", async () => {
  const data = await fetchData();
  assert.ok(data.length > 0);
});

// Jalankan: node --test

// ====== Vitest / Jest ======
import { describe, it, expect } from "vitest";

describe("User service", () => {
  it("returns user by id", async () => {
    const user = await getUser(1);
    expect(user.name).toBe("Budi");
  });
});

// ====== Supertest untuk Express ======
import request from "supertest";
import app from "./app.js";

const res = await request(app)
  .post("/users")
  .send({ name: "Ani" });
expect(res.status).toBe(201);`
  },
  {
    id: 'deployment',
    title: 'Deployment & Best Practices',
    level: 'ADVANCED',
    explanation: 'Checklist produksi: <strong>dotenv</strong> untuk config, <strong>nodemon</strong> dev-only, <strong>PM2</strong> / Docker untuk process management, logging terstruktur (<strong>pino</strong>/<strong>winston</strong>), graceful shutdown, health check endpoint, rate limiting.<br><br>Platform umum: Railway, Fly.io, Render, Vercel (serverless), VPS + PM2.',
    code: `// 1. dotenv — load .env ke process.env
// npm i dotenv
import "dotenv/config";
const PORT = process.env.PORT || 3000;

// 2. Logger terstruktur (pino)
import pino from "pino";
const log = pino();
log.info({ userId: 1 }, "user logged in");

// 3. Graceful shutdown
const server = app.listen(PORT);
["SIGTERM", "SIGINT"].forEach((sig) => {
  process.on(sig, () => {
    log.info("Shutting down...");
    server.close(() => {
      db.disconnect();
      process.exit(0);
    });
  });
});

// 4. Health check untuk load balancer
app.get("/healthz", (_, res) => res.json({ ok: true }));

// 5. PM2 (process manager)
// npm i -g pm2
// pm2 start app.js -i max   # cluster mode, pakai semua CPU
// pm2 logs
// pm2 restart app

// 6. Dockerfile sederhana
// FROM node:20-alpine
// WORKDIR /app
// COPY package*.json ./
// RUN npm ci --production
// COPY . .
// CMD ["node", "app.js"]`
  },
  {
    id: 'cli',
    title: 'Building a CLI Tool',
    level: 'ADVANCED',
    explanation: 'Node sangat cocok untuk <strong>Command Line Interface</strong>. Pola dasar: baca <code>process.argv</code>, parse flag/argumen, jalankan aksi, exit dengan status code.<br><br>Library populer: <code>commander</code> & <code>yargs</code> untuk parsing, <code>@inquirer/prompts</code> untuk prompt interaktif, <code>chalk</code> untuk warna, <code>ora</code> untuk spinner. Supaya bisa dipanggil global, tambahkan <code>bin</code> di package.json + shebang di file.',
    code: `#!/usr/bin/env node
// file: bin/mytool.js

// === Manual parsing ===
const [cmd, ...args] = process.argv.slice(2);

switch (cmd) {
  case "hello":
    console.log(\`Hi \${args[0] || "world"}\`);
    break;
  case "--version":
  case "-v":
    console.log("1.0.0");
    break;
  default:
    console.log("Usage: mytool <hello|--version> [name]");
    process.exit(1);
}

// === Pakai commander (lebih rapi) ===
// npm i commander
import { Command } from "commander";
const program = new Command();

program
  .name("mytool")
  .version("1.0.0")
  .description("Contoh CLI");

program
  .command("greet <name>")
  .option("-u, --upper", "uppercase")
  .action((name, opts) => {
    const msg = \`Hi \${name}\`;
    console.log(opts.upper ? msg.toUpperCase() : msg);
  });

program.parse();

// === Prompt interaktif ===
// npm i @inquirer/prompts
import { input, confirm, select } from "@inquirer/prompts";

const name = await input({ message: "Nama kamu?" });
const lang = await select({
  message: "Bahasa favorit?",
  choices: ["JavaScript", "Python", "Go"]
});
const ok = await confirm({ message: "Lanjut?" });

// === Supaya bisa dipanggil global ===
// package.json:
// {
//   "bin": { "mytool": "./bin/mytool.js" },
//   "type": "module"
// }
// Lalu: npm link  (dev) atau npm publish  (rilis)
// Setelah itu: mytool greet Budi --upper`
  },
  {
    id: 'case-library',
    title: 'Case Study: Library CLI System',
    level: 'ADVANCED',
    explanation: 'Studi kasus menggabungkan banyak konsep: <strong>CLI</strong>, <strong>fs promises</strong> untuk persistensi JSON, <strong>modul</strong> terpisah, <strong>error handling</strong>, dan logging history.<br><br>Fitur: <code>add-book</code>, <code>list-books</code>, <code>borrow</code>, <code>return</code>, <code>history</code>. Data disimpan di <code>data/books.json</code> dan <code>data/history.json</code>. Coba perluas sendiri: tambah search, due date, atau pindah ke SQLite.',
    code: `#!/usr/bin/env node
// === file: bin/library.js ===
import { Command } from "commander";
import { addBook, listBooks, borrowBook, returnBook, getHistory }
  from "../src/library.js";

const program = new Command();
program.name("library").version("1.0.0");

program.command("add <title> <author>")
  .description("Tambah buku baru")
  .action(async (title, author) => {
    const book = await addBook({ title, author });
    console.log(\`✓ Buku ditambah: #\${book.id} \${book.title}\`);
  });

program.command("list")
  .description("Lihat semua buku")
  .action(async () => {
    const books = await listBooks();
    books.forEach(b => {
      const status = b.borrowedBy ? \`(dipinjam \${b.borrowedBy})\` : "(tersedia)";
      console.log(\`#\${b.id} - \${b.title} by \${b.author} \${status}\`);
    });
  });

program.command("borrow <id> <user>")
  .action(async (id, user) => {
    await borrowBook(+id, user);
    console.log(\`✓ \${user} meminjam buku #\${id}\`);
  });

program.command("return <id>")
  .action(async (id) => {
    await returnBook(+id);
    console.log(\`✓ Buku #\${id} dikembalikan\`);
  });

program.command("history [bookId]")
  .description("Lihat history (opsional filter buku)")
  .action(async (bookId) => {
    const logs = await getHistory(bookId ? +bookId : null);
    logs.forEach(l =>
      console.log(\`[\${l.at}] \${l.action} buku #\${l.bookId} oleh \${l.user}\`)
    );
  });

program.parseAsync();

// === file: src/library.js ===
import fs from "node:fs/promises";
import path from "node:path";

const DATA_DIR = path.join(process.cwd(), "data");
const BOOKS = path.join(DATA_DIR, "books.json");
const HIST  = path.join(DATA_DIR, "history.json");

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, "utf-8"));
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    throw err;
  }
}
async function writeJson(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(data, null, 2));
}
async function logHistory(entry) {
  const logs = await readJson(HIST, []);
  logs.push({ at: new Date().toISOString(), ...entry });
  await writeJson(HIST, logs);
}

export async function addBook({ title, author }) {
  const books = await readJson(BOOKS, []);
  const id = books.length ? Math.max(...books.map(b => b.id)) + 1 : 1;
  const book = { id, title, author, borrowedBy: null };
  books.push(book);
  await writeJson(BOOKS, books);
  await logHistory({ action: "added", bookId: id, user: "system" });
  return book;
}

export async function listBooks() {
  return readJson(BOOKS, []);
}

export async function borrowBook(id, user) {
  const books = await readJson(BOOKS, []);
  const book = books.find(b => b.id === id);
  if (!book) throw new Error(\`Buku #\${id} tidak ada\`);
  if (book.borrowedBy) throw new Error("Sedang dipinjam");
  book.borrowedBy = user;
  await writeJson(BOOKS, books);
  await logHistory({ action: "borrowed", bookId: id, user });
}

export async function returnBook(id) {
  const books = await readJson(BOOKS, []);
  const book = books.find(b => b.id === id);
  if (!book) throw new Error(\`Buku #\${id} tidak ada\`);
  const user = book.borrowedBy ?? "unknown";
  book.borrowedBy = null;
  await writeJson(BOOKS, books);
  await logHistory({ action: "returned", bookId: id, user });
}

export async function getHistory(bookId = null) {
  const logs = await readJson(HIST, []);
  return bookId ? logs.filter(l => l.bookId === bookId) : logs;
}

// === Cara pakai ===
// npm link
// library add "Clean Code" "Robert Martin"
// library add "Node Dasar" "Anonim"
// library list
// library borrow 1 budi
// library return 1
// library history
// library history 1`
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
.node-course-page {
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
  display: flex; flex-direction: column;
  padding: 24px 20px; gap: 32px;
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
  font-size: 0.9rem; font-weight: 800;
  background: linear-gradient(135deg, #68A063 0%, #3C873A 100%);
  color: #fff;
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
  background: linear-gradient(135deg, rgba(104,160,99,0.08) 0%, rgba(60,135,58,0.04) 100%);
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
  .node-course-page {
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
  .node-course-page {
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
