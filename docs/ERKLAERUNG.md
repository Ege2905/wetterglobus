# So funktioniert das Dashboard

## In 30 Sekunden

Das Dashboard zeigt, woher der deutsche Strom kommt und wie das Wetter ihn verändert. Zweimal am Tag holt ein Skript bei GitHub neue Daten, prüft sie und speichert sie als Dateien. Die Webseite liest nur diese Dateien. Deshalb braucht sie keinen eigenen Server, kostet nichts und läuft weiter, wenn eine Quelle ausfällt.

## Der Weg der Daten

1. **Holen:** `skripte/daten-holen.ts` fragt SMARD nach Strom und Open-Meteo nach Wetter.
2. **Prüfen:** Unmögliche Werte fliegen raus, zum Beispiel negative Erzeugung.
3. **Zusammenlegen:** Strom und Wetter kommen auf dieselben Stunden.
4. **Speichern:** Je Monat entsteht eine Datei mit Stundenwerten, dazu `tage.json` mit allen Tageswerten.
5. **Testen:** Die Tests prüfen auch die neuen Dateien. Schlagen sie fehl, bleibt die Seite beim alten Stand.
6. **Veröffentlichen:** GitHub speichert die Dateien im Repository und baut die Seite neu.

Den Ablauf beschreibt `.github/workflows/pruefen-und-veroeffentlichen.yml`.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `skripte/daten-holen.ts` | Holt und speichert die Daten |
| `src/daten/quellen.ts` | Welche Zeitreihen und Orte, und welche Stromquellen eine Gruppe bilden |
| `src/daten/aufbereiten.ts` | Prüft Werte, legt Strom und Wetter zusammen, berechnet Tageswerte |
| `src/daten/tabelle.ts` | Form der Daten, ausschneiden und verbinden |
| `src/daten/zeit.ts` | Tage und Monate, auch bei der Zeitumstellung |
| `src/daten/auswertung.ts` | Anteile, Zusammenhang und die drei Erkenntnisse |
| `src/daten/laden.ts` | Lädt die Dateien im Browser |
| `src/verlauf.ts` | Zeichnet den Verlauf mit Strommix und Wetter |
| `src/punktwolke.ts` | Zeichnet Wind gegen Windstrom und Sonne gegen Solarstrom |
| `src/erkenntnisse.ts` | Schreibt die Sätze zu den Erkenntnissen |
| `src/main.ts` | Verbindet Daten, Diagramme und Knöpfe |

Der Ordner `src/daten` zeichnet nichts. Das Skript bei GitHub und die Webseite benutzen denselben Code daraus.

## Die Daten

### Strom von SMARD

SMARD ist die Strommarkt-Seite der Bundesnetzagentur. Jede Stromquelle hat dort eine Nummer, Solarstrom zum Beispiel 4068. Je Nummer und Woche gibt es eine Datei.

SMARD liefert Megawattstunden je Stunde. Wer eine Stunde lang mit 1 Megawatt Strom erzeugt, erzeugt 1 Megawattstunde. Deshalb ist die Zahl auch die mittlere Leistung in Megawatt. Angezeigt wird Gigawatt, also tausend Megawatt.

Diese Adressen benutzt die SMARD-Seite selbst für ihre Diagramme. Eine zugesicherte Schnittstelle sind sie nicht. Ändert sich das Format, bricht das Skript mit einer Meldung ab, und die alten Daten bleiben online.

### Wetter von Open-Meteo

Ein einzelner Ort sagt wenig über Deutschland. Für den Wind nehme ich zwölf Orte in Gegenden mit vielen Windrädern, zwei davon auf See. Für die Sonne sind es zehn Orte, mehr im Süden. Die Auswahl habe ich selbst getroffen, und alle Orte zählen gleich viel.

Der Wind gilt für 100 Meter Höhe, weil moderne Windräder ungefähr dort arbeiten. Am Boden weht er deutlich schwächer.

### Darf ich die Daten benutzen?

Ja. Beide Quellen stehen unter CC BY 4.0: Ich darf die Daten kopieren und verändern, muss aber die Quelle nennen, die Lizenz verlinken und sagen, was ich geändert habe. Das steht unten auf der Seite.

Der kostenlose Zugang von Open-Meteo gilt nur für nicht kommerzielle Nutzung. Die Bedingungen nennen als Beispiel private Webseiten ohne Werbung und Abos. Außerdem sind höchstens 10.000 Abfragen am Tag erlaubt. Hier fragt nur das Skript ab, nicht jeder Besucher.

Strompreise fehlen absichtlich. Die Bundesnetzagentur prüft deren Lizenz gerade noch.

## Drei knifflige Stellen

### 14 Uhr ist nicht überall 14 Uhr

- Bei SMARD meint 14 Uhr die Stunde von 14 bis 15 Uhr.
- Bei Open-Meteo ist die Strahlung um 14 Uhr das Mittel der Stunde davor, also 13 bis 14 Uhr.
- Der Wind um 14 Uhr gilt genau für diesen Zeitpunkt.

Würde man die Zeilen einfach nebeneinanderlegen, wäre die Sonne eine Stunde verschoben. `fuehreZusammen()` nimmt deshalb für 14 Uhr die Strahlung von 15 Uhr und beim Wind das Mittel aus 14 und 15 Uhr.

### Tage mit 23 und 25 Stunden

Gespeichert wird in Weltzeit (UTC), denn dort gibt es keine Zeitumstellung. Tage werden nach deutscher Zeit gebildet. Im März hat deshalb ein Tag 23 Stunden, im Oktober einer 25. Feste 24-Stunden-Blöcke würden sonst um eine Stunde verrutschen.

