#!/usr/bin/env node
// Die Skills werden an EINER Stelle gepflegt: .agents/skills/ (gelesen von Codex,
// Antigravity und opencode). Claude Code liest nur .claude/skills/ – dorthin kopiert
// dieses Skript. Kopien statt Verknüpfungen, damit der Ordner auch unter Windows
// und als ZIP funktioniert.
//
//   node tools/sync-skills.mjs           kopieren (bricht ab, wenn dabei Arbeit verloren ginge)
//   node tools/sync-skills.mjs --pruefen nur prüfen (Exit-Code 1, wenn etwas abweicht)
//   node tools/sync-skills.mjs --force   kopieren und Änderungen in .claude/skills verwerfen

import { cpSync, existsSync, readdirSync, rmSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { PROJEKT } from './lib/env.mjs'
import { abweichungen, QUELLE, unterschiede, ZIEL } from './lib/skills.mjs'

function pruefen() {
  const liste = abweichungen()
  for (const zeile of liste) console.log(`  ${zeile}`)
  console.log(liste.length === 0 ? '✓ Skills sind synchron.' : `✗ ${liste.length} Abweichung(en).`)
  process.exit(liste.length === 0 ? 0 : 1)
}

// Was nur in der Kopie steht oder dort zuletzt geändert wurde, würde der Sync löschen.
function schuetzeKopie() {
  const gefaehrdet = unterschiede().filter(({ art }) => art === 'nurKopie' || art === 'kopieNeuer')
  if (gefaehrdet.length === 0 || process.argv.includes('--force')) return
  console.error('✗ Abgebrochen: Diese Dateien in .claude/skills würden dabei verloren gehen:')
  for (const { pfad } of gefaehrdet) console.error(`    ${pfad}`)
  console.error('\n  Skills werden in .agents/skills gepflegt. Verschiebe die Änderungen dorthin und starte')
  console.error('  den Sync noch einmal, oder verwirf sie mit: node tools/sync-skills.mjs --force')
  process.exit(1)
}

function kopieren() {
  for (const name of readdirSync(QUELLE)) {
    if (!statSync(join(QUELLE, name)).isDirectory()) continue
    rmSync(join(ZIEL, name), { recursive: true, force: true })
    cpSync(join(QUELLE, name), join(ZIEL, name), { recursive: true })
    console.log(`✓ ${relative(PROJEKT, join(ZIEL, name))}`)
  }
  for (const name of readdirSync(ZIEL)) {
    if (!existsSync(join(QUELLE, name))) {
      rmSync(join(ZIEL, name), { recursive: true, force: true })
      console.log(`− entfernt: .claude/skills/${name} (gibt es in .agents/skills nicht)`)
    }
  }
}

if (process.argv.includes('--pruefen')) pruefen()
schuetzeKopie()
kopieren()
