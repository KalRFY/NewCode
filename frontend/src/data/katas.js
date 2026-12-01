// Semua soal (katas) untuk Learning Modules disimpan langsung di frontend,
// jadi website tetap bisa menampilkan soal tanpa backend / database.
// Sumber data: backend/seed_*.sql dan backend/update_*.sql (sudah digabung).
import rawKatas from './katas.json'

export const katas = rawKatas.map((kata) => ({ ...kata, id: kata.slug }))

export const getKatasByModule = (module) =>
  katas.filter((kata) => kata.module === module)

export const getKataBySlug = (slug) =>
  katas.find((kata) => kata.slug === slug) || null
