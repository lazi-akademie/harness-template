#!/usr/bin/env node
// Speichert einen Zugangswert aus der Zwischenablage in .env.local – ohne ihn anzuzeigen.
//
//   node tools/key.mjs cloudinary          liest „CLOUDINARY_URL=cloudinary://KEY:SECRET@CLOUD“
//                                          und legt die drei Cloudinary-Werte an
//   node tools/key.mjs <NAME>              speichert die Zwischenablage unter <NAME>

import { execFileSync } from 'node:child_process'
import { schreibeEnv } from './lib/env.mjs'

function leseZwischenablage() {
  const versuche = {
    darwin: [['pbpaste', []]],
    win32: [['powershell', ['-NoProfile', '-Command', 'Get-Clipboard -Raw']]],
    linux: [['wl-paste', ['--no-newline']], ['xclip', ['-selection', 'clipboard', '-o']], ['xsel', ['--clipboard', '--output']]],
  }[process.platform] ?? []

  for (const [befehl, argumente] of versuche) {
    try {
      return execFileSync(befehl, argumente, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
    } catch {
      // nächstes Werkzeug probieren
    }
  }
  throw new Error('Ich komme nicht an die Zwischenablage. Unter Linux hilft: wl-clipboard oder xclip installieren.')
}

function zerlegeCloudinaryUrl(text) {
  const url = text.replace(/^CLOUDINARY_URL\s*=\s*/, '').replace(/^["']|["']$/g, '')
  const treffer = /^cloudinary:\/\/([^:]+):([^@]+)@([^/?#\s]+)$/.exec(url)
  if (!treffer) {
    throw new Error(
      'Das sieht nicht aus wie eine Cloudinary-Zugangszeile.\n' +
        'Erwartet wird: CLOUDINARY_URL=cloudinary://<API_KEY>:<API_SECRET>@<CLOUD_NAME>\n' +
        'Du findest sie in der Cloudinary-Konsole unter Settings → API Keys („API environment variable“).',
    )
  }
  const [, apiKey, apiSecret, cloudName] = treffer
  return {
    CLOUDINARY_CLOUD_NAME: cloudName,
    CLOUDINARY_API_KEY: apiKey,
    CLOUDINARY_API_SECRET: apiSecret,
  }
}

function main() {
  const ziel = process.argv[2]
  if (!ziel) {
    console.error('Bitte angeben, was gespeichert werden soll, z. B.: node tools/key.mjs cloudinary')
    process.exit(2)
  }

  const inhalt = leseZwischenablage()
  if (!inhalt) throw new Error('Die Zwischenablage ist leer. Erst den Wert kopieren, dann noch einmal starten.')

  const istCloudinary = ziel.toLowerCase() === 'cloudinary'
  const name = ziel.toUpperCase()
  if (!istCloudinary && !/^[A-Z][A-Z0-9_]*$/.test(name)) {
    throw new Error(`„${ziel}“ ist kein gültiger Name. Erlaubt sind Buchstaben, Ziffern und _, z. B. ELEVENLABS_API_KEY.`)
  }
  const werte = istCloudinary
    ? zerlegeCloudinaryUrl(inhalt)
    : { [name]: inhalt.startsWith(`${name}=`) ? inhalt.slice(name.length + 1) : inhalt }

  if (Object.values(werte).some(wert => /\s/.test(wert))) {
    throw new Error('Der kopierte Text enthält Leerzeichen oder Zeilenumbrüche. Bitte nur den Wert selbst kopieren.')
  }

  schreibeEnv(werte)
  for (const [name, wert] of Object.entries(werte)) {
    console.log(`✓ ${name} gespeichert (${wert.length} Zeichen)`)
  }
  console.log('\nTipp: Kopiere jetzt irgendetwas anderes, damit der Schlüssel nicht in der Zwischenablage liegen bleibt.')
}

try {
  main()
} catch (fehler) {
  console.error(`✗ ${fehler.message}`)
  process.exit(1)
}
