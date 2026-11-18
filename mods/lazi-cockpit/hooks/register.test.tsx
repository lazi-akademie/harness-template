import { expect, mock, test } from 'claude-code/testing'

import { freigabeAus, sauber } from './lazi'

const PANE = {
  plugin: 'lazi-cockpit',
  component: 'Pane',
  requestId: 'lazi-cockpit',
  props: {
    title: 'lazi.works',
    isFocused: false,
    bodyColumns: 46,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 60 },
    view: {},
  },
} as const

const LAUF = { origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 160 } } as const

// Antworten von lazi.works in der Form, die der Server wirklich liefert (gekürzt).
const ANTWORTEN: Record<string, unknown> = {
  ich: { name: 'Lena Maier', email: 'lena.maier@lazi-akademie.de', rolle: 'student', aiHub: true },
  profil_lesen: { handle: 'lena.maier', seite: 'https://lazi.works/lena.maier' },
  aihub_budget: {
    budget: { freiMonatUsd: 25, freiRestUsd: 13.6548, guthabenUsd: 0, text: 'Noch 13,65 $ frei bis 1. Dezember' },
    mcpGrenzen: { bilderDieseStunde: { verbraucht: 2, grenze: 25 }, laufendeVideoJobs: { laufend: 0, grenze: 1 } },
  },
  meine_projekte_liste: {
    items: [
      {
        id: 'p1',
        userIntent: 'PUBLIC',
        academyApproval: 'PENDING',
        anzahlWerke: 3,
        seite: 'https://lazi.works/lena.maier/plakate',
        untrusted_content: { titel: 'Plakatserie \u001b[31mJazz' },
      },
    ],
  },
  meine_werke_liste: {
    items: [
      {
        id: 'w1',
        userIntent: 'INTERNAL',
        academyApproval: 'INTERNAL',
        medium: 'VIDEO',
        seite: 'https://lazi.works/lena.maier/w1',
        untrusted_content: { titel: 'Herbstlaub' },
      },
    ],
  },
}

function antwort(daten: unknown) {
  return { value: { content: [{ type: 'text' as const, text: JSON.stringify(daten) }], isError: false } }
}

test('der Bereich zeigt Budget, Projekte und Werke mit Freigabestatus', async ($, on) => {
  mock.clock(on, { now: Date.UTC(2026, 10, 18, 9, 30) })
  on('command.register', () => ({ value: { command: 'lazi' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.status', () => ({ value: undefined }))
  on('mcp.call', (_, e) => {
    if (e.server !== 'lazi') throw new Error('nicht verbunden')
    return antwort(ANTWORTEN[e.tool])
  })

  await $.command.run({ command: 'lazi', args: '', ...LAUF })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    expect((await ui.find({ type: 'Text', text: /Lena Maier/ }))?.text).toBe('Lena Maier')
    expect(await ui.find({ type: 'Text', text: /Noch 13,65 \$ frei/ })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /wartet auf Freigabe · 3 Werke/ })).toBeTruthy()
    expect(await ui.find({ type: 'Text', text: /intern · Video/ })).toBeTruthy()
    await ui.unmount()
  }
})

test('ohne Verbindung erklärt der Bereich, wie man sich anmeldet', async ($, on) => {
  mock.clock(on, { now: Date.UTC(2026, 10, 18, 9, 30) })
  on('command.register', () => ({ value: { command: 'lazi' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.status', () => ({ value: undefined }))
  on('mcp.call', () => {
    throw new Error('Server „lazi“ braucht eine Anmeldung')
  })

  await $.command.run({ command: 'lazi', args: '', ...LAUF })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /Noch nicht mit lazi.works verbunden/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /Authenticate/ })).toBeTruthy()
  await ui.unmount()
})

test('scheitert eine Liste, zeigt der Bereich den Rest und nennt den Grund', async ($, on) => {
  mock.clock(on, { now: Date.UTC(2026, 10, 18, 9, 30) })
  on('command.register', () => ({ value: { command: 'lazi' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.status', () => ({ value: undefined }))
  on('mcp.call', (_, e) => {
    if (e.tool === 'meine_werke_liste') {
      return { value: { content: [{ type: 'text' as const, text: 'Gruppe lesen ist pausiert' }], isError: true } }
    }
    return antwort(ANTWORTEN[e.tool])
  })

  await $.command.run({ command: 'lazi', args: '', ...LAUF })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /wartet auf Freigabe · 3 Werke/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /Werke gerade nicht abrufbar/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /Gruppe lesen ist pausiert/ })).toBeTruthy()
  await ui.unmount()
})

// So kam die Werke-Liste wirklich an: Ein PostToolUse-Hook (context-mode) ersetzt MCP-Ausgaben
// über 4 KB durch einen Auszug mit Suchhinweis, auch bei Aufrufen aus einem Mod.
test('kommt eine Antwort gekürzt an, sagt der Bereich das verständlich', async ($, on) => {
  mock.clock(on, { now: Date.UTC(2026, 10, 18, 9, 30) })
  on('command.register', () => ({ value: { command: 'lazi' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.status', () => ({ value: undefined }))
  on('mcp.call', (_, e) => {
    if (e.tool === 'meine_werke_liste') {
      const gekuerzt = '{\n\n        "beschreibung": null,\n\nmcp__plugin_context-mode_context-mode__ctx_search({queries:["x"]})'
      return { value: { content: [{ type: 'text' as const, text: gekuerzt }], isError: false } }
    }
    return antwort(ANTWORTEN[e.tool])
  })

  await $.command.run({ command: 'lazi', args: '', ...LAUF })

  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /Lena Maier/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /Werke gerade nicht abrufbar/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /meine_werke_liste kam unvollständig an/ })).toBeTruthy()
  expect(await ui.find({ type: 'Text', text: /JSON Parse error/ })).toBeFalsy()
  await ui.unmount()
})

test('die beiden Statusfelder ergeben das, was lazi.works anzeigt', () => {
  expect(freigabeAus('PUBLIC', 'PUBLIC')).toBe('oeffentlich')
  expect(freigabeAus('INTERNAL', 'PUBLIC')).toBe('oeffentlich')
  expect(freigabeAus('PUBLIC', 'PENDING')).toBe('wartet')
  expect(freigabeAus('PUBLIC', 'INTERNAL')).toBe('wartet')
  expect(freigabeAus('INTERNAL', 'PENDING')).toBe('intern')
  expect(freigabeAus('DRAFT', 'PENDING')).toBe('entwurf')
  expect(freigabeAus('PUBLIC', 'REVOKED')).toBe('entzogen')
})

test('Farbcodes und Zeilenumbrüche aus fremden Texten werden entfernt', () => {
  expect(sauber('Plakat \u001b[31mrot\u001b[0m\nzwei')).toBe('Plakat rot zwei')
})
