# GLBES

Das Wetter der ganzen Welt auf einem Globus. Von dort fliegst du durch die Wolken hinunter in eine von 420 Städten in 204 Ländern und Gebieten und stehst vor ihren Wahrzeichen, vom Weißen Haus über das Tadsch Mahal bis zur Shibuya-Kreuzung in Tokio. Jede Stadt hat ihr eigenes Bild, mit Menschen, Verkehr und Tieren. Die Vorhersage bestimmt, was passiert: Es regnet, blitzt, schneit oder friert.

**[Live ansehen](https://www.glbes.com/)**

![Verkehr und Menschen vor dem Weißen Haus, Shibuya-Kreuzung mit Schirmen im Regen, Tadsch Mahal am Abend, Québec im Schnee, Strand in der Südsee, die Chinesische Mauer am Meer, Moskau bei Nacht und der Globus mit Gradzahlen](docs/wetter.webp)

Es gibt keinen eigenen Server. Ein Skript holt die Daten alle drei Stunden bei GitHub und legt sie als Dateien bei GitHub Pages ab. Für die gezeigte Stadt fragt der Browser zusätzlich live nach. Die Seite selbst liegt bei Vercel und reicht diese Dateien durch. Städte und Globus entstehen live auf der Grafikkarte mit [three.js](https://threejs.org), ohne Fotos, Videos oder fertige 3D-Modelle.

## Das kann es

- Vorhersage für 7 Tage für 420 Städte, davon 27 in Deutschland, jeweils in Ortszeit
- Jede Stadt mit eigenem Wahrzeichen, zum Beispiel das Hadrianstor in Antalya, Machu Picchu bei Cusco oder der Uluru bei Alice Springs
- In jeder Stadt ist etwas los: Menschen gehen spazieren, warten an der Ampel oder fotografieren, dazu Verkehr, Tiere und Boote. In Delhi fahren Tuk-Tuks, in Venedig Gondeln, und bei Nairobi grasen Giraffen
- Das Wetter ändert das Leben: Bei Regen gehen Schirme auf, bei Kälte kommen Mäntel und Mützen, nachts leuchten Laternen und Scheinwerfer
- „Für draußen“: Eine Zeile sagt, was man in der Stadt anziehen sollte und ab wann man einen Schirm braucht
- Passende Landschaft dazu: See, Meer, Wiese, Wüste oder Stadtplatz, mit Bäumen von der Birke bis zum Baobab
- Amtliche Warnungen des Deutschen Wetterdienstes im Wortlaut, nur für die deutschen Orte
- Acht Wetterlagen und vier Tageszeiten, in jeder Stadt auch frei wählbar über das Menü
- Bei einer Glättewarnung geht die Kamera in ein Fischauge knapp über gefrorenen Pfützen
- Bei Schnee stehen Berge um den zugeschneiten See
- Kurven für Temperatur, Niederschlagswahrscheinlichkeit und UV-Index. Die Uhrzeit läuft am Strich mit, und jede Stunde zeigt ihr Wetter im Bild
- Tabelle mit Uhrzeit, Wettersymbol und Temperatur für jede Stunde
- Globus mit Wolken, Wind, Niederschlag und Temperatur. Die Gradzahlen stehen direkt auf der Karte
- „Gerade auf der Welt“: Zeilen wie „In Sapporo schneit es“ zeigen, wo gerade etwas passiert. Ein Klick fliegt hin
- Stadt, Land oder Wahrzeichen suchen und vom Globus aus hinfliegen
- Direkter Link in jede Stadt, zum Beispiel [glbes.com/#los-angeles](https://www.glbes.com/#los-angeles). Er steht in der Adresszeile, sobald man in einer Stadt ist
- Zwölf Sprachen, von Deutsch über Arabisch bis Koreanisch: Die Sprache richtet sich nach dem Browser und lässt sich im Menü umstellen
- °C und km/h oder °F und mph, in den USA automatisch, sonst über das Menü

## Bedienung

| Eingabe | Wirkung |
|---|---|
| Menü oben links | In einer Stadt Wetterlage und Tageszeit wählen, überall Sprache und Einheiten umstellen und Quellen ansehen |
| Globus unter dem Menü, in der Stadt | Zurück zum Globus |
| Ziehen oder Pfeiltasten im Bild | Umsehen, auf dem Globus drehen. Mit Schwung losgelassen, dreht er sich weiter |
| Auf dem Touchpad mit zwei Fingern wischen | Globus drehen |
| Mausrad oder zwei Finger auseinander- und zusammenziehen | Herauszoomen zum Globus, nah an einer Stadt wieder hinein |
| Klick auf einen Städtenamen | In diese Stadt fliegen |
| Suchfeld oben rechts, am Handy und in der Stadt hinter der Lupe | Stadt finden, Enter fliegt hin. Von Stadt zu Stadt geht es direkt |
| Stecknadel | Wetter am eigenen Standort, nach Erlaubnis im Browser |
| „Diagramme“ unten links | Diagramme ein- und ausblenden, um mehr von der Stadt zu sehen. Am Handy sind sie anfangs zu |
| „Ebenen“ auf dem Globus am Handy | Wolken, Wind, Niederschlag und Temperatur ein- und ausschalten, mit Legende |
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
| `npm run wetter` | Vorhersage, Warnungen und Weltkarten holen |
| `npm test` | Tests ausführen, auch für die gespeicherten Daten |
| `npm run lint` | Code auf typische Fehler prüfen |
| `npm run typecheck` | Typen prüfen |
| `npm run build` | Fertige Seite in `dist` bauen |

Wie das Programm funktioniert, steht in [`docs/ERKLAERUNG.md`](docs/ERKLAERUNG.md).

## Grenzen

- Die Seite braucht WebGL 2. Fehlt es, bleiben Vorhersage, Warnungen und Diagramme für Berlin und jede andere Stadt über die Suche. Auf langsamen Geräten wird das Bild automatisch unschärfer.
- Wer im System weniger Bewegung eingestellt hat, sieht feste Bilder statt des Flugs.
- Die Vorhersage der gezeigten Stadt holt der Browser direkt bei Open-Meteo, wenn die gespeicherte älter als 30 Minuten ist. Open-Meteo sieht dabei die IP-Adresse und die Stadt, das steht auch in der [Datenschutzerklärung](https://www.glbes.com/datenschutz/). Klappt das nicht, gilt die gespeicherte.
- Der eigene Standort wird nur auf Klick abgefragt, auf bis zu 4 Kilometer gerundet an Open-Meteo geschickt und nicht gespeichert. Amtliche Warnungen gibt es dort nicht, nur bei den Städten.
- Gespeicherte Vorhersagen und die Weltkarte sollen alle drei Stunden neu kommen. GitHub verspätet solche Läufe oft oder lässt sie aus. Deshalb gibt es jede Stunde einen Termin, der bei Bedarf einspringt. Eine Garantie ist das nicht.
- Die Wahrzeichen sind vereinfacht und aus einfachen Formen gebaut. Größe und Abstände stimmen nicht, und viele Städte liegen hier an einem Wasser, das es dort nicht gibt. Manche Ziele stehen für die ganze Gegend: Bei Arusha siehst du den Kilimandscharo, bei Papeete den Berg von Bora Bora. Die Werbung am Times Square und in Shibuya ist erfunden. Auch die Menschen, Fahrzeuge und Tiere sind erfunden und zeigen keinen echten Verkehr. Kleidung und Straßenbild sind grobe Vereinfachungen: In jedem Land tragen viele Leute ganz normale Alltagskleidung. Berge erscheinen bei Schnee auch in Hamburg, und der Mond steht nicht an seiner echten Stelle.
- Warnungen kommen nur mit diesen Läufen, eine neue kann also stundenlang fehlen. Für wichtige Entscheidungen zählt [dwd.de](https://www.dwd.de/).
- Ein paar kleine Inselgebiete haben keine Stadt zum Hinfliegen.
- Die Gradzahlen auf der Karte kommen aus einem anderen Wettermodell als die Vorhersage einer Stadt. Sie können etwas abweichen.
- Der Globus zeigt berechnetes Wetter, keine Satellitenbilder. Es gibt eine Karte je drei Stunden, die gezeigte liegt also bis zu anderthalb Stunden neben der Uhrzeit. Feine Wolkenränder sind Zufall, nur die Verteilung ist echt.

## Datenquellen

| Daten | Quelle | Lizenz |
|---|---|---|
| Vorhersage | [Weather data by Open-Meteo.com](https://open-meteo.com/en/licence) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Wetterwarnungen | Quelle: [Deutscher Wetterdienst](https://www.dwd.de/), abgerufen über [Bright Sky](https://brightsky.dev/) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.de) |
| Weltkarten | NOAA Global Forecast System (GFS) was accessed on 2026-12-26 from https://registry.opendata.aws/noaa-gfs-bdp-pds | Frei nutzbar |
| Ländergrenzen | [Natural Earth](https://www.naturalearthdata.com/), aufbereitet von [World Atlas](https://github.com/topojson/world-atlas) | Gemeinfrei, Aufbereitung unter ISC |

Die Weltkarten sind gerundet und in Bilder umgerechnet, also keine unveränderten NOAA-Daten. Der kostenlose Zugang von Open-Meteo gilt nur für [nicht kommerzielle Nutzung](https://open-meteo.com/en/terms).

## Unterstützen

GLBES ist kostenlos und ohne bezahlte Werbung. Wer mag, kann das Projekt [bei Ko-fi unterstützen](https://ko-fi.com/glbes). Das ist freiwillig, und es gibt keine Gegenleistung.

## Lizenz

Der Code steht unter MIT. Die Lizenztexte der benutzten Pakete und Schriften stehen auf der [Lizenzseite](https://www.glbes.com/lizenzen/), der Bau der Seite setzt sie dort automatisch ein. Für die Daten in `public` gelten die Lizenzen der Quellen oben.
