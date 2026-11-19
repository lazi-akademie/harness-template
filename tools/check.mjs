#!/usr/bin/env node
// Systemcheck: Ist dieser Projektordner startklar?
//
//   node tools/check.mjs            prüft lokal (schnell, ohne Internet)
//   node tools/check.mjs --online   prüft zusätzlich, ob lazi.works und Cloudinary antworten
//
// Schlüssel werden nie angezeigt, nur ob sie da sind und wie lang sie sind.

import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { agZustand, leseAgKonfiguration } from './lib/antigravity.mjs'
import { ENV_DATEI, laenge, leseEnv, PROJEKT } from './lib/env.mjs'
import { abweichungen } from './lib/skills.mjs'

const LAZI_MCP = 'https://lazi.works/api/mcp'
const ergebnisse = []

function melde(gruppe, ok, text, tipp) {
  ergebnisse.push({ gruppe, ok, text, tipp })
}

function pruefeNode() {
  const haupt = Number(process.versions.node.split('.')[0])
  melde('Rechner', haupt >= 20, `Node.js ${process.versions.node}`, haupt >= 20 ? undefined : 'Node.js ab Version 20 von https://nodejs.org installieren (LTS).')
}

function pruefeZugangsdaten() {
  melde('Zugangsdaten', existsSync(ENV_DATEI), '.env.local vorhanden', 'Entsteht automatisch beim ersten „node tools/key.mjs …“.')
  for (const name of ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']) {
    const n = laenge(name)
    melde('Zugangsdaten', n > 0, n > 0 ? `${name} gesetzt (${n} Zeichen)` : `${name} fehlt`, n > 0 ? undefined : 'Cloudinary-Zeile kopieren, dann „node tools/key.mjs cloudinary“.')
  }
}

function pruefePlatzhalter() {
  const text = readFileSync(join(PROJEKT, 'AGENTS.md'), 'utf8')
  const offen = [...new Set([...text.matchAll(/\{\{([A-Z_]+)\}\}/g)].map(t => t[1]))]
  melde(
    'Individualisierung',
    offen.length === 0,
    offen.length === 0 ? 'AGENTS.md ist ausgefüllt' : `AGENTS.md: ${offen.length} Platzhalter offen (${offen.join(', ')})`,
    offen.length === 0 ? undefined : 'Mit dem Agenten /init-project ausführen (Codex: $init-project).',
  )
}

function pruefeAgentenDateien() {
  const dateien = {
    'Claude Code': ['.mcp.json', 'CLAUDE.md', '.claude/settings.json'],
    Codex: ['.codex/config.toml'],
    opencode: ['opencode.json'],
  }
  for (const [agent, liste] of Object.entries(dateien)) {
    const fehlt = liste.filter(datei => !existsSync(join(PROJEKT, datei)))
    melde('Agenten', fehlt.length === 0, `${agent}: Konfiguration ${fehlt.length === 0 ? 'vorhanden' : `unvollständig (${fehlt.join(', ')})`}`)
  }
  pruefeAntigravity()
  const liste = abweichungen()
  melde('Agenten', liste.length === 0, liste.length === 0 ? 'Skills für Claude Code synchron' : `Skills für Claude Code veraltet (${liste.length})`, liste.length === 0 ? undefined : '„node tools/sync-skills.mjs“ ausführen.')
}

// Antigravity liest seine Server global, nicht aus dem Ordner. Wer es nicht nutzt, braucht den Eintrag nicht:
// Deshalb ist „fehlt“ hier ein Hinweis (ok: null) und kein offener Punkt.
function pruefeAntigravity() {
  let zustand
  try {
    zustand = Object.values(agZustand(leseAgKonfiguration().mcpServers))
  } catch {
    melde('Agenten', false, 'Antigravity: globale MCP-Konfiguration ist kein gültiges JSON', 'Datei ~/.gemini/config/mcp_config.json prüfen lassen.')
    return
  }
  if (zustand.every(stand => stand === 'eingetragen')) {
    melde('Agenten', true, 'Antigravity: mit diesem Ordner verbunden')
  } else if (zustand.includes('woanders')) {
    melde('Agenten', null, 'Antigravity: ist mit einem anderen Ordner verbunden', 'Für diesen Ordner: „node tools/antigravity.mjs“.')
  } else {
    melde('Agenten', null, 'Antigravity: noch nicht verbunden (nur nötig, wenn du Antigravity nutzt)', '„node tools/antigravity.mjs“ ausführen.')
  }
}

async function pruefeOnline() {
  try {
    const antwort = await fetch(LAZI_MCP, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
    const erwartet = antwort.status === 401 && (antwort.headers.get('www-authenticate') ?? '').includes('Bearer')
    melde('Online', erwartet, erwartet ? 'lazi.works-MCP erreichbar (wartet auf Anmeldung)' : `lazi.works-MCP antwortet unerwartet (${antwort.status})`)
  } catch (fehler) {
    melde('Online', false, `lazi.works nicht erreichbar (${fehler.message})`, 'Internetverbindung prüfen.')
  }

  const env = leseEnv()
  if (!env.CLOUDINARY_CLOUD_NAME || !env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
    melde('Online', false, 'Cloudinary-Test übersprungen (Zugangsdaten fehlen)')
    return
  }
  try {
    const anmeldung = Buffer.from(`${env.CLOUDINARY_API_KEY}:${env.CLOUDINARY_API_SECRET}`).toString('base64')
    const antwort = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(env.CLOUDINARY_CLOUD_NAME)}/usage`, {
      headers: { authorization: `Basic ${anmeldung}` },
    })
    melde(
      'Online',
      antwort.ok,
      antwort.ok ? `Cloudinary-Zugang funktioniert (Cloud „${env.CLOUDINARY_CLOUD_NAME}“)` : `Cloudinary lehnt ab (${antwort.status})`,
      antwort.ok ? undefined : 'Zugangszeile in der Cloudinary-Konsole neu kopieren und „node tools/key.mjs cloudinary“ wiederholen.',
    )
  } catch (fehler) {
    melde('Online', false, `Cloudinary nicht erreichbar (${fehler.message})`)
  }
}

function drucke() {
  let gruppe = ''
  for (const eintrag of ergebnisse) {
    if (eintrag.gruppe !== gruppe) {
      gruppe = eintrag.gruppe
      console.log(`\n${gruppe}`)
    }
    const zeichen = eintrag.ok === null ? '·' : eintrag.ok ? '✓' : '✗'
    console.log(`  ${zeichen} ${eintrag.text}`)
    if (eintrag.ok !== true && eintrag.tipp) console.log(`      → ${eintrag.tipp}`)
  }
  const offen = ergebnisse.filter(e => e.ok === false).length
  console.log(offen === 0 ? '\nAlles startklar.' : `\n${offen} Punkt(e) offen.`)
  return offen
}

pruefeNode()
pruefeZugangsdaten()
pruefePlatzhalter()
pruefeAgentenDateien()
if (process.argv.includes('--online')) await pruefeOnline()
process.exit(drucke() === 0 ? 0 : 1)
