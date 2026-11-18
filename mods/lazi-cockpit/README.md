# lazi-cockpit

Ein Mod für Claude Code. Er zeigt rechts neben dem Chat, was beim Arbeiten mit lazi.works wichtig ist:

- **AI-Hub-Budget:** Freivolumen als Balken, Guthaben, Grenzen für Bilder und Videos
- **Letzte Projekte und Werke** mit ihrem Freigabestatus (öffentlich, wartet auf Freigabe, intern, Entwurf,
  entzogen), jeweils als Link auf lazi.works
- **Links** zu Portfolio, Meine Werke, Meine Projekte, AI-Hub, Profil und Feed

Der Bereich öffnet sich beim Start, sobald das Terminal breit genug ist (ab etwa 144 Spalten), sonst mit `/lazi`.
Er aktualisiert sich alle fünf Minuten, auf Knopfdruck und jedes Mal, nachdem der Agent auf lazi.works etwas
geändert oder erzeugt hat. Die Statuszeile zeigt das freie Budget.

## Wie er funktioniert

| Datei | Aufgabe |
|---|---|
| `hooks/register.tsx` | Verdrahtung: Befehl `/lazi`, Start, Takt, Reaktion auf Tool-Aufrufe, Zeichnen des Bereichs |
| `hooks/lazi.ts` | Daten: fragt den MCP-Server `lazi` (`ich`, `profil_lesen`, `aihub_budget`, `meine_projekte_liste`, `meine_werke_liste`) und übersetzt die Antworten |
| `types/index.d.ts` | Form der Daten, die der Mod sich merkt |
| `hooks/register.test.tsx` | Tests: `claude plugin test mods/lazi-cockpit` |

Der Mod nutzt dieselbe Verbindung wie der Agent. Ist lazi.works noch nicht angemeldet, erklärt der Bereich, wie
das geht (`/mcp` → `lazi` → *Authenticate*).

Eingeschaltet wird er in `.claude/settings.json` über den Marktplatz dieses Projektordners
(`.claude-plugin/marketplace.json`). Prüfen: `claude plugin validate mods/lazi-cockpit`.
