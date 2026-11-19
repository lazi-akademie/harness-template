---
name: cloudinary
description: Das eigene Cloudinary-Konto über den MCP-Server „cloudinary“ nutzen – Dateien hochladen (auch lokale), finden und durchsuchen, umbenennen, verschlagworten, in Ordnern ordnen, Speicherverbrauch prüfen und Bilder oder Videos per URL umrechnen (Zuschnitt, Größe, Format, Freisteller). Lesen bei „Cloudinary“, „meine Medien“, „hochladen“, „Referenzbild bereitstellen“, „Bild zuschneiden“, „kleiner machen“, „als WebP“, „Ordner“, „Tags“, „wie voll ist mein Speicher“, „wo liegen meine AI-Hub-Bilder“, oder wenn der Server „cloudinary“ nicht startet.
---

# Das eigene Cloudinary

Cloudinary ist ein Online-Speicher für Bilder und Videos, der Dateien beim Abruf **umrechnen** kann: andere Größe,
anderer Ausschnitt, anderes Format, alles über die Adresse. Die Person hat ein **eigenes** Konto. Dasselbe Konto
ist auch bei lazi.works hinterlegt: Dorthin legt der AI-Hub seine Ergebnisse.

| Ordner | Inhalt |
|---|---|
| `ai-hub/generiert` | Bilder und Videos aus dem AI-Hub |
| `ai-hub/referenzen` | Referenz- und Startbilder für den AI-Hub |
| alles andere | was die Person selbst angelegt hat |

> 💡 **Transformation** – eine Umrechnung, die Cloudinary beim Aufruf einer Adresse macht. Das Original bleibt
> unverändert; es entsteht nur eine abgeleitete Version.

## Einrichten

Der Server startet über `node tools/mcp/mit-env.mjs cloudinary` und liest Cloud-Name, API-Key und API-Secret aus
`.env.local`. Fehlen sie, startet er nicht. Dann:

1. Erklären, was ein API-Schlüssel ist (siehe AGENTS.md) und dass er nie in den Chat gehört.
2. Die Person öffnet https://console.cloudinary.com → **Settings** (Zahnrad) → **API Keys** und kopiert die Zeile
   **„API environment variable“** (`CLOUDINARY_URL=cloudinary://…`). Ist das Secret dort verdeckt, erst auf das
   Auge klicken. Dann soll sie *OK* schreiben.
3. `node tools/key.mjs cloudinary` ausführen. Es zeigt nur, wie viele Zeichen gespeichert wurden.
4. `node tools/check.mjs --online` prüft, ob Cloudinary den Zugang annimmt.
5. Den Server einmal vorab laden, damit der erste Start nicht zu lange dauert: `npm cache add @cloudinary/asset-management@0.5.9`.
6. Den Agenten neu starten (bzw. in Claude Code `/mcp` → `cloudinary` → *Reconnect*), damit der Server die neuen
   Werte liest. In Antigravity muss der Server vorher mit `node tools/antigravity.mjs` eingetragen sein
   (siehe Skill `init-project`, Schritt 2). Danach Antigravity ganz beenden und neu öffnen.

## Die Werkzeuge des Servers

| Aufgabe | Tool |
|---|---|
| Hochladen (lokale Datei, URL) | `upload-asset` – lokale Pfade **mit `file://` und absolutem Pfad**: macOS `file:///Users/lena/…/plakat.png`, Windows `file:///C:/Users/lena/…/plakat.png` |
| Bilder / Videos / sonstige Dateien auflisten | `list-images`, `list-videos`, `list-files` |
| Suchen (Ordner, Tags, Format, Datum) | `search-assets`, z. B. Ausdruck `folder:ai-hub/generiert AND created_at>1w` |
| Ähnliche Bilder finden | `visual-search-assets` |
| Details einer Datei | `get-asset-details` |
| Umbenennen / verschieben | `asset-rename` |
| Tags, Kontext, Metadaten ändern | `asset-update` |
| Alle Tags | `list-tags` |
| Ordner | `search-folders`, `create-folder`, `move-folder`, `delete-folder` |
| Speicher und Kontingent | `get-usage-details` |
| ZIP mehrerer Dateien | `generate-archive` |
| Löschen | `delete-asset` – **nur auf ausdrücklichen Wunsch**, nicht umkehrbar |

Ergebnisse nie als JSON zeigen: Dateien als kleine Tabelle (Name, Art, Maße, Datum, Link), Speicher als
„3,2 von 25 Credits verbraucht“.

## Umrechnen über die Adresse

Jede Datei hat eine Adresse der Form

```
https://res.cloudinary.com/<cloud>/image/upload/<transformation>/<public_id>.<format>
```

Zwischen `upload/` und der `public_id` stehen die Umrechnungen, durch Komma getrennt. Das ist der lehrreichste
Teil von Cloudinary: der Person zeigen, wie sich die Adresse ändert und was das Ergebnis ist.

| Ziel | Transformation |
|---|---|
| 1200 px breit, Format und Qualität automatisch | `w_1200,f_auto,q_auto` |
| Quadrat, das Motiv bleibt in der Mitte | `c_fill,g_auto,w_1080,h_1080` |
| Hochformat 4:5 für Instagram | `c_fill,g_auto,ar_4:5,w_1080` |
| Hintergrund entfernen (Freisteller) | `e_background_removal` (braucht das kostenpflichtige Add-on „AI Background Removal“ im Cloudinary-Konto) |
| Graustufen | `e_grayscale` |
| Standbild aus einem Video (Sekunde 2) | bei `video/upload/`: `so_2,f_jpg` |

Umrechnungen kosten Cloudinary-Credits, das Original bleibt immer unverändert.

## Zusammenspiel mit lazi.works

- **Referenz für den AI-Hub:** lokale Datei mit `upload-asset` in den Ordner `ai-hub/referenzen` laden, die
  `secure_url` als `referenzbilder` oder `startbild` verwenden (Skill `medien-generieren`).
- **AI-Hub-Ergebnis aufbereiten:** in `ai-hub/generiert` finden, umbenennen, taggen, Zuschnitt als Adresse bauen.
- **Ins Portfolio:** Werke liegen nicht im eigenen Cloudinary, sondern im Speicher von lazi.works. Also die
  Datei (oder eine umgerechnete Fassung) herunterladen und über `werk_upload_ticket` hochladen (Skill
  `portfolio-pflegen`, Ablauf 2 und 7).
