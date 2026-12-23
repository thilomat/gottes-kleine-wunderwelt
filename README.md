# Gottes kleine Wunderwelt

Eine liebevolle interaktive Kinderbibel mit dem Schäfchen Lumi. Die aktuelle Fassung umfasst 52 Geschichten aus dem Alten und Neuen Testament, 223 Szenen und 235 Illustrationen im Gouache-/Aquarell-Kinderbuchstil sowie 52 niedliche Ausmalbilder. Sie orientiert sich an der Lutherbibel und ist evangelisch geprägt.

## Als Web-App auf dem Handy installieren

[Wunderwelt öffnen](https://thilomat.github.io/gottes-kleine-wunderwelt/)

1. Die Website in Safari auf dem iPhone öffnen.
2. **Teilen** → **Zu Home-Bildschirm hinzufügen** → **Als Web-App öffnen** → **Hinzufügen**.
3. Über das neue App-Symbol einmal mit Internetverbindung starten und warten, bis oben **Offline bereit** angezeigt wird.
4. Zum Test den Flugmodus einschalten und die App über das App-Symbol erneut öffnen.

Die Web-App speichert alle 235 Illustrationen, 52 Ausmalbilder, das DIN-A4-Malbuch, Geschichten, Spiele sowie die Programmdateien im Browser-Cache. Auch der Gebetsgarten und das Entdeckeralbum funktionieren offline. Die Speicheranzeige prüft die Vollständigkeit; bei unterbrochenem Download ist ein erneuter Versuch möglich. Wenn iOS Website-Daten entfernt oder der Cache manuell gelöscht wurde, muss der Download wiederholt werden. Die Vorlesefunktion benötigt eine lokal verfügbare deutsche Systemstimme; Online-Stimmen brauchen Internet.

GitHub Pages dient die statischen Dateien aus dem Root-Verzeichnis des `main`-Branches aus. Bei Änderungen an Geschichten, Bildern oder Design bitte beide Build-Skripte ausführen: `node build-pages.mjs` aktualisiert die Pages-Startseite und den versionierten Offline-Dateikatalog, `node build-inline.mjs` erstellt weiterhin die eigenständige Offline-HTML. Die Pages-Dateien werden eingecheckt, die große Inline-Datei wird lokal gebaut. Updates werden vollständig heruntergeladen, bevor die neue Version aktiviert wird; ein geöffnetes Spiel wird nicht automatisch neu geladen.

## Malwerkstatt
Pro Geschichte gibt es ein einfaches Ausmalmotiv mit dicken schwarzen Linien. In der Malwerkstatt kann man Flächen füllen, mit dem Finger malen, bis zu sechs Änderungen rückgängig machen und die Bilder speichern. Zeichnungen bleiben auf dem jeweiligen Gerät.
- „Vorlage drucken“: Schwarz-Weiß-Vorlage auf A4 im Querformat, mit 10 mm Druckrand.
- „Buntes Bild drucken“: das selbst gemalte Bild auf Papier.
- [Alle 52 Ausmalbilder als A4-PDF](Wunderwelt_Ausmalbuch_A4.pdf): jede Geschichte auf einer eigenen Seite; offline verfügbar, sobald die App vollständig geladen ist.
- „Vorlage speichern“ und „Bild speichern“ speichern PNG-Dateien.

Zum Regenerieren des Malbuchs nach neuen Motiven: `python build-coloring-pdf.py` (Pillow und reportlab). Danach beide Web-Builds ausführen.

## Lokal starten

Node.js (ab Version 18) genügt; keine npm-Pakete, API-Schlüssel oder externen Dienste sind erforderlich.

```sh
node build-inline.mjs
```

Danach `dist/index.html` im Browser öffnen. Die Datei enthält alle Illustrationen, CSS und JavaScript. Für Installation als Progressive Web App und Service-Worker-Unterstützung bitte `dist/` über einen HTTP-Server bereitstellen (z. B. `python3 -m http.server 8080 --directory dist` und `http://localhost:8080` öffnen).

Die eigenständige HTML-Datei wird stets frisch aus den Quelldateien gebaut und deshalb nicht doppelt im Repository gespeichert. Die Vorlesefunktion nutzt die verfügbaren deutschen Systemstimmen des Browsers; es gibt keine vorab generierten Hörbuchaufnahmen. Ein eventuell online arbeitender Gerätedienst hängt von der gewählten Stimme ab.

## Projektstruktur

- `dist/app.js` – Geschichten, Hotspots, Mini-Spiele, Wimmelbild, Bibel-Handy, Gebetsgarten und lokale Einstellungen
- `dist/style.css` – Gestaltung und responsive Oberfläche
- `dist/sw.js`, `dist/manifest.json`, Icons – Offline-/PWA-Unterstützung
- `src/index.template.html` – HTML-Vorlage
- `src/scene-images/` – Geschichtenillustrationen als komprimierte JPEGs
- `src/coloring-images/` – 52 Schwarz-Weiß-Ausmalmotive
- `src/style-references/` – Originalbilder der ersten Fassung als Referenz für die Malwerkstatt
- `Wunderwelt_Ausmalbuch_A4.pdf` – druckfertiges Malbuch im Querformat
- `build-inline.mjs` – erstellt die vollständige Offline-HTML-Datei
- `BILDSTIL.md` – verbindlicher Bildstil und Figurenreferenzen
- `AGENTS.md` – Hinweise für die weitere Entwicklung

## Inhalte und Datenschutz

Die Geschichten sind eigenständig formulierte kindgerechte Nacherzählungen. Als textliche Grundlage dient die [Lutherbibel 1912](https://ebible.org/deu1912/); die Bibelstellen und Erläuterungen zu bildhaften Ergänzungen stehen auch im Elternbereich. Das Bibel-Handy enthält keine echten Nachrichten von Gott oder Jesus, sondern ausgewählte frei formulierte Bibelgedanken mit Versangaben. Gebete werden nicht aufgezeichnet; Fortschritte und Favoriten werden im lokalen Browserspeicher gespeichert.

Die Illustrationen wurden für das Projekt erstellt. Die öffentliche Sichtbarkeit des Repositorys ist keine ausdrückliche Lizenzierung der Illustrationen oder des Projekts.

## Mit Lumi durchs Bibeljahr
52 unterschiedliche Episoden (darunter 33 neue Geschichten mit jeweils drei neuen Szenen) werden auf die ISO-Kalenderwochen verteilt. Für Jahre mit 53 Wochen ist eine freie Entdeckerwoche vorgesehen. Ostern und Pfingsten werden berechnet, die vier Adventssonntage, Weihnachten und Erntedank liegen an den entsprechenden Wochen. Die Auswahl ist thematisch vom evangelischen Kirchenjahr inspiriert, keine offizielle Lesungsordnung. Im Album bleibt die biblische Erzählreihenfolge erhalten. Alle Wochen sind freiwillig zugänglich.

Die Altersstufe wird im Elternbereich ausgewählt (4 bis 10+; optional automatische Erhöhung nach jeweils einem Jahr, ohne Geburtsdatum). Die ursprünglichen Szenen bleiben erhalten und werden schrittweise durch sechs themenspezifische Entdeckungen pro Geschichte ergänzt. Jede Episode verfügt über eine Wochenaufgabe, ein Gebet, einen Bibelgedanken und ein Bilder-Reihenfolge-Spiel. Die Jahresreise merkt sich Erlebnisse lokal pro Jahr und Geschichte. Die 52 Grundgeschichten werden im nächsten Jahr mit wechselnder thematischer Reihenfolge und der neuen Altersstufe erneut angeboten; neue, eigenständige Jahresbände können zukünftig hinzugefügt werden.

Redaktion: `src/year-stories.txt`, `src/year-depth.txt` und `src/year-hotspots.txt` bearbeiten, anschließend `node build-year-content.mjs`, `python build-coloring-pdf.py`, `node build-pages.mjs`, `node build-inline.mjs` und `node tests/offline.mjs` ausführen. Die Vertiefungen sind ausdrücklich freie Nacherzählungen und keine wörtlichen Bibelzitate.
