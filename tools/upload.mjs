#!/usr/bin/env node
// Lädt eine Datei mit einem Upload-Ticket von lazi.works zu Cloudinary hoch.
//
// Die Tools `werk_upload_ticket` und `aihub_upload_ticket` liefern ein Ticket
// ({ uploadUrl, felder }). Speichere die Antwort als JSON-Datei und rufe dann auf:
//
//   node tools/upload.mjs .tmp/ticket.json arbeiten/entwuerfe/plakat.png
//
// Ausgabe: public_id, secure_url und Maße der hochgeladenen Datei als JSON.

import { readFileSync } from 'node:fs'
import { basename } from 'node:path'

async function main() {
  const [ticketDatei, datei] = process.argv.slice(2)
  if (!ticketDatei || !datei) {
    console.error('Aufruf: node tools/upload.mjs <ticket.json> <datei>')
    process.exit(2)
  }

  const ticket = JSON.parse(readFileSync(ticketDatei, 'utf8'))
  if (typeof ticket.uploadUrl !== 'string' || typeof ticket.felder !== 'object') {
    throw new Error('Die Ticket-Datei braucht die Felder „uploadUrl“ und „felder“ aus der MCP-Antwort.')
  }
  if (new URL(ticket.uploadUrl).origin !== 'https://api.cloudinary.com') {
    throw new Error('Das Ticket zeigt nicht auf Cloudinary. Aus Sicherheitsgründen lade ich dorthin nichts hoch.')
  }

  const formular = new FormData()
  for (const [feld, wert] of Object.entries(ticket.felder)) formular.append(feld, String(wert))
  formular.append('file', new Blob([readFileSync(datei)]), basename(datei))

  const antwort = await fetch(ticket.uploadUrl, { method: 'POST', body: formular })
  const text = await antwort.text()
  let ergebnis
  try {
    ergebnis = JSON.parse(text)
  } catch {
    throw new Error(`Cloudinary hat unerwartet geantwortet (${antwort.status}).`)
  }
  if (!antwort.ok) {
    throw new Error(`Cloudinary hat abgelehnt (${antwort.status}): ${ergebnis?.error?.message ?? 'ohne Begründung'}`)
  }

  const { public_id, secure_url, resource_type, format, width, height, duration, bytes } = ergebnis
  console.log(JSON.stringify({ public_id, secure_url, resource_type, format, width, height, duration, bytes }, null, 2))
}

main().catch(fehler => {
  console.error(`✗ ${fehler.message}`)
  process.exit(1)
})