### Lücken

Solarstrom kommt bei SMARD manchmal später als der Rest. Ein fehlender Wert wird als `null` gespeichert, nie als 0. Null Gigawatt Solarstrom wäre eine Aussage, ein fehlender Wert ist keine.

- Fehlt eine Quelle, zählt die ganze Stunde nicht. Sonst wären die Anteile der anderen zu hoch.
- Fehlt eine Stunde, bleibt der Tageswert leer. Ein Tagesmittel ohne Mittag wäre bei der Sonne falsch.
- Im Verlauf bleibt eine Lücke sichtbar. Ich schätze nichts dazu.
- Die Anzeige endet am letzten vollständigen Tag.

## Was die Daten zeigen

Die Zahlen gelten für die 12 Monate bis 24. Dezember 2026. Auf der Seite ändern sie sich mit neuen Daten.

1. **Bei viel Wind liefern Kohle und Gas weniger.** An den 36 windstillsten Tagen kamen 47 % des erzeugten Stroms aus Kohle und Gas, an den 36 windigsten nur 22 %.
2. **Wind und Sonne ergänzen sich übers Jahr.** Die Sonne schwankt im Monatsmittel zwischen 2,2 und 16,2 GW. Beide zusammen bleiben zwischen 21,8 und 29,7 GW.
3. **Im Winter kann beides fehlen.** Am 4. Dezember 2026 lieferten Wind und Sonne nur 7 %. Kohle und Gas deckten 73 % der Erzeugung, trotzdem fehlten im Schnitt 14,4 GW. Sie kamen vor allem aus dem Ausland.

### Was bedeutet „Zusammenhang 0,94“?

Das ist die Korrelation nach Pearson. Sie misst, wie gut die Punkte auf einer geraden Linie liegen: 1 heißt perfekt, 0 heißt kein gerader Zusammenhang. Über die 12 Monate sind es bei den Tageswerten 0,94 für Wind und 0,99 für Sonne.

Beim Wind ist die Linie keine Gerade. Bei schwachem Wind passiert fast nichts, dann steigt der Strom schnell, und bei sehr viel Wind flacht die Kurve ab. Die Energie im Wind wächst mit der dritten Potenz: doppelter Wind, achtfache Energie. Ab einer bestimmten Stärke liefert ein Windrad aber seine volle Leistung und nicht mehr.

Nachts sind Strahlung und Solarstrom beide 0. Diese Stunden lasse ich beim Vergleich weg, sonst sähe der Zusammenhang besser aus, als er ist.

## Entscheidungen

- **Dateien statt Datenbank:** Die Daten ändern sich zweimal am Tag und sind für alle gleich. Dateien reichen dafür.
- **Eine Datei pro Monat:** Der Browser lädt nur, was er zeigt. Für 12 Monate genügen Tageswerte.
- **Skript statt Abfrage im Browser:** Fällt eine Quelle aus, läuft die Seite weiter. Außerdem erfahren SMARD und Open-Meteo nichts über die Besucher.
- **Zwei Punktwolken statt einer zweiten Achse:** Zwei verschiedene Skalen in einem Diagramm lassen sich so wählen, dass jeder Zusammenhang gut aussieht. Punktwolken zeigen ihn ehrlich.
- **Sechs Gruppen statt elf Stromquellen:** Mehr Farben könnte man nicht mehr unterscheiden. Benachbarte Farben sind rechnerisch darauf geprüft, dass sie auch bei Farbenblindheit unterscheidbar bleiben.
- **Diagramme selbst gezeichnet:** Der Verlauf, der Balken und die Punktwolken zeigen immer dieselbe Stunde. Das ist mit eigenem Code einfacher, als eine Bibliothek dafür umzubauen.

## Mögliche Fragen im Gespräch

**Beweist das, dass Wind die Kohle verdrängt?**
Nicht allein. Ein Zusammenhang ist noch keine Ursache. Hier gibt es aber eine bekannte Erklärung: An der Strombörse kommt zuerst der billigste Strom zum Zug, und Wind kostet im Betrieb fast nichts.

**Warum sind Erzeugung und Verbrauch verschieden?**
Deutschland handelt mit seinen Nachbarn Strom. Fehlt etwas, wird importiert, ist etwas übrig, wird exportiert. Ein kleinerer Teil geht in Pumpspeicher.

**Was passiert, wenn SMARD ausfällt?**
Das Skript versucht es viermal und bricht dann ab. Geschrieben wird erst, wenn alles da ist. Die Seite zeigt weiter die alten Daten. Sind sie älter als sechs Tage, erscheint ein Hinweis.

**Warum fehlt Kernenergie?**
Die letzten Kernkraftwerke gingen im April 2023 vom Netz. Die Daten beginnen im Januar 2025.

**Was würdest du als Nächstes verbessern?**
Die Wetterorte nach der Leistung gewichten, die dort wirklich steht. Danach käme eine Vorhersage: Aus dem Wetterbericht den Windstrom von morgen schätzen und später mit dem echten Wert vergleichen.

## Zum Üben

1. Ändere in `quellen.ts` eine Gruppe, zum Beispiel Braunkohle und Steinkohle getrennt. Welche Stellen musst du anpassen?
2. Füge in `index.html` einen Knopf für 90 Tage hinzu. Wann nimmt `main.ts` Stunden, wann Tage?
3. Ergänze in `auswertung.ts` den Tag mit dem höchsten Anteil von Wind und Sonne und schreibe einen Test dafür.
