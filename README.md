# Energie und Wetter

Wie viel deutscher Strom kommt aus Wind und Sonne, und was passiert, wenn beides fehlt? Beim Scrollen fliegst du aus den Wolken zu einem Windrad, weiter über ein Solarfeld und bis in die Dämmerung. Die echten Daten steuern, was du siehst.

![Die Kamera fliegt aus den Wolken zum Windrad, dann über ein Solarfeld und in die Dämmerung mit dem Strommix](docs/vorschau.webp)

Auf der Startseite wählst du vor dem drehenden Globus: links Wetter, rechts Energie. Zur Energie stürzt die Kamera vom Globus durch die Wolken und hält über der Wolkendecke, zurück geht es genauso.

Beim Wetter siehst du zuerst den Globus mit dem Wetter der ganzen Welt. Von dort fliegst du durch die Wolken hinunter in eine Stadt und stehst vor den Wahrzeichen von 418 Städten in 204 Ländern und Gebieten, vom Weißen Haus über das Tadsch Mahal bis zur Shibuya-Kreuzung in Tokio. Jede Stadt hat ihr eigenes Bild. Die Vorhersage bestimmt, was passiert: Es regnet, blitzt, schneit oder friert.

![Weißes Haus in Washington, Shibuya-Kreuzung im Regen, Tadsch Mahal am Abend, Québec im Schnee, Bungalows in der Südsee, die Chinesische Mauer, Moskau bei Nacht und der Globus mit Gradzahlen](docs/wetter.webp)

