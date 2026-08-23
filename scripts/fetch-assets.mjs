#!/usr/bin/env node
/**
 * Downloads the CC0 environment assets the showroom needs from Poly Haven.
 *
 * Everything here is CC0 (public domain). Author credits are still written to
 * public/assets/LICENSES.md because crediting is good practice even when the
 * licence does not require it.
 *
 * Idempotent: files already on disk are skipped, so re-running is cheap.
 *
 *   node scripts/fetch-assets.mjs           # download anything missing
 *   node scripts/fetch-assets.mjs --force   # re-download everything
 */

import { mkdir, writeFile, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import process from 'node:process'

const API = 'https://api.polyhaven.com'
const OUT = join(process.cwd(), 'public', 'assets')
const FORCE = process.argv.includes('--force')

/** HDRIs drive environment lighting and reflections. 1k keeps the web payload sane. */
const HDRIS = [
  { id: 'farm_field_puresky', res: '1k', as: 'day', note: 'Daylight through the curtain wall' },
  { id: 'evening_road_01_puresky', res: '1k', as: 'evening', note: 'Golden-hour mode' },
  { id: 'brown_photostudio_02', res: '1k', as: 'studio', note: 'Clean reflections for vehicle inspection' },
]

/**
 * PBR texture sets. `arm` packs AO/Roughness/Metalness into one RGB image, so
 * three maps cost one HTTP request instead of three.
 */
const TEXTURES = [
  { id: 'marble_01', res: '1k', as: 'floor-marble', maps: ['Diffuse', 'arm', 'nor_gl'], note: 'Polished showroom floor' },
  { id: 'dark_wood', res: '1k', as: 'wood-slat', maps: ['Diffuse', 'arm', 'nor_gl'], note: 'Walnut slat feature wall' },
  { id: 'beige_wall_001', res: '1k', as: 'wall-plaster', maps: ['Diffuse', 'arm', 'nor_gl'], note: 'Interior plaster walls' },
]

/** Maps Poly Haven's map keys onto the short filenames the loader expects. */
const MAP_FILENAME = { Diffuse: 'diff', arm: 'arm', nor_gl: 'nor', Rough: 'rough', AO: 'ao', Displacement: 'disp' }

const log = (...a) => console.log('[assets]', ...a)

async function exists(path) {
  try {
    const s = await stat(path)
    return s.size > 0
  } catch {
    return false
  }
}

async function getJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`)
  return res.json()
}

async function download(url, dest) {
  if (!FORCE && (await exists(dest))) {
    log('skip', dest.replace(OUT, 'public/assets'))
    return { skipped: true, bytes: 0 }
  }
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`)
  const buf = Buffer.from(await res.arrayBuffer())
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, buf)
  log('saved', dest.replace(OUT, 'public/assets'), `${(buf.length / 1048576).toFixed(2)} MB`)
  return { skipped: false, bytes: buf.length }
}

/** Poly Haven exposes authors as { "Name": "All" | "Diffuse map" | ... }. */
function creditsFor(info) {
  return Object.keys(info?.authors ?? {}).join(', ') || 'Poly Haven'
}

async function main() {
  const manifest = { generatedAt: new Date().toISOString(), hdris: {}, textures: {} }
  const credits = []
  let total = 0

  for (const hdri of HDRIS) {
    const [files, info] = await Promise.all([
      getJson(`${API}/files/${hdri.id}`),
      getJson(`${API}/info/${hdri.id}`),
    ])
    const entry = files?.hdri?.[hdri.res]?.hdr
    if (!entry?.url) throw new Error(`No ${hdri.res} .hdr for ${hdri.id}`)

    const file = `${hdri.as}.hdr`
    const { bytes } = await download(entry.url, join(OUT, 'hdri', file))
    total += bytes

    manifest.hdris[hdri.as] = { path: `/assets/hdri/${file}`, source: hdri.id, resolution: hdri.res, note: hdri.note }
    credits.push({ name: info?.name ?? hdri.id, id: hdri.id, type: 'HDRI', authors: creditsFor(info) })
  }

  for (const tex of TEXTURES) {
    const [files, info] = await Promise.all([
      getJson(`${API}/files/${tex.id}`),
      getJson(`${API}/info/${tex.id}`),
    ])

    const maps = {}
    for (const key of tex.maps) {
      const entry = files?.[key]?.[tex.res]?.jpg
      if (!entry?.url) {
        log('warn', `${tex.id} has no ${key} @ ${tex.res}, skipping that map`)
        continue
      }
      const short = MAP_FILENAME[key] ?? key.toLowerCase()
      const file = `${short}.jpg`
      const { bytes } = await download(entry.url, join(OUT, 'textures', tex.as, file))
      total += bytes
      maps[short] = `/assets/textures/${tex.as}/${file}`
    }

    manifest.textures[tex.as] = { maps, source: tex.id, resolution: tex.res, note: tex.note }
    credits.push({ name: info?.name ?? tex.id, id: tex.id, type: 'Texture', authors: creditsFor(info) })
  }

  await mkdir(OUT, { recursive: true })
  await writeFile(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')

  const licenses = [
    '# Third-party assets',
    '',
    'Every asset below comes from [Poly Haven](https://polyhaven.com) and is released under',
    '[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain). Attribution is',
    'not legally required; it is recorded here because the authors deserve the credit.',
    '',
    'Regenerate with `npm run assets`.',
    '',
    '| Asset | Poly Haven ID | Type | Author(s) |',
    '| --- | --- | --- | --- |',
    ...credits.map((c) => `| ${c.name} | \`${c.id}\` | ${c.type} | ${c.authors} |`),
    '',
    '## Vehicle models',
    '',
    'The vehicles in the showroom are generated procedurally at runtime by',
    '`src/showroom/vehicles/procedural/` — no third-party car models are bundled.',
    'Any vehicle can be swapped to a real GLB by setting `asset.kind = "glb"` on its',
    'record in `src/data/showroom/vehicles.ts`; nothing else has to change.',
    '',
  ].join('\n')
  await writeFile(join(OUT, 'LICENSES.md'), licenses)

  log(`done — ${(total / 1048576).toFixed(2)} MB downloaded`)
  log('manifest: public/assets/manifest.json')
}

main().catch((err) => {
  console.error('[assets] FAILED:', err.message)
  process.exit(1)
})
