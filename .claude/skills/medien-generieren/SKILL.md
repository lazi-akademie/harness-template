---
name: medien-generieren
description: Bilder und Videos mit dem AI-Hub von lazi.works über den MCP-Server „lazi“ erzeugen – Budget prüfen, Modell wählen, Prompt gemeinsam entwickeln, Kosten schätzen, mit Vorschau-Token starten, auf das Ergebnis warten, Referenzbilder und Startbilder aus dem eigenen Cloudinary nutzen, Ergebnisse herunterladen und ins Portfolio übernehmen. Lesen bei „generiere“, „erzeuge ein Bild“, „mach ein Video“, „KI-Bild“, „Bild-zu-Video“, „Referenzbild“, „Startbild“, „Prompt“, „Variante“, „wie viel Budget habe ich“, „was kostet das“, „AI-Hub“, „Nano Banana“, „GPT Image“, „Veo“, „Kling“, „FLUX“.
---

# Bilder und Videos mit dem AI-Hub

Der AI-Hub ist die Bild- und Video-Werkstatt von lazi.works. Er rechnet mit einem **Monatsbudget in US-Dollar**
ab und legt jedes Ergebnis im **eigenen Cloudinary-Konto** der Person ab (Ordner `ai-hub/generiert`).

> 💡 **Prompt** – die Beschreibung, aus der das Modell ein Bild macht. Je genauer Motiv, Licht, Perspektive und
> Stil beschrieben sind, desto weniger Versuche (und Geld) braucht es.

## Vor dem ersten Bild

1. `ich` → Ist `aiHub: true`? Wenn nicht: Der AI-Hub muss erst von der Akademie freigeschaltet werden. Erklären
   und hier aufhören.
2. `aihub_budget` → das `budget.text` zeigen (z. B. „Noch 13,65 $ frei bis 1. Dezember · Guthaben 15,00 $“).
   Erklären: **Freivolumen** füllt sich jeden Monat neu auf, **Guthaben** bleibt. Unter `mcpGrenzen` stehen die
   Grenzen für Agenten (Bilder pro Stunde, ein Video gleichzeitig, OpenAI-Bilder pro Tag).

## Ablauf · Ein Bild erzeugen

1. **Idee klären.** Wofür ist das Bild? Format (Hochkant fürs Plakat, 16:9 für eine Präsentation)? Gibt es ein
   Vorbild oder ein eigenes Foto als Referenz? Den Look und Stil aus der AGENTS.md einbeziehen.
2. **Prompt gemeinsam bauen.** Einen Entwurf zeigen, gegliedert in *Motiv · Umgebung · Licht · Perspektive ·
   Stil · Format*. Die Person ändert, bis er passt. Prompts auf Englisch funktionieren bei den meisten Modellen
   besser; dann die deutsche Bedeutung daneben zeigen.
3. **Modell wählen.** `aihub_modelle` (`art: "bild"`, Empfehlungen stehen vorn). Höchstens drei passende als
   kleine Tabelle zeigen: Name, Preis, Stärke. Faustregeln:

   | Modell | Gut für |
   |---|---|
   | FLUX | günstige, schnelle Entwürfe, fotografischer Look |
   | Nano Banana 2 | Bearbeiten mit Referenzbildern, gutes Preis-Leistungs-Verhältnis |
   | Nano Banana Pro | Text im Bild, hohe Auflösung, komplexe Szenen |
   | GPT Image | Typografie, Grafik, freigestellte Motive (`background: "transparent"`) |

   Die `id` aus der Liste ist der Wert für `modell`. Preise und Auswahl ändern sich: immer die Liste fragen, nie
   aus dem Gedächtnis.
4. **Parameter.** OpenRouter-Modelle: `aspect_ratio` (z. B. `"3:4"`, `"16:9"`), `resolution` (`1K`, `2K`, `4K`).
   Modelle mit Abrechnung „akademie“ (ima2): `size` und `quality` (`low`, `medium`, `high`). Unbekannte Werte
   fallen still weg.
5. **Vorschau.** `aihub_bild_generieren` mit `modell`, `prompt`, `parameter` und **`vorschau: true`**. Der
   Person zeigen: Modell, wirksame Einstellungen, **geschätzte Kosten**, **Restbudget danach**. Fragen: „Soll ich
   es so starten?“
6. **Starten** nur nach einem Ja: derselbe Aufruf mit denselben Werten plus `vorschauToken`.
7. **Warten.** `aihub_offene_jobs` abfragen (Bilder brauchen meist unter einer Minute). Während des Wartens
   kurz erklären, was das Modell gerade tut.