Es gibt keinen eigenen Server. Ein Skript holt die Daten viermal am Tag bei GitHub und legt sie als Dateien zur Seite. Beide Landschaften entstehen live auf der Grafikkarte mit [three.js](https://threejs.org), ohne Fotos, Videos oder fertige 3D-Modelle. Die Diagramme sind selbst geschrieben, ohne Diagrammbibliothek.

## Das kann es

**Energie-Dashboard**

- Beim Scrollen wächst die Kurve, und das Windrad dreht sich passend zum Windtempo
- Je mehr Strahlung, desto höher steht die Sonne, und ihr Licht spiegelt sich in den Solarmodulen
- Beim Strommix laufen die Tage beim Scrollen durch, und die Landschaft zeigt ihr echtes Wetter: Wolken, Regen, Schnee, Wind, Tag oder Nacht
- Strommix, Verbrauch, Wind und Sonnenstrahlung für 7 Tage, 30 Tage oder 12 Monate, zurück bis Januar 2025
- Den Mix für jede Stunde anzeigen, indem du über den Verlauf fährst
- Zeigen, wie eng Windtempo und Windstrom sowie Strahlung und Solarstrom zusammenhängen
- Drei Erkenntnisse aus den letzten 12 Monaten, die sich mit den Daten aktualisieren
- Fehlende Werte als Lücke zeigen, statt sie zu schätzen
- Alle Tageswerte als Tabelle

**Wetterseite**

- Vorhersage für 7 Tage für 418 Städte, davon 27 in Deutschland, jeweils in Ortszeit
- Jede Stadt mit eigenem Wahrzeichen, zum Beispiel das Hadrianstor in Antalya, Machu Picchu bei Cusco oder der Uluru bei Alice Springs
- In jeder Stadt ist etwas los: Menschen gehen spazieren, warten an der Ampel oder fotografieren, dazu Verkehr, Tiere und Boote. In Delhi fahren Tuk-Tuks, in Venedig Gondeln, und bei Nairobi grasen Giraffen
- Das Wetter ändert das Leben: Bei Regen gehen Schirme auf, bei Kälte kommen Mäntel und Mützen, nachts leuchten Laternen und Scheinwerfer
- Passende Landschaft dazu: See, Meer, Wiese, Wüste oder Stadtplatz, mit Bäumen von der Birke bis zum Baobab
- Amtliche Warnungen des Deutschen Wetterdienstes im Wortlaut, nur für die deutschen Orte
- Acht Wetterlagen und vier Tageszeiten, auch frei wählbar über das Menü
- Bei einer Glättewarnung geht die Kamera in ein Fischauge knapp über gefrorenen Pfützen
- Bei Schnee stehen Berge um den zugeschneiten See
- Kurven für Temperatur, Niederschlagswahrscheinlichkeit und UV-Index. Die Uhrzeit läuft am Strich mit, und jede Stunde zeigt ihr Wetter im Bild
- Tabelle mit Uhrzeit, Wettersymbol und Temperatur für jede Stunde
- Globus mit Wolken, Wind, Niederschlag und Temperatur. Die Gradzahlen stehen direkt auf der Karte
- Stadt, Land oder Wahrzeichen suchen und vom Globus aus hinfliegen

## Bedienung

| Eingabe | Wirkung |
|---|---|
| Scrollen | Durch die Landschaft fliegen |
| Maus oder Finger auf dem Verlauf | Diese Stunde in allen Diagrammen zeigen |
| Maus oder Finger auf einem Punkt | Die passende Stunde zeigen |
| Pfeil links und rechts im Verlauf | Eine Stunde zurück oder vor, bei 12 Monaten einen Tag |
| Bild ab und Bild auf im Verlauf | 24 Schritte zurück oder vor |
| Escape im Verlauf | Zurück zum Durchschnitt |

Auf der Wetterseite:

| Eingabe | Wirkung |
|---|---|
| Menü oben links | Wetterlage und Tageszeit wählen, zurück zur Startseite oder zur Energie |
| Knopf oben rechts | Zwischen Globus und Stadt wechseln |
| Ziehen oder Pfeiltasten im Bild | Umsehen, auf dem Globus drehen |
| Mausrad oder zwei Finger | Herauszoomen zum Globus, nah an einer Stadt wieder hinein |
| Klick auf einen Städtenamen | In diese Stadt fliegen |
| Suchfeld auf dem Globus | Stadt finden, Enter fliegt hin |
| Maus über einem Land | Das Land leuchtet, links steht sein Wetter. Sehr große Länder sind in West, Zentral und Ost geteilt |
| Klick auf den Globus | Dasselbe am Handy, auf dem Meer das Wetter an dieser Stelle |
| Maus oder Pfeiltasten im Diagramm | Andere Stunde zeigen, ein Klick hält sie fest |
| Klick in der Tabelle | Diese Stunde zeigen |

## Lokal starten

Du brauchst Node.js 22.6 oder neuer.

```sh
npm install
npm run dev
```

| Befehl | Zweck |
|---|---|
| `npm run daten` | Neue Daten für das Dashboard holen |
| `npm run wetter` | Vorhersage, Warnungen und Weltkarten holen |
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
- Die Wahrzeichen sind vereinfacht und aus einfachen Formen gebaut. Größe und Abstände stimmen nicht, und viele Städte liegen hier an einem Wasser, das es dort nicht gibt. Manche Ziele stehen für die ganze Gegend: Bei Arusha siehst du den Kilimandscharo, bei Papeete den Berg von Bora Bora. Die Werbung am Times Square und in Shibuya ist erfunden. Auch die Menschen, Fahrzeuge und Tiere sind erfunden und zeigen keinen echten Verkehr. Kleidung und Straßenbild sind grobe Vereinfachungen: In jedem Land tragen viele Leute ganz normale Alltagskleidung. Berge erscheinen bei Schnee auch in Hamburg, und der Mond steht nicht an seiner echten Stelle.
- Warnungen werden nur viermal am Tag geholt. Für wichtige Entscheidungen zählt [dwd.de](https://www.dwd.de/).
- Ein paar kleine Inselgebiete haben keine Stadt zum Hinfliegen.
- Die Gradzahlen auf der Karte kommen aus einem anderen Wettermodell als die Vorhersage einer Stadt. Sie können etwas abweichen.
- Der Globus zeigt einen berechneten Zeitpunkt, keine Satellitenbilder. Feine Wolkenränder sind Zufall, nur die Verteilung ist echt.
- Die Quellen korrigieren Werte nachträglich. Neu geholt werden nur die letzten drei Monate.

## Datenquellen

| Daten | Quelle | Lizenz |
|---|---|---|
| Stromerzeugung und Verbrauch | [Bundesnetzagentur \| SMARD.de](https://www.smard.de/home/datennutzung) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Wind, Sonnenstrahlung, Himmel und Vorhersage | [Weather data by Open-Meteo.com](https://open-meteo.com/en/licence) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Wetterwarnungen | Quelle: [Deutscher Wetterdienst](https://www.dwd.de/), abgerufen über [Bright Sky](https://brightsky.dev/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Weltkarten | NOAA Global Forecast System (GFS) was accessed on 2026-12-26 from https://registry.opendata.aws/noaa-gfs-bdp-pds | Frei nutzbar |
| Ländergrenzen | [Natural Earth](https://www.naturalearthdata.com/) | Gemeinfrei |

Die Weltkarten sind gerundet und in Bilder umgerechnet, also keine unveränderten NOAA-Daten. Die Daten in `public/daten` sind bearbeitet: Werte gerundet, unmögliche Werte entfernt, Wetter über mehrere Orte gemittelt und Tageswerte berechnet. Der kostenlose Zugang von Open-Meteo gilt nur für [nicht kommerzielle Nutzung](https://open-meteo.com/en/terms).

## Lizenz

Der Code steht unter MIT. Für die Daten in `public` gelten die Lizenzen der Quellen oben.
