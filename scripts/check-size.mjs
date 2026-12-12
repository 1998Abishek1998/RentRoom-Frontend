// Fails when the JS a visitor downloads to see /login is over the budget (gzipped).
// Counts the entry chunk, the login page chunk, and everything they import statically.
import { readFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'

const budget = 100 * 1024
const manifest = JSON.parse(readFileSync('build/.vite/manifest.json', 'utf8'))
const files = new Set()
const walk = (key) => {
  const chunk = manifest[key]
  if (files.has(chunk.file)) return
  files.add(chunk.file)
  chunk.imports?.forEach(walk)
}
walk('index.html')
walk('src/pages/Auth/Login.tsx')

const size = [...files].reduce((sum, f) => sum + gzipSync(readFileSync(`build/${f}`)).length, 0)
console.log(`/login JS: ${(size / 1024).toFixed(1)} KB gzipped (budget ${budget / 1024} KB)`)
if (size > budget) process.exit(1)
