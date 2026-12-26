# Energie und Wetter

Wie viel deutscher Strom kommt aus Wind und Sonne, und was passiert, wenn beides fehlt? Beim Scrollen fliegst du aus den Wolken zu einem Windrad, weiter über ein Solarfeld und bis in die Dämmerung. Die echten Daten steuern, was du siehst.

![Die Kamera fliegt aus den Wolken zum Windrad, dann über ein Solarfeld und in die Dämmerung mit dem Strommix](docs/vorschau.webp)

Es gibt keinen eigenen Server. Ein Skript holt die Daten zweimal am Tag bei GitHub und speichert sie als Dateien im Repository. Die Landschaft entsteht live auf der Grafikkarte mit [three.js](https://threejs.org), ohne Fotos, Videos oder fertige 3D-Modelle. Die Diagramme sind selbst geschrieben, ohne Diagrammbibliothek.

## Das kann es

- Beim Scrollen wächst die Kurve, und das Windrad dreht sich passend zum Windtempo
- Je mehr Strahlung, desto höher steht die Sonne, und ihr Licht spiegelt sich in den Solarmodulen
- Beim Strommix zeigt die Landschaft die gewählte Stunde: Tag oder Nacht, Wolken, Wind und Dampf aus dem Kraftwerk
- Strommix, Verbrauch, Wind und Sonnenstrahlung für 7 Tage, 30 Tage oder 12 Monate, zurück bis Januar 2025
- Den Mix für jede Stunde anzeigen, indem du über den Verlauf fährst
- Zeigen, wie eng Windtempo und Windstrom sowie Strahlung und Solarstrom zusammenhängen
- Drei Erkenntnisse aus den letzten 12 Monaten, die sich mit den Daten aktualisieren
- Fehlende Werte als Lücke zeigen, statt sie zu schätzen
- Alle Tageswerte als Tabelle

## Bedienung

| Eingabe | Wirkung |
|---|---|
| Scrollen | Durch die Landschaft fliegen |
| Maus oder Finger auf dem Verlauf | Diese Stunde in allen Diagrammen zeigen |
| Maus oder Finger auf einem Punkt | Die passende Stunde zeigen |
| Pfeil links und rechts im Verlauf | Eine Stunde zurück oder vor, bei 12 Monaten einen Tag |
| Bild ab und Bild auf im Verlauf | 24 Schritte zurück oder vor |
| Escape im Verlauf | Zurück zum Durchschnitt |

## Lokal starten

Du brauchst Node.js 22.6 oder neuer.

```sh
npm install
npm run dev
```

| Befehl | Zweck |
|---|---|
| `npm run daten` | Neue Daten holen |
| `npm test` | Tests ausführen, auch für die gespeicherten Daten |
| `npm run lint` | Code auf typische Fehler prüfen |
| `npm run typecheck` | Typen prüfen |
| `npm run build` | Fertige Seite in `dist` bauen |

Wie das Programm funktioniert, steht in [`docs/ERKLAERUNG.md`](docs/ERKLAERUNG.md).

## Grenzen

- Die Landschaft ist ein Bild zu den Daten, keine Simulation und kein echter Ort.
- Sie braucht WebGL 2. Fehlt es, bleibt ein ruhiger Farbverlauf, und alle Diagramme funktionieren weiter. Auf langsamen Geräten wird das Bild automatisch unschärfer.
- Wer im System weniger Bewegung eingestellt hat, sieht feste Bilder statt des Flugs.
- Die Daten sind nicht live. Angezeigt wird bis zum letzten Tag, für den alle Werte da sind. Das kann ein bis zwei Tage zurückliegen.
- Gezählt wird nur Strom, der ins öffentliche Netz fließt. Was Fabriken oder Haushalte selbst erzeugen und verbrauchen, fehlt.
- Das Wetter ist ein einfacher Mittelwert aus wenigen Orten und stammt aus Wettermodellen, nicht aus Messungen am Windrad.
- Die Quellen korrigieren Werte nachträglich. Neu geholt werden nur die letzten drei Monate.

## Datenquellen

| Daten | Quelle | Lizenz |
|---|---|---|
| Stromerzeugung und Verbrauch | [Bundesnetzagentur \| SMARD.de](https://www.smard.de/home/datennutzung) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Wind und Sonnenstrahlung | [Weather data by Open-Meteo.com](https://open-meteo.com/en/licence) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |

Die Daten in `public/daten` sind bearbeitet: Werte gerundet, unmögliche Werte entfernt, Wetter über mehrere Orte gemittelt und Tageswerte berechnet. Der kostenlose Zugang von Open-Meteo gilt nur für [nicht kommerzielle Nutzung](https://open-meteo.com/en/terms).

## Lizenz

Der Code steht unter MIT. Für die Daten in `public/daten` gilt CC BY 4.0 mit den Quellen oben.
