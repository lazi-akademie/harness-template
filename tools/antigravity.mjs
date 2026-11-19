#!/usr/bin/env node
// Verbindet Antigravity (App, IDE und CLI agy) mit lazi.works und Cloudinary.
//
// Antigravity bietet die Anmeldung bei lazi.works nur für Server an, die in der globalen
// Konfiguration stehen (~/.gemini/config/mcp_config.json). Dieses Skript trägt die beiden
// Server dort für genau diesen Ordner ein. Andere Einträge bleiben unberührt.
//
//   node tools/antigravity.mjs              eintragen oder auf diesen Ordner umstellen
//   node tools/antigravity.mjs --pruefen    nur zeigen, was eingetragen ist
//   node tools/antigravity.mjs --entfernen  die beiden Einträge wieder herausnehmen

import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { AG_DATEI, AG_SOLL, agZustand, leseAgKonfiguration } from './lib/antigravity.mjs'

function lies() {
  try {
    return leseAgKonfiguration()
  } catch (fehler) {
    console.error(`Die Datei ${AG_DATEI} ist kein gültiges JSON (${fehler.message}).`)
    console.error('Ich ändere sie nicht. Bitte zeig die Meldung deiner Dozentin oder deinem Dozenten.')
    process.exit(1)
  }
}

function schreib(konfiguration) {
  mkdirSync(dirname(AG_DATEI), { recursive: true })
  // Die Sicherung entsteht nur einmal und hält den Stand vor dem allerersten Eintrag fest.
  const sicherung = `${AG_DATEI}.vor-lazi`
  if (existsSync(AG_DATEI) && !existsSync(sicherung)) copyFileSync(AG_DATEI, sicherung)
  writeFileSync(AG_DATEI, `${JSON.stringify(konfiguration, null, 2)}\n`)
}

const modus = process.argv[2] ?? ''
const konfiguration = lies()
const vorher = agZustand(konfiguration.mcpServers)
const fertig = Object.values(vorher).every(stand => stand === 'eingetragen')

if (modus === '--pruefen') {
  const text = { eingetragen: 'eingetragen', fehlt: 'fehlt', woanders: 'zeigt auf einen anderen Ordner' }
  for (const [name, stand] of Object.entries(vorher)) console.log(`${name}: ${text[stand]}`)
  process.exit(fertig ? 0 : 1)
}

if (modus === '--entfernen') {
  const server = { ...konfiguration.mcpServers }
  for (const name of Object.keys(AG_SOLL)) delete server[name]
  schreib({ ...konfiguration, mcpServers: server })
  console.log('lazi und cloudinary sind aus der Antigravity-Konfiguration entfernt.')
  console.log('Starte Antigravity neu, damit es die Änderung übernimmt.')
  process.exit(0)
}

if (modus !== '') {
  console.error(`Unbekannte Option „${modus}“. Erlaubt: --pruefen, --entfernen`)
  process.exit(2)
}

if (fertig) {
  console.log('Antigravity ist schon mit diesem Ordner verbunden. Nichts zu tun.')
  process.exit(0)
}

schreib({ ...konfiguration, mcpServers: { ...konfiguration.mcpServers, ...AG_SOLL } })
const text = { fehlt: 'neu eingetragen', woanders: 'auf diesen Ordner umgestellt', eingetragen: 'war schon da' }
for (const [name, stand] of Object.entries(vorher)) console.log(`${name}: ${text[stand]}`)
console.log('')
console.log('Nächste Schritte:')
console.log('1. Antigravity ganz beenden und neu öffnen.')
console.log('2. Links auf „Customizations“, oben „Installed“, ganz unten bei „MCP Servers“ neben lazi auf „Authenticate“.')
console.log('3. Im Browser mit dem Akademie-Konto (@lazi-akademie.de) anmelden und „Zulassen“ klicken.')
