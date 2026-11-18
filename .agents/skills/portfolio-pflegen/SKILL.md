---
name: portfolio-pflegen
description: Schritt-für-Schritt-Abläufe, um das eigene lazi.works-Portfolio über den MCP-Server „lazi“ zu pflegen – Überblick holen, ein Werk hochladen und anlegen, Titel und Beschreibung verbessern, ein Projekt anlegen, Werke zuordnen, ein Cover setzen, die öffentliche Freigabe beantragen, den Freigabestatus erklären, das Profil bearbeiten und Änderungen rückgängig machen. Lesen bei „lade das hoch“, „neues Werk“, „neues Projekt“, „ins Portfolio“, „veröffentlichen“, „Freigabe“, „Status meiner Arbeiten“, „Beschreibung schreiben“, „Cover“, „Profil“, „rückgängig“.
---

# Das Portfolio pflegen

Grundwissen zu Begriffen und Status steht im Skill **`lazi-works`**. Hier stehen die Abläufe. Jeder Ablauf endet
mit einer schönen Zusammenfassung für die Person: Was ist jetzt wo zu sehen, mit Link.

## Grundregeln

- **Erst lesen, dann schreiben.** Vor jeder Änderung den aktuellen Stand holen (`werk_lesen`, `projekt_lesen`).
- **Zeigen, was du vorhast**, bevor du schreibst: „Ich würde den Titel von *A* auf *B* ändern. Passt das?“
- Nach jeder Schreibaktion die **`aenderungId`** nennen: „Falls du es dir anders überlegst: Das lässt sich 30 Tage
  lang rückgängig machen.“
- Texte für Titel und Beschreibung **gemeinsam** entwickeln: zwei, drei Vorschläge machen, die Person wählt. Sie
  sind die Stimme der Person, nicht deine. Den Look und Stil aus der AGENTS.md beachten.

## Ablauf 1 · Überblick: „Was liegt schon in meinem Portfolio?“

1. `meine_projekte_liste` und `meine_werke_liste` (je `limit: 10`).
2. Als Tabelle zeigen: Titel (verlinkt mit `seite`), Art (`medium`), Status (Tabelle im Skill `lazi-works`).
3. Auffälligkeiten ansprechen: Werke ohne Projekt (`projektId: null`), Werke ohne Beschreibung, Anträge, die
   schon lange warten.

## Ablauf 2 · Ein neues Werk hochladen

Eine Datei kommt in zwei Schritten auf lazi.works: erst die **Datei** zu Cloudinary (dem Speicher von
lazi.works), dann das **Werk** mit Titel und Text.

> 💡 **Upload-Ticket** – eine einmalige, zeitlich begrenzte Erlaubnis, genau eine Datei hochzuladen. So muss
> niemand ein Passwort herausgeben.

1. Datei klären: Liegt sie lokal (z. B. in `arbeiten/entwuerfe/`)? Bild → `IMAGE`, Video → `VIDEO`, PDF → `PDF`.
   Liegt sie nur online (AI-Hub, eigenes Cloudinary), erst herunterladen (siehe Ablauf 7).
2. `werk_upload_ticket` mit `medium` aufrufen. Die Antwort (mit `uploadUrl` und `felder`) unverändert als
   `.tmp/ticket.json` speichern (Ordner `.tmp/` bei Bedarf anlegen).
3. Hochladen:
   ```
   node tools/upload.mjs .tmp/ticket.json "arbeiten/entwuerfe/<datei>"
   ```
   Das Ergebnis zeigt, ob die Datei angekommen ist. Danach `.tmp/ticket.json` löschen (das Ticket ist verbraucht).
4. Titel (3–100 Zeichen) und Beschreibung (bis 2000) mit der Person entwickeln. Semester und Entstehungsmonat
   erfragen, wenn sie vom aktuellen abweichen.
5. Sichtbarkeit klären: `INTERNAL` (sofort akademie-intern) oder `PUBLIC` (Antrag an die Dozent*innen).
6. `werk_anlegen` mit `publicId` (das Feld `publicId` aus dem Ticket, unverändert), `medium`, `titel`, `beschreibung`, `userIntent`.
7. Gehört es zu einem Projekt: `projekt_werk_zuordnen` (Ablauf 4).
8. Zusammenfassung mit Link (`seite`) und Status.

## Ablauf 3 · Ein Projekt anlegen

1. Mit der Person klären: Titel, Untertitel, Beschreibung (darf ausführlicher sein als bei einem Werk), Projekttyp
   (`NORMAL`, `ABSCHLUSSPROJEKT`, `ZWISCHENPRUEFUNG`, `WORKSHOP`, `EXKURSION`, `EVENT`), welche Werke hinein.
2. Einen sprechenden `slug` vorschlagen (Kleinbuchstaben, Ziffern, Bindestriche, mind. 3 Zeichen), denn er wird
   Teil der Adresse: `https://lazi.works/<handle>/<slug>`.
