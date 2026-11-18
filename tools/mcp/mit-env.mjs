#!/usr/bin/env node
// Startet einen lokalen MCP-Server mit den Zugangsdaten aus .env.local.
//
// Alle vier Agenten (Claude Code, Codex, Antigravity, opencode) rufen diesen Starter auf,
// statt die Schlüssel selbst in ihre Konfiguration zu schreiben. So liegen die Werte an
// genau einer Stelle, und die Konfigurationsdateien dürfen geteilt werden.
//
//   node tools/mcp/mit-env.mjs cloudinary

import { spawn } from 'node:child_process'
import { leseEnv } from '../lib/env.mjs'

const SERVER = {
  cloudinary: {
    braucht: ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'],
    befehl: 'npx',
    argumente: ['-y', '--package', '@cloudinary/asset-management@0.5.9', '--', 'mcp', 'start'],
    einrichten: 'node tools/key.mjs cloudinary',
  },
}

const name = process.argv[2]
const server = SERVER[name]
if (!server) {
  console.error(`Unbekannter Server „${name}“. Bekannt: ${Object.keys(SERVER).join(', ')}`)
  process.exit(2)
}

const env = leseEnv()
const fehlt = server.braucht.filter(variable => !env[variable])
if (fehlt.length > 0) {
  // MCP-Server sprechen über stdout; Hinweise gehören deshalb nach stderr.
  console.error(`MCP-Server „${name}“ ist noch nicht eingerichtet. In .env.local fehlt: ${fehlt.join(', ')}`)
  console.error(`Einrichten: Zugangszeile kopieren, dann „${server.einrichten}“ ausführen.`)
  process.exit(1)
}

const kind = spawn(server.befehl, server.argumente, {
  stdio: 'inherit',
  env: { ...process.env, ...env },
  // Unter Windows ist npx eine .cmd-Datei und lässt sich nur über die Shell starten.
  shell: process.platform === 'win32',
})

kind.on('error', fehler => {
  console.error(`MCP-Server „${name}“ konnte nicht starten: ${fehler.message}`)
  console.error('Ist Node.js mit npx installiert? Prüfen mit: node tools/check.mjs')
  process.exit(1)
})

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => kind.kill(signal))
}
kind.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)))
