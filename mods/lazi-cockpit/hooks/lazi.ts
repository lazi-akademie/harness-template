import type { EngineInterface, McpToolResult } from 'claude-code'

import type { Budget, Eintrag, Freigabe, Stand } from '../types'

// Der Server heißt im Projekt „lazi“ (.mcp.json). Wer lazi.works stattdessen als
// claude.ai-Connector verbunden hat, bekommt ihn unter diesem zweiten Namen.
export const SERVER = ['lazi', 'claude.ai lazi.works'] as const

// Drei statt fünf: context-mode kürzt MCP-Antworten über 4 KB auch bei Aufrufen aus Mods, und fünf
// Werke mit Beschreibung sind rund 5 KB (https://github.com/mksglu/context-mode/issues/1402).
const ANZAHL = 3

type Roh = Record<string, unknown>

// Texte von Nutzer*innen landen im Terminal: Steuerzeichen (Farbcodes u. Ä.) würden den
// ganzen Bereich unzeichenbar machen, deshalb werden sie hier an der Grenze entfernt.
export function sauber(text: string): string {
  return text
    .replace(/\u001b\[[0-9;?]*[ -/]*[@-~]/g, '')
    .replace(/\u001b\][^\u0007\u001b]*(\u0007|\u001b\\)/g, '')
    .replace(/[\t\n\r]+/g, ' ')
    .replace(/[\u0000-\u001f\u007f-\u009f]/g, '')
    .trim()
}

function zahl(wert: unknown): number {
  return typeof wert === 'number' && Number.isFinite(wert) ? wert : 0
}

function text(wert: unknown): string {
  return typeof wert === 'string' ? sauber(wert) : ''
}

function objekt(wert: unknown): Roh {
  return typeof wert === 'object' && wert !== null ? (wert as Roh) : {}
}

function json(ergebnis: McpToolResult, tool: string): Roh {
  const block = ergebnis.content.find(teil => teil.type === 'text')
  const roh = block && 'text' in block && typeof block.text === 'string' ? block.text : ''
  if (ergebnis.isError) throw new Error(roh || 'lazi.works meldet einen Fehler')
  try {
    return objekt(JSON.parse(roh))
  } catch {
    // lazi.works liefert immer JSON. Kommt etwas anderes an, hat es unterwegs jemand verändert,
    // etwa ein PostToolUse-Hook, der lange MCP-Ausgaben kürzt (context-mode tut das ab 4 KB).
    throw new Error(`${tool} kam unvollständig an (${roh.length} Zeichen). Vermutlich kürzt ein anderes Plugin lange Antworten.`)
  }
}

/** Übersetzt die beiden Statusfelder in das, was die Person auf lazi.works sieht. */
export function freigabeAus(userIntent: unknown, academyApproval: unknown): Freigabe {
  if (academyApproval === 'REVOKED') return 'entzogen'
  if (academyApproval === 'PUBLIC') return 'oeffentlich'
  if (userIntent === 'PUBLIC') return 'wartet'
  if (userIntent === 'DRAFT') return 'entwurf'
  return 'intern'
}

function eintraegeAus(antwort: Roh, art: (item: Roh) => string): Eintrag[] {
  const items = Array.isArray(antwort.items) ? antwort.items : []
  return items.slice(0, ANZAHL).map(wert => {
    const item = objekt(wert)
    const inhalt = objekt(item.untrusted_content)
    return {
      id: text(item.id),
      titel: text(inhalt.titel) || 'ohne Titel',
      art: art(item),
      freigabe: freigabeAus(item.userIntent, item.academyApproval),
      seite: text(item.seite),
    }
  })
}

const MEDIUM: Record<string, string> = { IMAGE: 'Bild', VIDEO: 'Video', PDF: 'PDF' }

