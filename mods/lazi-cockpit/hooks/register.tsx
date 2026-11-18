import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, Timer } from 'claude-code'

import type { Eintrag, Freigabe, Stand } from '../types'
import { AENDERNDE_TOOLS, geld, ladeStand, sauber, uhrzeit } from './lazi'

const PANE = 'lazi-cockpit'
const TITEL = 'lazi.works'
const BREITE = 46
const TAKT_MS = 5 * 60_000
const TITEL_ZEICHEN = 26

const LEER: Stand = { phase: 'laedt', projekte: [], werke: [] }
// Ändert sich die Form von Stand, das Etikett hochzählen: Dann wird ein alter,
// über einen Reload geretteter Wert verworfen statt falsch gezeichnet.
const stand = atom({ plugin: 'lazi-cockpit', key: 'stand' } as const, LEER, { shape: 'stand-2' })

const FREIGABE: Record<Freigabe, { zeichen: string; wort: string; farbe: string }> = {
  oeffentlich: { zeichen: '●', wort: 'öffentlich', farbe: 'success' },
  wartet: { zeichen: '◐', wort: 'wartet auf Freigabe', farbe: 'warning' },
  intern: { zeichen: '●', wort: 'intern', farbe: 'suggestion' },
  entwurf: { zeichen: '○', wort: 'Entwurf', farbe: 'inactive' },
  entzogen: { zeichen: '●', wort: 'entzogen', farbe: 'error' },
}

const LINKS = [
  { label: 'Meine Werke', href: 'https://lazi.works/campus/meine-werke' },
  { label: 'Meine Projekte', href: 'https://lazi.works/campus/meine-projekte' },
  { label: 'AI-Hub', href: 'https://lazi.works/campus/ai-hub' },
  { label: 'Profil', href: 'https://lazi.works/campus/profil' },
  { label: 'Feed', href: 'https://lazi.works/feed' },
]

let laufenderAbruf: Promise<void> | undefined
let takt: Timer | undefined

function kuerzen(text: string, laenge: number): string {
  return text.length <= laenge ? text : `${text.slice(0, laenge - 1)}…`
}

async function abrufen($: EngineInterface): Promise<void> {
  const jetzt = await $.clock.now()
  try {
    const neu = await ladeStand($, jetzt)
    await update($, stand, () => neu)
    $.ui.status(neu.budget ? `AI-Hub: ${geld(neu.budget.freiRestUsd)} frei` : undefined)
  } catch (fehler) {
    // Antwortet lazi.works nur teilweise, zeigt der Bereich das, statt still weiterzuladen.
    const meldung = fehler instanceof Error ? fehler.message : String(fehler)
    await update($, stand, (alt): Stand => ({ ...alt, phase: 'fehler', meldung: sauber(meldung), aktualisiertUm: jetzt }))
  }
}