8. **Ergebnis zeigen** als Link (und als Bild, wenn der Agent Bilder darstellen kann). Dann fragen: behalten,
   verfeinern oder ins Portfolio übernehmen?

**Verfeinern** heißt: Prompt gezielt ändern („wärmeres Licht“, „Kamera tiefer“) oder das Ergebnis als
Referenzbild nehmen. Immer nur **eine** neue Generierung pro Ja.

## Referenzbilder (Bild-zu-Bild)

Referenzen müssen im **eigenen Cloudinary** liegen (maximal 5, nur bei Modellen mit `nimmtReferenzbilder: true`).

- Schon dort: `aihub_bilder_durchsuchen` (`nurAiHub: true` zeigt nur den AI-Hub-Ordner) → `url` übernehmen.
- Liegt lokal: `aihub_upload_ticket` → Antwort als `.tmp/ticket.json` speichern →
  `node tools/upload.mjs .tmp/ticket.json "<datei>"` → die `secure_url` ist die Referenz (Ordner
  `ai-hub/referenzen`). Alternativ über den Server `cloudinary` (Skill `cloudinary`).
- In `referenzbilder: ["<url>", …]` übergeben und im Prompt sagen, was mit der Referenz passieren soll
  („Nutze die Person aus Bild 1 und setze sie in …“).

## Ablauf · Ein Video erzeugen

Videos kosten mehr und dauern mehrere Minuten. Über Agenten läuft **höchstens ein Video gleichzeitig**.

1. `aihub_modelle` mit `art: "video"`. Jedes Modell nennt unter `videoOptionen` die erlaubten `dauern`,
   `aufloesungen`, `seitenverhaeltnisse`, ob Ton wählbar ist, und unter `vorlagen`, ob es ein Start- oder
   Endbild bzw. Referenzen nimmt. **Nur Werte aus dieser Liste verwenden.**
2. **Bild-zu-Video** ist der verlässlichste Weg: erst ein gutes Standbild erzeugen (oder ein eigenes aus
   Cloudinary nehmen), dann als `startbild` übergeben. Der Prompt beschreibt dann die **Bewegung**: Kamerafahrt,
   was sich bewegt, Tempo. Start- und Endbild schließen Referenzen aus.
3. `aihub_kosten_schaetzen` (`art: "video"`, Modell, Dauer, Auflösung, Seitenverhältnis, Ton) oder gleich
   `aihub_video_generieren` mit `vorschau: true`. Kosten und Restbudget zeigen, auf das Ja warten.
4. Mit `vorschauToken` starten. Mit `aihub_offene_jobs` den Status verfolgen (alle ein bis zwei Minuten
   nachsehen, nicht in schneller Schleife). Fertige Videos stehen in `aihub_verlauf` mit URL.
5. Status `UNSTORED` (fertig, aber nicht abgelegt): `aihub_erneut_ablegen` mit der `generierungId`. Kostet
   nichts zusätzlich.

## Ergebnisse weiterverwenden

- Übersicht: `aihub_verlauf` (neueste zuerst, mit Cloudinary-URL, Modell und Kosten).
- Herunterladen: `aihub_download_links` mit `ids`. `kennzeichnung: "ai-generated"` blendet ein KI-Badge ein,
  `groesse: "lazi-works"` begrenzt auf 2500 px. Mehrere IDs ergeben ein ZIP je Medienart.
- Ins Portfolio: Skill `portfolio-pflegen`, Ablauf 7.
- Im eigenen Cloudinary umbenennen, verschlagworten, umrechnen: Skill `cloudinary`.

## Wenn etwas nicht klappt

| Meldung | Bedeutung | Was tun |
|---|---|---|
| Budget reicht nicht | Freivolumen und Guthaben sind aufgebraucht | Bis zum Monatswechsel warten oder günstigeres Modell |
| Grenze pro Stunde erreicht | Schutz gegen versehentliche Massengenerierung | Später weitermachen |
| Ein Video läuft schon | Nur ein Video-Job gleichzeitig | Auf den laufenden warten |
| Inhalt abgelehnt | Das Modell hat den Prompt nicht angenommen | Prompt umformulieren, ohne den Filter zu umgehen |

Eine Generierung kostet, sobald sie gestartet ist, auch wenn das Ergebnis nicht gefällt. Das ist der Grund für
Vorschau und Ja. Nie selbstständig wiederholen, wenn etwas fehlschlägt: erst die Person fragen.