function budgetAus(antwort: Roh): Budget {
  const budget = objekt(antwort.budget)
  const grenzen = objekt(antwort.mcpGrenzen)
  const bilder = objekt(grenzen.bilderDieseStunde)
  const videos = objekt(grenzen.laufendeVideoJobs)
  return {
    text: text(budget.text),
    freiRestUsd: zahl(budget.freiRestUsd),
    freiMonatUsd: zahl(budget.freiMonatUsd),
    bilderDieseStunde: { verbraucht: zahl(bilder.verbraucht), grenze: zahl(bilder.grenze) },
    laufendeVideoJobs: { laufend: zahl(videos.laufend), grenze: zahl(videos.grenze) },
  }
}

async function ruf($: EngineInterface, server: string, tool: string, args?: Record<string, unknown>): Promise<Roh> {
  return json(await $.mcp.call(server, tool, args), tool)
}

async function findeServer($: EngineInterface): Promise<{ server: string; ich: Roh } | { fehler: string }> {
  // Der erste Fehler zählt: Er betrifft den Server dieses Projekts und nennt meist den
  // echten Grund (z. B. fehlende Anmeldung). Der zweite Name ist nur ein Ausweichweg.
  let ersterFehler: string | undefined
  for (const server of SERVER) {
    try {
      return { server, ich: await ruf($, server, 'ich') }
    } catch (fehler) {
      ersterFehler ??= fehler instanceof Error ? fehler.message : String(fehler)
    }
  }
  return { fehler: sauber(ersterFehler ?? '') }
}

/** Holt alles, was der Bereich zeigt, in einem Rutsch von lazi.works. */
export async function ladeStand($: EngineInterface, jetzt: number): Promise<Stand> {
  const gefunden = await findeServer($)
  if ('fehler' in gefunden) {
    return { phase: 'getrennt', projekte: [], werke: [], aktualisiertUm: jetzt, meldung: gefunden.fehler }
  }

  const { server, ich } = gefunden
  const aiHub = ich.aiHub === true
  // Jede Liste für sich: Scheitert eine, zeigt der Bereich den Rest und nennt den Grund.
  const gruende: string[] = []
  const liste = (tool: string) =>
    ruf($, server, tool, { limit: ANZAHL }).catch((fehler: unknown) => {
      gruende.push(sauber(fehler instanceof Error ? fehler.message : String(fehler)))
      return undefined
    })
  const [profil, projekte, werke, budget] = await Promise.all([
    ruf($, server, 'profil_lesen').catch(() => ({}) as Roh),
    liste('meine_projekte_liste'),
    liste('meine_werke_liste'),
    aiHub ? ruf($, server, 'aihub_budget').catch(() => undefined) : Promise.resolve(undefined),
  ])

  return {
    phase: 'ok',
    server,
    name: text(ich.name),
    profilUrl: text(profil.seite) || undefined,
    aiHub,
    budget: budget ? budgetAus(budget) : undefined,
    projekte: projekte && eintraegeAus(projekte, item => `${zahl(item.anzahlWerke)} Werke`),
    werke: werke && eintraegeAus(werke, item => MEDIUM[text(item.medium)] ?? text(item.medium)),
    aktualisiertUm: jetzt,
    meldung: gruende.length > 0 ? gruende.join(' · ') : undefined,
  }
}

/** Tool-Aufrufe, nach denen sich im Bereich etwas geändert haben kann. */
export const AENDERNDE_TOOLS =
  /^mcp__(lazi|claude_ai_lazi_works)__.*(anlegen|bearbeiten|loeschen|setzen|zuordnen|entfernen|generieren|rueckgaengig|freigeben|hinzufuegen|sortieren|ablegen|ersetzen|ausblenden)$/

export function geld(usd: number): string {
  return `${usd.toFixed(2).replace('.', ',')} $`
}

export function uhrzeit(ms: number): string {
  const datum = new Date(ms)
  const zwei = (n: number) => String(n).padStart(2, '0')
  return `${zwei(datum.getHours())}:${zwei(datum.getMinutes())}`
}
