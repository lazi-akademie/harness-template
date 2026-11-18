// Vergleicht die Skill-Quelle (.agents/skills) mit der Kopie für Claude Code (.claude/skills).

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { PROJEKT } from './env.mjs'

export const QUELLE = join(PROJEKT, '.agents', 'skills')
export const ZIEL = join(PROJEKT, '.claude', 'skills')

function dateienIn(ordner) {
  if (!existsSync(ordner)) return []
  return readdirSync(ordner, { recursive: true })
    .map(String)
    .filter(pfad => statSync(join(ordner, pfad)).isFile())
    .filter(pfad => !pfad.split(/[\\/]/).includes('.DS_Store'))
    .sort()
}

// Jede Abweichung mit ihrer Art:
//   fehlt      – nur in der Quelle, wird beim Sync kopiert
//   veraltet   – in beiden, die Quelle ist neuer: wird beim Sync überschrieben
//   nurKopie   – nur in .claude/skills (z. B. von Claude Code selbst angelegt)
//   kopieNeuer – in beiden, aber die Kopie wurde zuletzt geändert
export function unterschiede() {
  const quelle = dateienIn(QUELLE)
  const ziel = dateienIn(ZIEL)
  const liste = []
  for (const pfad of quelle) {
    if (!ziel.includes(pfad)) {
      liste.push({ pfad, art: 'fehlt' })
      continue
    }
    const a = join(QUELLE, pfad)
    const b = join(ZIEL, pfad)
    if (readFileSync(a).equals(readFileSync(b))) continue
    liste.push({ pfad, art: statSync(b).mtimeMs > statSync(a).mtimeMs ? 'kopieNeuer' : 'veraltet' })
  }
  for (const pfad of ziel) {
    if (!quelle.includes(pfad)) liste.push({ pfad, art: 'nurKopie' })
  }
  return liste
}

const TEXT = {
  fehlt: 'fehlt in .claude/skills',
  veraltet: 'veraltet in .claude/skills',
  nurKopie: 'nur in .claude/skills',
  kopieNeuer: 'in .claude/skills neuer als in .agents/skills',
}

export function abweichungen() {
  return unterschiede().map(({ pfad, art }) => `${TEXT[art]}: ${pfad}`)
}