// Mehrere Anlässe kurz hintereinander (Start, Takt, Tool-Aufruf) lösen nur einen Abruf aus.
function aktualisiere($: EngineInterface): Promise<void> {
  laufenderAbruf ??= abrufen($).finally(() => {
    laufenderAbruf = undefined
  })
  return laufenderAbruf
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'lazi',
      description: 'lazi.works-Bereich öffnen: Budget, letzte Projekte und Werke, Links',
    })
    void $.ui.open({ id: PANE, title: TITEL, columns: BREITE })
    void aktualisiere($)
    // Startet die Sitzung neu (etwa nach /clear), läuft trotzdem nur ein Takt.
    takt?.cancel()
    takt = $.clock.every(TAKT_MS, () => void aktualisiere($))

    return next(e)
  })

  on('command.run', { command: 'lazi' }, async $ => {
    await $.ui.open({ id: PANE, title: TITEL, columns: BREITE })
    void aktualisiere($)

    return { text: 'Der lazi.works-Bereich ist rechts geöffnet.' }
  })

  // Ändert der Agent etwas auf lazi.works, zeigt der Bereich es gleich danach.
  on('tool.call', { tool: AENDERNDE_TOOLS }, async ($, e, next) => {
    const ergebnis = await next(e)
    void aktualisiere($)

    return ergebnis
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Link, Progress, Button } = $.ui.resolve(e)
    const s = await read($, stand)

    const neuLaden = (
      <Button key="neu" plain onPress={() => void aktualisiere($)}>
        ↻ aktualisieren
      </Button>
    )

    if (s.phase === 'laedt') {
      return <Progress label="Verbinde mit lazi.works …" />
    }

    if (s.phase === 'fehler') {
      return (
        <Box flexDirection="column" gap={1}>
          <Text bold color="warning">lazi.works hat nicht vollständig geantwortet</Text>
          <Text>Das ist meist nur kurz so. Versuch es gleich noch einmal, oder frag den Agenten: „Was sagt lazi.works?“</Text>
          {s.meldung && <Text dimColor>{s.meldung}</Text>}
          {neuLaden}
        </Box>
      )
    }

    if (s.phase === 'getrennt') {
      return (
        <Box flexDirection="column" gap={1}>
          <Text bold>Noch nicht mit lazi.works verbunden</Text>
          <Text>So verbindest du dich: /mcp eingeben, „lazi“ wählen, „Authenticate“, im Browser mit dem Akademie-Konto anmelden.</Text>
          {s.meldung && <Text dimColor>{s.meldung}</Text>}
          {neuLaden}
        </Box>
      )
    }

    const eintrag = (item: Eintrag, zusatz: string) => {
      const f = FREIGABE[item.freigabe]
      return (
        <Box key={item.id} flexDirection="column">
          <Box flexDirection="row" columnGap={1}>
            <Text color={f.farbe}>{f.zeichen}</Text>
            {item.seite ? <Link href={item.seite} label={kuerzen(item.titel, TITEL_ZEICHEN)} /> : <Text>{kuerzen(item.titel, TITEL_ZEICHEN)}</Text>}
          </Box>
          <Text dimColor>
            {'  '}
            {f.wort} · {zusatz}
          </Text>
        </Box>
      )
    }

    const liste = (eintraege: Eintrag[] | undefined, art: string) => {
      if (!eintraege) return <Text color="warning">{art} gerade nicht abrufbar.</Text>
      if (eintraege.length === 0) return <Text dimColor>Noch keine {art}.</Text>
      return eintraege.map(item => eintrag(item, item.art))
    }

    const budget = s.budget
    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="column">
          <Text bold>{s.name ?? 'lazi.works'}</Text>
          {s.profilUrl && <Link href={s.profilUrl} label="Mein Portfolio ↗" />}
        </Box>

        <Box flexDirection="column">
          <Text bold>AI-Hub-Budget</Text>
          {budget ? (
            <>
              <Progress
                label="Freivolumen diesen Monat"
                value={budget.freiRestUsd}
                max={budget.freiMonatUsd}
                valueText={`${geld(budget.freiRestUsd)} von ${geld(budget.freiMonatUsd)}`}
                color={budget.freiRestUsd < budget.freiMonatUsd * 0.2 ? 'warning' : 'success'}
              />
              <Text dimColor>{budget.text}</Text>
              <Text dimColor>
                Bilder diese Stunde {budget.bilderDieseStunde.verbraucht}/{budget.bilderDieseStunde.grenze} · Videos{' '}
                {budget.laufendeVideoJobs.laufend}/{budget.laufendeVideoJobs.grenze}
              </Text>
            </>
          ) : (
            <Text dimColor>{s.aiHub ? 'Budget gerade nicht abrufbar.' : 'AI-Hub ist für dich noch nicht freigeschaltet.'}</Text>
          )}
        </Box>

        <Box flexDirection="column">
          <Text bold>Letzte Projekte</Text>
          {liste(s.projekte, 'Projekte')}
        </Box>

        <Box flexDirection="column">
          <Text bold>Letzte Werke</Text>
          {liste(s.werke, 'Werke')}
        </Box>

        {s.meldung && <Text dimColor>{s.meldung}</Text>}

        <Box flexDirection="column">
          <Text bold>Links</Text>
          <Box flexDirection="row" flexWrap="wrap" columnGap={2}>
            {LINKS.map(link => (
              <Link key={link.href} href={link.href} label={link.label} />
            ))}
          </Box>
        </Box>

        <Box flexDirection="row" columnGap={1}>
          <Text dimColor>Stand {s.aktualisiertUm ? uhrzeit(s.aktualisiertUm) : '–'}</Text>
          {neuLaden}
        </Box>
      </Box>
    )
  })
}