3. `projekt_anlegen` mit `titel`, `untertitel`, `beschreibung`, `projektTyp`, `slug`, `sichtbarkeit`
   (`INTERNAL` oder `PUBLIC`) und optional `werkIds`. Die Werke übernehmen den Projekt-Status.
4. Ein Cover setzen (Ablauf 5).

## Ablauf 4 · Werke einem Projekt zuordnen

- `projekt_werk_zuordnen` mit `werkId` und `projektId`. Ist das Projekt **schon öffentlich freigegeben**, wird
  das Werk dadurch sofort öffentlich. Dann verlangt das Tool eine Vorschau: erst `vorschau: true`, der Person die
  Folge erklären, nach ihrem Ja mit `vorschauToken` ausführen.
- Herausnehmen: `projekt_werk_entfernen`. Reihenfolge der Projektseite: `projekt_asset_liste` /
  `projekt_asset_sortieren`.

## Ablauf 5 · Cover setzen

`projekt_cover_setzen` mit `projektId` und `werkId` (muss im Projekt liegen). Erst `vorschau: true`, dann mit
Token. Erklären: „Das Cover ist das Gesicht deines Projekts im Feed und auf deinem Profil.“

## Ablauf 6 · Öffentliche Freigabe beantragen

1. Status lesen. Ist es schon `PUBLIC` freigegeben, gibt es nichts zu tun.
2. Erklären: „Öffentlich heißt: Jede*r im Internet kann es sehen. Du stellst einen Antrag, eine Dozentin oder
   ein Dozent entscheidet.“
3. Projekt: `projekt_sichtbarkeit_setzen` mit `userIntent: "PUBLIC"` (gilt für alle Werke darin). Einzelnes
   Werk: `werk_sichtbarkeit_setzen` mit `userIntent: "PUBLIC"`. Verlangt das Tool eine Vorschau (weil eine
   frühere Freigabe wieder auflebt und es sofort öffentlich würde), erst `vorschau: true` und nachfragen.
4. Danach: „Dein Antrag ist gestellt. Im Bereich *Meine Projekte* siehst du, wann er entschieden ist.“

Zurück auf intern: dasselbe Tool mit `userIntent: "INTERNAL"`. Im eigenen Profil ausblenden, ohne den Status zu
ändern: `hideInProfile: true`.

## Ablauf 7 · Ein Ergebnis aus dem AI-Hub oder dem eigenen Cloudinary ins Portfolio holen

Werke liegen im Speicher von lazi.works, AI-Hub-Ergebnisse im **eigenen** Cloudinary der Person. Deshalb wird
die Datei einmal herübergeholt:

1. AI-Hub: `aihub_verlauf` → passende `id` → `aihub_download_links` mit `ids: [id]`, `groesse: "lazi-works"`
   und einer Kennzeichnung (`ai-generated` empfehlen und erklären: „Ein kleines Badge zeigt, dass das Bild mit
   KI entstanden ist. Das ist fair gegenüber allen, die es sehen.“).
   Eigenes Cloudinary: die `secure_url` aus dem Server `cloudinary` (Skill `cloudinary`).
2. Datei nach `arbeiten/downloads/` laden: `node tools/download.mjs "<link>" "arbeiten/downloads/<name>.png"`
   (funktioniert auf jedem Betriebssystem, anders als `curl` unter Windows).
3. Weiter mit Ablauf 2 ab Schritt 2.

## Ablauf 8 · Profil bearbeiten

`profil_lesen` zeigt den Stand. `profil_bearbeiten` ändert nur die genannten Felder: `bio` (höchstens 500
Zeichen), `skills` (ersetzt die ganze Liste), `website`, `instagram`, `linkedin`, `publicEmail`, `jobTitle`,
`companyName`. Name, Handle, Fachbereich und Semester pflegt die Akademie. Das Profilbild läuft wie ein Werk über
`profilbild_ticket`, `node tools/upload.mjs …`, `profilbild_setzen`. Eine Bio gemeinsam schreiben: kurz, in der
Ich-Form, mit dem, was die Person ausmacht.

## Ablauf 9 · Rückgängig machen

`aenderungen_liste` zeigt die eigenen Änderungen der letzten 30 Tage. `aenderung_rueckgaengig` mit der
`aenderungId`. Meldet das Tool einen Konflikt, wurde seither etwas geändert: der Person zeigen, was, und
gemeinsam entscheiden.

## Löschen

`werk_loeschen` und `projekt_loeschen` nur, wenn die Person es ausdrücklich will. Erst mit `vorschau: true`,
die Folgen erklären (ein gelöschtes Cover hinterlässt ein Projekt ohne Cover; `projekt_loeschen` lässt die Werke
bestehen, außer mit `werkeLoeschen: true`), nach dem Ja ausführen. Beides ist 30 Tage lang umkehrbar. Oft reicht
stattdessen `hideInProfile: true`.
