---
name: init-project
description: Führt Schritt für Schritt durch die Einrichtung dieses Projektordners – Systemcheck, Anmeldung bei lazi.works, persönliche Angaben und Projektziel in die AGENTS.md eintragen (Platzhalter in doppelten geschweiften Klammern ersetzen), eigenes Cloudinary verbinden, Abschlusscheck. Lesen bei /init-project, $init-project, „richte das Projekt ein“, „einrichten“, „loslegen“, „erste Schritte“, „Setup“, oder wenn in AGENTS.md noch Platzhalter stehen.
---

# Projekt einrichten

Ziel: Am Ende kennt der Agent die Person und ihr Projekt, beide Dienste sind verbunden, und die Person hat
nebenbei verstanden, wie dieser Ordner funktioniert. Dauer etwa 10 bis 15 Minuten.

**Spielregeln für diesen Ablauf**

- Immer nur **eine** Frage oder **einen** Schritt pro Nachricht, dann warten.
- Jeden Schritt mit einer kleinen Überschrift einleiten, die zeigt, wo wir stehen: `## Schritt 2 von 6 · lazi.works verbinden`.
- Nichts raten. Was die Person nicht beantworten will, wird in der AGENTS.md zu „noch offen“.
- Wo es Auswahl gibt, Antwortmöglichkeiten anbieten (nummeriert oder über das Auswahl-Werkzeug des Agenten).

## Schritt 1 von 6 · Begrüßung und Systemcheck

1. Kurz erklären, was gleich passiert: „Ich lerne dich und dein Projekt kennen, wir verbinden lazi.works und dein
   Cloudinary, und am Ende weiß ich, wie ich dir am besten helfe.“
2. `node tools/check.mjs` ausführen und das Ergebnis in eigenen Worten zusammenfassen: was schon da ist, was
   fehlt. Fehlt Node.js (der Befehl wird nicht gefunden), zur Installation von https://nodejs.org (Version LTS)
   anleiten und danach den Agenten neu starten lassen.

> 💡 **AGENTS.md** – eine Textdatei, die jeder KI-Agent beim Start in diesem Ordner liest. Was dort steht, muss
> man ihm nicht jedes Mal neu erklären.

## Schritt 2 von 6 · lazi.works verbinden

1. Mit `ich` testen, ob der Server `lazi` schon antwortet.
2. Wenn nicht, je nach Agent anleiten:

   | Agent | So geht's |
   |---|---|
   | Claude Code | `/mcp` eingeben → `lazi` auswählen → *Authenticate* |
   | Codex | in einem Terminal `codex mcp login lazi` |
   | opencode | in einem Terminal `opencode mcp auth lazi` |
   | Antigravity | `/mcp` eingeben, beim Server `lazi-harness_lazi` anmelden (oder über `/plugin`, wenn agy das vorschlägt) |

   Im Browser mit dem **Google-Konto der Akademie** anmelden und auf der Zustimmungsseite **Zulassen** klicken.
3. Danach `ich` und `profil_lesen` aufrufen. Daraus vorschlagen (nicht schon eintragen):
   - `NAME` ← Vor- und Nachname, `VORNAME` ← Vorname
   - `EMAIL` ← `email`, `PROFIL_URL` ← `seite`
   - `FACHBEREICH` ← `fachbereich.name`, `SEMESTER` ← `semester.currentName`
4. Als kleine Tabelle zeigen und fragen: „Stimmt das so?“

## Schritt 3 von 6 · Dich und dein Projekt kennenlernen

Eine Frage pro Nachricht, in dieser Reihenfolge. In Klammern steht der Platzhalter.

1. **Vorwissen** (`VORWISSEN`): „Wie vertraut bist du mit Terminal und KI-Agenten?“ Auswahl: *Das ist alles neu
   für mich* · *Ich habe schon ein bisschen ausprobiert* · *Ich fühle mich sicher*. Als ganzen Satz eintragen,
   z. B. „Ich arbeite zum ersten Mal mit einem Terminal und einem KI-Agenten.“
2. **Projekttitel** (`PROJEKT_TITEL`): ein Arbeitstitel reicht.
3. **Ziel** (`PROJEKT_ZIEL`): „Was soll am Ende entstanden sein?“ In ein, zwei Sätzen festhalten.
4. **Kurs und Betreuung** (`KURS`): Kurs- oder Modulname und wer betreut.
5. **Abgabe** (`ABGABE`): Datum und was abgegeben wird.
6. **Look und Stil** (`STIL`): Stimmung, Farben, Vorbilder, Tonfall der Texte. Bei Unsicherheit drei
   gegensätzliche Richtungen anbieten (z. B. *ruhig und minimal* · *laut und plakativ* · *verspielt und
   handgemacht*).

## Schritt 4 von 6 · In die AGENTS.md eintragen

1. Die gesammelten Werte als Tabelle zeigen und ein letztes Mal bestätigen lassen.
2. In `AGENTS.md` jeden Platzhalter der Form `{{SCHLUESSEL}}` durch den Wert ersetzen (gezielte Ersetzungen,
   den Rest der Datei nicht verändern). Unbeantwortetes wird zu „noch offen“.
3. Den Anfang der AGENTS.md mit den neuen Werten zeigen und erklären: „Das lese ich ab jetzt bei jedem Start.
   Wenn sich etwas ändert, sag es mir, oder ändere die Datei selbst.“

## Schritt 5 von 6 · Eigenes Cloudinary verbinden

Fragen, ob die Person ein Cloudinary-Konto hat (es ist dasselbe, das bei lazi.works im AI-Hub hinterlegt ist).

- **Ja:** dem Abschnitt *Einrichten* im Skill `cloudinary` folgen.
- **Nein / später:** erklären, dass alles andere trotzdem funktioniert und der Schritt jederzeit mit
  „verbinde mein Cloudinary“ nachgeholt werden kann.

## Schritt 6 von 6 · Abschluss

1. `node tools/check.mjs --online` ausführen und als Erfolgsmeldung zusammenfassen.
2. In **Claude Code** auf den Bereich rechts hinweisen (Mod *lazi-cockpit*, sonst `/lazi`): Budget, letzte
   Projekte und Werke mit Freigabestatus.
3. Zusammenfassung im Format **Was wir gemacht haben · Was du gelernt hast · Was als Nächstes kommt**.
4. Drei passende erste Aufgaben anbieten, z. B.:
   - „Zeig mir, was schon in meinem Portfolio liegt.“
   - „Lass uns ein erstes Bild für *<Projekttitel>* entwerfen.“
   - „Hilf mir, eine Projektbeschreibung zu schreiben.“
