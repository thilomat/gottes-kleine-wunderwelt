# Gottes kleine Wunderwelt

Eine liebevolle interaktive Kinderbibel mit dem Schäfchen Lumi. Die aktuelle Fassung umfasst 19 Geschichten aus dem Alten und Neuen Testament, 124 Szenen und 136 Illustrationen im Gouache-/Aquarell-Kinderbuchstil. Sie orientiert sich an der Lutherbibel und ist evangelisch geprägt.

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
- `src/scene-images/` – sämtliche Bilddateien als komprimierte JPEGs
- `build-inline.mjs` – erstellt die vollständige Offline-HTML-Datei
- `BILDSTIL.md` – verbindlicher Bildstil und Figurenreferenzen
- `AGENTS.md` – Hinweise für die weitere Entwicklung

## Inhalte und Datenschutz

Die Geschichten sind eigenständig formulierte kindgerechte Nacherzählungen. Als textliche Grundlage dient die [Lutherbibel 1912](https://ebible.org/deu1912/); die Bibelstellen und Erläuterungen zu bildhaften Ergänzungen stehen auch im Elternbereich. Das Bibel-Handy enthält keine echten Nachrichten von Gott oder Jesus, sondern ausgewählte frei formulierte Bibelgedanken mit Versangaben. Gebete werden nicht aufgezeichnet; Fortschritte und Favoriten werden im lokalen Browserspeicher gespeichert.

Die Illustrationen wurden für das Projekt erstellt. Die öffentliche Sichtbarkeit des Repositorys ist keine ausdrückliche Lizenzierung der Illustrationen oder des Projekts.
