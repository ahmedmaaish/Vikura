// Rasterizes the Vikura brand SVG into the PNG icons the PWA manifest needs.
// Run with: node scripts/generate-icons.mjs
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const pub = join(root, 'public')
const svg = readFileSync(join(pub, 'vikura-icon.svg'))

const targets = [
  { file: 'icon-192.png', size: 192 },
  { file: 'icon-512.png', size: 512 },
  { file: 'maskable-512.png', size: 512 }, // content sits inside the maskable safe zone already
  { file: 'apple-touch-icon-180.png', size: 180 },
  { file: 'favicon-32.png', size: 32 },
]

for (const { file, size } of targets) {
  await sharp(svg, { density: 384 })
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(join(pub, file))
  console.log('wrote', file, `${size}x${size}`)
}
console.log('done')
