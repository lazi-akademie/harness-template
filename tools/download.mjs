#!/usr/bin/env node
// Lädt eine Datei aus dem Internet herunter, auf jedem Betriebssystem gleich.
// (Unter Windows ist „curl“ in der PowerShell ein anderes Programm mit anderen Optionen.)
//
//   node tools/download.mjs "<link>" arbeiten/downloads/<name>.png

import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'

async function main() {
  const [link, ziel] = process.argv.slice(2)
  if (!link || !ziel) {
    console.error('Aufruf: node tools/download.mjs "<link>" <zieldatei>')
    process.exit(2)
  }
  if (new URL(link).protocol !== 'https:') throw new Error('Ich lade nur über https herunter.')

  const antwort = await fetch(link, { redirect: 'follow' })
  if (!antwort.ok) throw new Error(`Der Download ist fehlgeschlagen (${antwort.status}).`)

  const daten = Buffer.from(await antwort.arrayBuffer())
  mkdirSync(dirname(ziel), { recursive: true })
  writeFileSync(ziel, daten)
  console.log(`✓ ${ziel} gespeichert (${(daten.length / 1024).toFixed(0)} KB, ${antwort.headers.get('content-type') ?? 'unbekannter Typ'})`)
}

main().catch(fehler => {
  console.error(`✗ ${fehler.message}`)
  process.exit(1)
})
