// Liest und schreibt die Datei .env.local im Projektordner.
// Werte werden nie ausgegeben: Wer prüfen will, ob etwas da ist, nimmt `laenge()`.

import { chmodSync, copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const PROJEKT = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const ENV_DATEI = join(PROJEKT, '.env.local')
const VORLAGE = join(PROJEKT, '.env.example')

const ZEILE = /^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/

function entferneAnfuehrungszeichen(wert) {
  const umschlossen = /^(["'])(.*)\1$/.exec(wert)
  return umschlossen ? umschlossen[2] : wert
}

export function leseEnv() {
  if (!existsSync(ENV_DATEI)) return {}
  const werte = {}
  for (const zeile of readFileSync(ENV_DATEI, 'utf8').split(/\r?\n/)) {
    const treffer = ZEILE.exec(zeile)
    if (treffer) werte[treffer[1]] = entferneAnfuehrungszeichen(treffer[2])
  }
  return werte
}

export function laenge(name) {
  return (leseEnv()[name] ?? '').length
}

function legeDateiAn() {
  if (existsSync(ENV_DATEI)) return
  if (existsSync(VORLAGE)) copyFileSync(VORLAGE, ENV_DATEI)
  else writeFileSync(ENV_DATEI, '')
}

// Setzt mehrere Werte auf einmal: vorhandene Zeilen werden ersetzt, neue angehängt.
export function schreibeEnv(neueWerte) {
  legeDateiAn()
  const offen = new Map(Object.entries(neueWerte))
  const zeilen = readFileSync(ENV_DATEI, 'utf8').split(/\r?\n/).map(zeile => {
    const treffer = ZEILE.exec(zeile)
    if (!treffer || !offen.has(treffer[1])) return zeile
    const wert = offen.get(treffer[1])
    offen.delete(treffer[1])
    return `${treffer[1]}=${wert}`
  })
  while (zeilen.length > 0 && zeilen.at(-1) === '') zeilen.pop()
  for (const [name, wert] of offen) zeilen.push(`${name}=${wert}`)
  writeFileSync(ENV_DATEI, zeilen.join('\n') + '\n')
  try {
    chmodSync(ENV_DATEI, 0o600)
  } catch {
    // Windows kennt keine Unix-Rechte; die Datei bleibt trotzdem nur in diesem Ordner.
  }
}
