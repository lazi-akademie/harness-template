# Dein KI-Arbeitsplatz für lazi.works

In diesem Ordner arbeitest du mit einem KI-Agenten an deinem Projekt. Der Agent kennt lazi.works, kann dein
Portfolio pflegen, mit dem AI-Hub Bilder und Videos erzeugen und dein Cloudinary-Konto verwalten. Technikwissen
brauchst du nicht: Der Agent erklärt dir jeden Schritt.

## Start in drei Schritten

1. **Den Ordner holen.** Zwei Wege, such dir einen aus:

   | Weg | So geht's | Gut, wenn … |
   |---|---|---|
   | **Mit GitHub** (empfohlen) | Oben auf **Use this template** → **Create a new repository**. Als *Owner* dein eigenes Konto wählen, einen Namen für dein Projekt vergeben und **Private** anklicken. Danach dein neues Repo auf den Rechner holen: in [GitHub Desktop](https://desktop.github.com) mit **Code → Open with GitHub Desktop** oder im Terminal mit `gh repo clone <dein-konto>/<projektname>`. | du Zwischenstände sichern, auf mehreren Rechnern arbeiten oder deinen Verlauf zeigen willst |
   | **Ohne GitHub** | Oben auf **Code → Download ZIP**, die ZIP-Datei entpacken. | du nur schnell loslegen willst |

   Leg den Ordner an einen festen Platz, z. B. in „Dokumente“ (nicht im Download-Ordner lassen).

   > 💡 **Template** – eine Vorlage auf GitHub. „Use this template“ macht dir eine eigene, unabhängige Kopie mit
   > frischem Verlauf. Was du darin änderst, landet nie in der Vorlage.

   **Wichtig:** Dein Repo muss **Private** sein. Nach `/init-project` stehen in `AGENTS.md` dein Name, deine
   E-Mail-Adresse und dein Projekt.
2. **Den Ordner in deinem Agenten öffnen.** Terminal öffnen, in den Ordner wechseln und einen der Agenten starten:

   | Agent | Befehl | Hinweis |
   |---|---|---|
   | Claude Code | `claude` | Beim ersten Start „Trust this folder“ bestätigen, dann die Server und den Mod zulassen |
   | Codex | `codex` | Beim ersten Start dem Ordner vertrauen |
   | Antigravity | App öffnen und den Ordner als Projekt hinzufügen, oder im Terminal `agy` | Vorher einmal `node tools/antigravity.mjs` im Ordner ausführen, `/init-project` erklärt den Rest |
   | opencode | `opencode` | |

3. **Schreib:** `/init-project` (in Codex: `$init-project`). Der Agent prüft, was auf deinem Rechner schon da ist,
   verbindet lazi.works und dein Cloudinary und lernt dich und dein Projekt kennen.

Voraussetzung ist **Node.js** ab Version 20 (https://nodejs.org, Version „LTS“). Fehlt es, sagt dir der Agent,
wie du es installierst.

## Was hier drin ist

| Datei oder Ordner | Was es ist |
|---|---|
| `AGENTS.md` | Was jeder Agent über dich und dein Projekt weiß. Wird bei `/init-project` ausgefüllt. |
| `CLAUDE.md` | Verweist Claude Code auf `AGENTS.md`, plus zwei Hinweise nur für Claude |
| `.agents/skills/` | Anleitungen für den Agenten: lazi.works, Portfolio pflegen, Bilder und Videos, Cloudinary, Einrichtung |
| `.claude/skills/` | Kopie der Skills für Claude Code (`node tools/sync-skills.mjs`) |
| `.mcp.json`, `.codex/config.toml`, `opencode.json` | Verbindung zu lazi.works und Cloudinary, je eine Datei pro Agent. Antigravity liest seine Server global, `node tools/antigravity.mjs` trägt sie dort ein |
| `mods/lazi-cockpit/` | Erweiterung für Claude Code: Budget, Freigabestatus und Links rechts neben dem Chat |
| `.env.local` | Deine Zugangsdaten (unsichtbar; beim Weitergeben des Ordners selbst herausnehmen) |
| `tools/` | Kleine Helfer: Systemcheck, Schlüssel speichern, Datei hochladen, Antigravity verbinden |
| `arbeiten/` | Deine Dateien: Entwürfe und Heruntergeladenes |

## Gut zu wissen

- **Nichts kostet ohne dein Ja.** Bevor ein Bild oder Video erzeugt wird, siehst du die Kosten.
- **Nichts wird ohne dein Ja öffentlich.** Und „öffentlich“ ist immer ein Antrag an die Dozent*innen.
- **Fast alles lässt sich rückgängig machen**, 30 Tage lang. Frag einfach: „Mach das rückgängig.“
- **Schlüssel nie in den Chat kopieren.** Der Agent zeigt dir, wie es sicher geht.
- **Weitergeben ohne `.env.local`.** Darin stehen deine Zugangsdaten. Git lässt sie dank `.gitignore` weg, ein ZIP
  oder ein Cloud-Ordner nicht: Lösch sie aus der Kopie, bevor du den Ordner abgibst.

## Für Lehrende: den Ordner anpassen

- Dieses Repo ist eine GitHub-Vorlage. Kopien, die Studierende mit „Use this template“ anlegen, bekommen spätere
  Änderungen an der Vorlage **nicht** automatisch. Neues also vor Kursbeginn hier einpflegen.
- Platzhalter in `AGENTS.md` haben die Form `{{NAME}}`. Neue Platzhalter brauchen eine passende Frage im Skill
  `init-project` (Schritt 3), sonst bleiben sie offen. `node tools/check.mjs` listet alle offenen auf.
- Skills nur in `.agents/skills/` ändern und danach `node tools/sync-skills.mjs` ausführen.
- Der lazi.works-Server braucht keinen Schlüssel (Anmeldung mit dem Akademie-Konto). Weitere lokale MCP-Server mit
  Schlüsseln trägt man in `tools/mcp/mit-env.mjs` ein und verweist aus allen vier Konfigurationen darauf.
