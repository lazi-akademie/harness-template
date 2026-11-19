// Die globale MCP-Konfiguration von Antigravity und die beiden Einträge dieses Ordners.

import { existsSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { PROJEKT } from './env.mjs'

export const AG_DATEI = join(homedir(), '.gemini', 'config', 'mcp_config.json')

// Node mit vollem Pfad: Eine aus dem Dock oder Finder gestartete App kennt den PATH des Terminals nicht.
export const AG_SOLL = {
  lazi: { serverUrl: 'https://lazi.works/api/mcp' },
  cloudinary: { command: process.execPath, args: [join(PROJEKT, 'tools', 'mcp', 'mit-env.mjs'), 'cloudinary'] },
}

// Wirft bei kaputtem JSON, damit niemand eine Datei überschreibt, die er nicht lesen konnte.
export function leseAgKonfiguration() {
  if (!existsSync(AG_DATEI)) return { mcpServers: {} }
  const inhalt = JSON.parse(readFileSync(AG_DATEI, 'utf8'))
  return { ...inhalt, mcpServers: inhalt.mcpServers ?? {} }
}

// Je Server: 'eingetragen', 'fehlt' oder 'woanders' (zeigt auf einen anderen Ordner oder ist anders gebaut).
export function agZustand(server) {
  return Object.fromEntries(
    Object.entries(AG_SOLL).map(([name, soll]) => {
      const ist = server[name]
      if (!ist) return [name, 'fehlt']
      return [name, JSON.stringify(ist) === JSON.stringify(soll) ? 'eingetragen' : 'woanders']
    }),
  )
}
