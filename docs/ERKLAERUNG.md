# So funktioniert das Dashboard

## In 30 Sekunden

Das Dashboard zeigt, woher der deutsche Strom kommt und wie das Wetter ihn verändert. Viermal am Tag holt ein Skript bei GitHub neue Daten, prüft sie und speichert sie als Dateien. Die Webseite liest nur diese Dateien. Deshalb braucht sie keinen eigenen Server, kostet nichts und läuft weiter, wenn eine Quelle ausfällt.

Im Hintergrund liegt eine 3D-Landschaft. Scrollen bewegt die Kamera, und die Daten steuern Wind, Sonne, Wolken, Regen, Schnee und Dampf.

Die Startseite zeigt den Globus und zwei Knöpfe: links Wetter, rechts Energie. Das Wetter liegt auf derselben Seite wie der Start, deshalb erscheint es ohne neues Laden. Die Energie ist eine eigene Seite.

Beim Wetter sieht man zuerst den Globus. In einer Stadt steht die Kamera vor den Wahrzeichen einer Stadt und zeigt deren Vorhersage. Zur Wahl stehen 418 Städte in 204 Ländern und Gebieten, davon 27 in Deutschland.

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
| `src/kapitel.ts` | Verbindet das Scrollen mit Landschaft und Diagrammen |
| `src/szene/fahrt.ts` | Kamerafahrt, Sonnenstand und Drehzahl, reine Rechnung |
| `src/szene/landschaft.ts` | Setzt die Szene zusammen und zeichnet jedes Bild |
| `src/szene/bild.ts`, `glsl.ts`, `rauschen.ts` | Himmel, Wolken und Dunst |
| `src/szene/windrad.ts`, `solarfeld.ts`, `stadt.ts`, `gelaende.ts` | Die Dinge in der Landschaft |
| `src/szene/material.ts` | Licht und Farben für alle Dinge |

Für die Wetterseite kommen dazu:

| Datei | Aufgabe |
|---|---|
| `index.html`, `src/wetter.ts` | Startseite und Wetter: Knöpfe, Ort, Menü, Warnungen, Maus und Tasten |
| `src/vorhersagebild.ts` | Die drei Kurven mit der Uhrzeit am Strich |
| `src/stundentabelle.ts` | Die Tabelle mit Uhrzeit, Symbol und Temperatur |
| `src/stadtsuche.ts` | Das Suchfeld auf dem Globus |
| `skripte/wetter-holen.ts` | Holt Vorhersage, Warnungen und Weltkarten |
| `src/daten/grib.ts` | Liest das Dateiformat der Wetterdienste |
| `src/daten/lage.ts` | Entscheidet aus den Werten, welche Wetterlage gilt |
| `src/szene/wetterlage.ts` | Macht aus der Lage Zahlen für das Bild |
| `src/daten/staedte.ts` | Die Liste aller Städte mit Lage und Zeitzone |
| `src/szene/talform.ts`, `tal.ts` | Form des Tals, See, Meer, Gras, Pfützen |
| `src/szene/baeume.ts` | Die Baumarten, von der Tanne bis zum Kaktus |
| `src/szene/wahrzeichen/bau.ts` | Baukasten: Quader, Zylinder, Kuppeln, Kirchen, Brücken |
| `src/szene/wahrzeichen/teile.ts` | Größere Bauteile: Moschee, Pagode, Palast, Vulkan, Insel, Boot |
| `src/szene/wahrzeichen/deutschland.ts`, `europa.ts`, `ostasien.ts` und weitere | Die Baupläne, nach Weltgegend sortiert. In `welt.ts` stehen die ersten Weltstädte |
| `src/szene/wahrzeichen/material.ts` | Fenster, Licht und Werbung an den Gebäuden |
| `src/szene/strasse.ts` | Die Straßen am Times Square und in Shibuya, auch nass und vereist |
| `src/szene/leben/plan.ts` | Was in welcher Stadt los ist: Fahrzeuge, Kleidung, Tiere, Boote, Pflaster |
| `src/szene/leben/index.ts` | Baut das Leben einer Stadt auf und bewegt es |
| `src/szene/leben/menschen.ts`, `figur.ts`, `trachten.ts` | Wege, Körper und Kleidung der Menschen |
| `src/szene/leben/verkehr.ts`, `fahrzeuge.ts`, `kreuzung.ts` | Fahrzeuge, Ampeln, Shibuya und Times Square |
| `src/szene/leben/fauna.ts`, `flotte.ts` | Tiere und Boote |
| `src/szene/leben/raster.ts`, `schatten.ts`, `platte.ts` | Wo man laufen darf, Schatten am Boden, Straße und Gehweg |
| `src/szene/bodenszene.ts` | Kamera, Spiegelung im See, Blitze |
| `src/szene/niederschlag.ts` | Regen und Schnee, auch im Dashboard |
| `src/szene/linse.ts` | Fischauge, Tropfen und Frost auf dem Glas |
| `src/szene/weltkarte.ts`, `globus.ts` | Weltwetter lesen und als Kugel zeichnen |
| `src/szene/gebiete.ts` | Teilt große Länder und sucht das Land unter der Maus |
| `src/flug.ts` | Der Wechsel zwischen Globus und Energie-Seite, in beide Richtungen |
| `src/globusschilder.ts` | Städtenamen und Gradzahlen auf dem Globus |
| `src/szene/wetterwelt.ts` | Der Flug zwischen Boden und Globus |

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

## Die Landschaft

Sie wird mit three.js in jedem Moment neu gezeichnet. Es gibt keine Fotos, Videos oder fertigen Modelle: Windrad, Hügel und Stadt entstehen im Code. Viele Teile rechnet die Grafikkarte mit kleinen Programmen, den Shadern.

### Vom Scrollen zur Kamera

1. `kapitel.ts` rechnet aus, wie weit jedes Kapitel gescrollt ist. Daraus wird eine Zahl von 0 bis 4, die Stelle.
2. In `fahrt.ts` stehen zwölf Haltepunkte. Jeder sagt, wo die Kamera steht, wohin sie schaut und wie Sonne und Wolken aussehen.
3. Zwischen den Haltepunkten rechnet `poseAn()` weiche Kurven, sonst würde die Kamera an jedem Punkt rucken.
4. Die Kamera folgt der Stelle etwas verzögert. Darum wirkt auch ein Mausrad mit groben Stufen flüssig.

Die Seite scrollt dabei ganz normal. Ich fange das Scrollen nicht ab.

### Von den Daten zum Bild

| Daten | Im Bild |
|---|---|
| Windtempo | Drehzahl der Windräder und Tempo der Wolken |
| Sonnenstrahlung | Sonnenhöhe im Solarkapitel |
| Bewölkung, Regen, Schneefall und Schneehöhe | Das Wetter beim Strommix |
| Uhrzeit und Datum | Sonnenstand über der Mitte Deutschlands, nachts leuchtet die Stadt |
| Anteil der Kohle | Dampf aus den Kühltürmen |

Beim Strommix laufen die Tage beim Scrollen durch: bei 7 Tagen jede Stunde, bei 30 Tagen jeder Mittag, bei 12 Monaten jeder Tag. Mit der Maus wählt man selbst. Das Wetter ist der Mittelwert der zehn Orte für die Sonne, es kann also leicht regnen, obwohl es an vielen Orten trocken war. Im Solarkapitel ist die Sonnenhöhe nur ein Bild für die Strahlung, kein echter Sonnenstand.

### Die Wolken

Eine Wolke hat keine Oberfläche. Für jeden Bildpunkt geht der Shader deshalb in kleinen Schritten durch die Wolkenschicht und fragt überall: Wie dicht ist es hier, und wie viel Sonnenlicht kommt an? Das heißt Raymarching. Wo Wolken sind, bestimmt ein Würfel aus Zufallswerten, die weich ineinander übergehen.

Das ist der teuerste Teil. Darum werden die Wolken nur in halber Breite und Höhe gerechnet, also mit einem Viertel der Bildpunkte. Weil sie weich sind, fällt das kaum auf.

### Die Spiegelung

Jedes Solarmodul weiß, in welche Richtung es zeigt. Der Shader spiegelt den Blick der Kamera daran wie eine Kugel an einer Bande. Trifft der gespiegelte Blick die Sonne, wird der Punkt sehr hell, sonst zeigt er den Himmel aus dieser Richtung. Ein Filter lässt sehr helle Stellen überstrahlen.

## Die Wetterseite

### Woher die Daten kommen

| Was | Quelle | Wie |
|---|---|---|
| Vorhersage je Stunde | Open-Meteo | JSON für 418 Orte, eine kleine Datei je Stadt |
| Amtliche Warnungen | Deutscher Wetterdienst, über Bright Sky | Text, unverändert, nur für deutsche Orte |
| Weltwetter | GFS, das Modell des amerikanischen Wetterdienstes NOAA | GRIB2, wird zu Bildern umgerechnet |

Diese Dateien speichert GitHub nicht im Repository, denn sie wären nach sechs Stunden alt und würden es ständig wachsen lassen. Sie werden bei jedem Bauen frisch geholt. Im Repository liegt nur ein Beispielstand. Ist die Vorhersage älter als 14 Stunden, sagt die Seite das.

### Von der Vorhersage zum Bild

1. Jede Stunde hat einen internationalen Wettercode, zum Beispiel 63 für Regen.
2. `lageVon()` macht daraus eine von acht Lagen. Gefährliches geht vor: erst Eis, dann Gewitter, dann Schnee.
3. **Eis** gilt, wenn der Wetterdienst gerade vor Glätte warnt oder gefrierender Regen vorhergesagt ist. Eine Frostwarnung allein reicht nicht, denn trockener Frost macht noch kein Glatteis.
4. `szeneAus()` ergänzt die echten Werte: Wolken, Wind, Menge des Regens und ob es in den letzten sechs Stunden nass war.
5. Das Bild geht weich in die neuen Werte über.

Wählt man im Menü eine Lage, steht „Beispielansicht“ dabei und die Temperatur verschwindet. Sonst könnte jemand das Beispiel für die Vorhersage halten.

### Kurven und Tabelle

Beide zeigen dieselbe Stunde. Wer über die Kurven fährt, sieht die Uhrzeit am Strich, und die Tabelle rollt mit. Ein Klick in der Tabelle bewegt umgekehrt den Strich.

- Die Temperatur hat keine gefüllte Fläche. Ihre Achse beginnt nicht immer bei 0, und eine Fläche würde dann falsche Größen vortäuschen.
- Das Symbol kommt aus dem Wettercode. Ob Sonne oder Mond erscheint, entscheidet der berechnete Sonnenstand am Ort.

### Die Wahrzeichen

Es gibt keine fertigen 3D-Modelle. Jede Stadt hat einen Bauplan im Code, der einfache Formen stapelt: Der Berliner Fernsehturm ist ein schmaler Schaft, eine Kugel und eine rot-weiße Spitze. Häufige Teile wie Kirchtürme oder Hängebrücken stehen nur einmal in `bau.ts`.

- **Ein Stück:** Alle Teile einer Stadt werden zu einem einzigen Netz verschmolzen. Die Grafikkarte zeichnet es in einem Durchgang, das ist viel schneller als Tausende Einzelteile.
- **Jede Fläche weiß, was sie ist:** Stein, Fenster, Glas, Werbetafel oder Lampe. Der Shader malt daraus Fensterreihen und lässt nachts einen Teil davon leuchten.
- **Häuser im Hintergrund** verteilt der Zufall. Jede Stadt hat ihre eigene Startzahl. Deshalb sieht sie bei jedem Besuch gleich aus, aber anders als alle anderen.
- **Schauplatz:** Im Bauplan steht auch, was davor liegt: See, Meer, Land oder Platz, dazu Bodenfarbe, Wasserfarbe und Baumart. Alice Springs hat rote Erde ohne Baum, Uyuni eine Salzfläche mit Kakteen.
- **Nichts doppelt:** Ein Test misst für jede Stadt den Umriss vor dem Himmel, in 48 Spalten. Dann vergleicht er alle Städte miteinander. Sind sich zwei zu ähnlich, schlägt er fehl.
- **Nur eine Stadt im Speicher:** Erst wenn du eine Stadt wählst, wird sie gebaut und ihre Vorhersage geladen. Auf meinem Rechner dauert das Bauen höchstens eine halbe Sekunde.
- **Times Square** hat statt des Sees eine Straße. Bei Regen spiegelt sie die Tafeln. Die Werbung male ich im Browser selbst, damit keine echten Marken vorkommen.
- **Videowand:** Der Shader schiebt alle paar Sekunden das nächste gemalte Bild herein. Ein echtes Video gibt es nicht.
- **Sonnenstand:** Die Höhe der Sonne stimmt, die Richtung nicht immer. Steht sie hoch, scheint sie von hinten auf die Gebäude, sonst sähe man nur dunkle Umrisse.

### Das Leben in den Städten

In jeder der 418 Städte sind Menschen unterwegs, in den meisten auch Fahrzeuge, Tiere oder Boote. Von Hand gebaut ist das nicht. Es entsteht in drei Stufen.

1. **Der Plan:** `plan.ts` beschreibt zuerst die Weltgegend, dann das Land, dann die Stadt. Jede Stufe überschreibt nur, was anders ist. Den Rest entscheidet ein Zufall mit fester Startzahl. Deshalb hat jede Stadt zum Beispiel ihre eigene Busfarbe, und die bleibt bei jedem Besuch gleich.
2. **Der Aufbau:** Ein Raster aus halben Metern merkt sich, wo Häuser, Wasser und Bänke stehen. Nur auf freien Feldern dürfen Leute gehen. Das Innere von Häusern wird gesperrt, weil man es von der Straße aus nicht erreicht.
3. **Die Bewegung:** Jede Person hat ein Ziel, geht hin und sucht sich dann ein neues. Zu zweit läuft man nebeneinander, manche haben einen Hund.

- **Verkehr:** Jedes Fahrzeug schaut auf Abstand und Tempo des Fahrzeugs davor und bremst oder beschleunigt danach. Das Verfahren heißt Intelligent Driver Model und kommt aus der Verkehrsforschung. Vor dem Zebrastreifen halten alle bei Rot.
- **Shibuya:** Die Ampel steuert alles. Erst fahren die Autos, dann gehen Hunderte gleichzeitig kreuz und quer über die Straße. Bevor eine Stadt erscheint, fährt der Verkehr unsichtbar schon einen Ampelumlauf. So steht beim ersten Bild niemand mitten auf dem Überweg.
- **Viele Figuren, wenig Speicher:** Die Figur liegt nur in drei Feinheiten vor, für nah, mittel und fern. Die Grafikkarte zeichnet sie für jede Person neu, mit eigener Größe, Farbe und Kleidung. Das heißt Instancing. Alle Kleidungsstücke stecken schon in der Figur, und eine Zahl schaltet sie ein oder aus.
- **Schritte:** Der Prozessor rechnet nur, wo jemand steht und wie weit der Schritt ist. Knie, Arme und Rocksaum bewegt der Shader.
- **Wetter:** Bei Regen gehen Schirme auf, bei Kälte trägt fast jeder Mantel und Mütze. Nachts und bei schlechtem Wetter sind weniger Leute draußen.
- **Schatten:** Eine zweite Kamera schaut von oben und malt alle Schatten in ein Bild. Der Boden liest daraus ab, wo es dunkel ist. Schatten und Spiegelbild werden abwechselnd erneuert, das spart Zeit.
- **Tests:** Jede Stadt wird ohne Bildschirm aufgebaut und läuft zwölf Sekunden. Danach fährt der Verkehr allein weiter, bis jede Ampel zweimal alle Phasen hatte. Der Test schlägt fehl, wenn sich niemand bewegt, wenn sich zwei Fahrzeuge überlappen (auch stehende und solche aus verschiedenen Spuren), wenn eine Spur für immer stillsteht, wenn ein Fußgänger in einem Fahrzeug steckt oder wenn etwas Festes auf der Fahrbahn steht. So fielen am Times Square alte Autos auf, die noch fest zum Bauplan gehörten.

### Die Landschaft am See

- **Boden:** Ein Netz aus Ringen um die Kamera, vorne eng, hinten weit. Jeder Punkt kennt zwei Höhen, Hügelland und Hochgebirge. Bei Schnee gleitet er von der einen zur anderen.
- **Spiegelung:** Die Szene wird zweimal gezeichnet, einmal von einer Kamera unter dem Wasser. Dieses zweite Bild liegt auf dem See und wird von den Wellen verzerrt.
- **Regen und Schnee:** Ein paar Tausend Tropfen fallen nur in einem Kasten um die Kamera. Wer unten herausfällt, kommt oben wieder herein.
- **Fischauge:** Die Kamera nimmt ein sehr weites Bild auf. Danach staucht `linse.ts` den Rand zusammen, dadurch biegt sich der Horizont.
- **Blitze:** Im Abstand von vier bis zehn Sekunden, denn schnelles Flackern kann bei manchen Menschen Anfälle auslösen. Wer weniger Bewegung eingestellt hat, sieht keine.

### Der Globus

- **Start:** Der Globus dreht sich langsam. Ein Klick auf „Wetter“ ändert die Adresse zu `#wetter`. Darauf reagiert das Programm: Es blendet die Bedienung ein und dreht zum gewählten Ort. Deshalb funktioniert auch der Zurück-Knopf im Browser.
- **Flug zur Energie:** Ein Klick auf „Energie“ lässt die Kamera auf Deutschland zustürzen (`tauche()` in `wetterwelt.ts`), bis nur noch Wolkenfarbe zu sehen ist. Erst dann wechselt die Seite. Die Energie-Seite beginnt mit derselben Farbe, deshalb sieht man den Wechsel nicht. Dort sinkt die Kamera von oben herab und hält über der Wolkendecke (`fliegeAn()` in `landschaft.ts`). Zurück geht es genauso: Die Kamera steigt auf (`steigeAuf()`), und der Globus zoomt von Deutschland aus heraus (`taucheAuf()`). Den Wechsel selbst regelt `src/flug.ts` für beide Seiten. Wer weniger Bewegung eingestellt hat, wechselt ohne Flug.

Das Skript holt für jedes halbe Grad der Erde Wolken, Temperatur, Niederschlag und Wind. Das sind 720 mal 361, also rund 260.000 Punkte je Wert. Es versteckt sie in den Farben von PNG-Bildern: Rot sind zum Beispiel die Wolken, Grün der Niederschlag. So sind sie klein, und die Grafikkarte kann sie direkt lesen.

- **Wind:** Bis zu 5.200 Punkte treiben mit dem echten Wind und ziehen eine Spur. Nach höchstens vier Sekunden starten sie woanders, sonst sammeln sie sich alle an denselben Stellen.
- **Temperatur:** Farbe und Zahl zeigen dasselbe. Um 0 Grad ist die Karte dunkel, zur Kälte hin wird sie blau, zur Wärme hin orange und rot. Die Zahlen liest das Programm aus derselben Datei wie die Farben.
- **Schilder:** Namen und Gradzahlen sind normaler Text über dem Bild. Für jedes Schild wird berechnet, wo sein Ort gerade liegt. Würden sich zwei überdecken, bleibt nur das wichtigere.
- **Länder:** Das Land unter der Maus leuchtet, links steht sein Wetter. Die Werte sind der Durchschnitt aus vielen Punkten, die gleichmäßig im Land verteilt sind. Russland, Kanada, die USA, China, Brasilien und Australien sind in West, Zentral und Ost geteilt, denn ein Mittelwert von Moskau bis Wladiwostok sagt nichts aus. Alaska und Hawaii zählen einzeln.
- **Suche:** Sie findet Städte auch ohne Umlaute, auf Englisch, über das Land oder das Wahrzeichen. „Munchen“, „Tokyo“ und „Big Ben“ funktionieren alle, auch „LA“, „Mallorca“ oder „Machu Picchu“. Dafür vergleicht `sucheStaedte()` Texte ohne Akzente und sortiert nach dem besten Treffer.
- **Landen:** Die Suche, ein Klick auf eine Stadt oder weites Hineinzoomen startet den Flug nach unten.
- **Tag und Nacht:** Berechnet aus Datum und Uhrzeit, über welchem Ort die Sonne senkrecht steht.
- **Ländername:** Vom geklickten Punkt geht ein gedachter Strahl nach Osten. Kreuzt er die Grenze eines Landes ungerade oft, liegt der Punkt darin.
- **Übergang:** Boden und Globus sind zwei getrennte Szenen. Gewechselt wird mitten in den Wolken, wenn alles weiß ist.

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

- **Dateien statt Datenbank:** Die Daten ändern sich viermal am Tag und sind für alle gleich. Dateien reichen dafür.
- **Eine Datei pro Monat:** Der Browser lädt nur, was er zeigt. Für 12 Monate genügen Tageswerte.
- **Skript statt Abfrage im Browser:** Fällt eine Quelle aus, läuft die Seite weiter. Außerdem erfahren die Quellen nichts über die Besucher.
- **Zwei Punktwolken statt einer zweiten Achse:** Zwei verschiedene Skalen in einem Diagramm lassen sich so wählen, dass jeder Zusammenhang gut aussieht. Punktwolken zeigen ihn ehrlich.
- **Sechs Gruppen statt elf Stromquellen:** Mehr Farben könnte man nicht mehr unterscheiden. Benachbarte Farben sind rechnerisch darauf geprüft, dass sie auch bei Farbenblindheit unterscheidbar bleiben.
- **Echte 3D-Szene statt Video:** Ein Video könnte nicht auf die Daten reagieren und wäre viel größer.
- **Zahlen zuerst:** Die Landschaft wird erst nachgeladen. Ohne WebGL fehlt nur sie, alles andere läuft.
- **Bild passt sich an:** Wird es ruckelig, rechnet die Seite mit weniger Bildpunkten. Ist die Landschaft verdeckt, zeichnet sie gar nicht.
- **Diagramme selbst gezeichnet:** Der Verlauf, der Balken und die Punktwolken zeigen immer dieselbe Stunde. Das ist mit eigenem Code einfacher, als eine Bibliothek dafür umzubauen.

## Mögliche Fragen im Gespräch

**Beweist das, dass Wind die Kohle verdrängt?**
Nicht allein. Ein Zusammenhang ist noch keine Ursache. Hier gibt es aber eine bekannte Erklärung: An der Strombörse kommt zuerst der billigste Strom zum Zug, und Wind kostet im Betrieb fast nichts.

**Warum sind Erzeugung und Verbrauch verschieden?**
Deutschland handelt mit seinen Nachbarn Strom. Fehlt etwas, wird importiert, ist etwas übrig, wird exportiert. Ein kleinerer Teil geht in Pumpspeicher.

**Ist die Landschaft nur Dekoration?**
Zum Teil. Sie soll Lust auf die Daten machen, zeigt aber auch etwas: Windtempo, Tageszeit und Kohleanteil sieht man, bevor man die Zahlen liest. Genau ablesen kann man nur in den Diagrammen.

**Was hast du an der 3D-Szene selbst gemacht und was macht three.js?**
three.js spricht mit der Grafikkarte, verwaltet die Kamera und liefert das Überstrahlen. Die Formen, der Himmel, die Wolken, das Licht und die Kamerafahrt stehen in diesem Projekt.

**Was passiert, wenn SMARD ausfällt?**
Das Skript versucht es viermal und bricht dann ab. Geschrieben wird erst, wenn alles da ist. Die Seite zeigt weiter die alten Daten. Sind sie älter als sechs Tage, erscheint ein Hinweis.

**Warum fragt die Wetterseite das Wetter nicht live ab?**
Dann würde jeder Besucher eine Anfrage auslösen, und bei vielen Besuchern wäre das Gratislimit weg. Eine Vorhersage ändert sich nur alle paar Stunden. Vier Abrufe am Tag reichen.

**Ist das Wetter im Bild genau?**
Die Zahlen sind die der Vorhersage. Das Bild übersetzt sie: Mehr Regen heißt mehr Tropfen, aber man kann keine Millimeter ablesen. Der See selbst ist erfunden.

**Sind die Städte echt nachgebaut?**
Nein, nur vereinfacht. Man soll sie an der Form erkennen. Größen und Abstände habe ich so gewählt, dass alles ins Bild passt.

**Woher wissen die Figuren, wohin sie gehen?**
Jede sucht sich zufällig ein freies Feld in ihrer Nähe und prüft, ob der gerade Weg dorthin frei ist. Das ist viel einfacher als eine echte Wegsuche und reicht für einen Platz.

**Warum läuft das trotz Hunderter Figuren flüssig?**
Der Prozessor braucht dafür auf meinem Rechner weniger als eine Millisekunde pro Bild. Die Formen berechnet die Grafikkarte, und weit entfernte Figuren haben weniger Ecken. Wird es trotzdem eng, sinkt die Bildschärfe.

**Ist die Kleidung in den Ländern echt?**
Nein, sie ist stark vereinfacht. Überall mischen sich Alltagskleidung und einzelne typische Stücke. Es soll nach der Gegend aussehen, aber keine Aussage über die Menschen sein.

**Warum nimmst du keine fertigen 3D-Modelle?**
418 Städte wären sehr viele Megabyte zum Laden, und bei jedem Modell müsste ich die Lizenz prüfen. Die Baupläne sind nur Text und wiegen zusammen weniger als ein paar Fotos.

**Warum zeigt der Globus manchmal ein Grad mehr als die Stadt?**
Der Globus nutzt ein amerikanisches Modell mit einem Wert alle halbe Grad, das sind bis zu 55 Kilometer. Die Vorhersage der Stadt kommt von Open-Meteo und ist feiner.

**Warum hast du das Format GRIB selbst gelesen?**
Die fertigen Programme dafür sind groß und müssen installiert werden. Gebraucht werden nur drei Packarten, dafür reichen gut hundert Zeilen. Ein Test baut eine winzige Datei und prüft, dass die richtigen Zahlen herauskommen.

**Warum fehlt Kernenergie?**
Die letzten Kernkraftwerke gingen im April 2023 vom Netz. Die Daten beginnen im Januar 2025.

**Was würdest du als Nächstes verbessern?**
Die Wetterorte nach der Leistung gewichten, die dort wirklich steht. Danach käme eine Vorhersage: Aus dem Wetterbericht den Windstrom von morgen schätzen und später mit dem echten Wert vergleichen.

## Zum Üben

1. Ändere in `fahrt.ts` einen Haltepunkt, zum Beispiel die Höhe der Kamera am Windrad. Welcher Test schlägt an, wenn sie zu tief fliegt?
2. Ändere in `quellen.ts` eine Gruppe, zum Beispiel Braunkohle und Steinkohle getrennt. Welche Stellen musst du anpassen?
3. Füge in `energie.html` einen Knopf für 90 Tage hinzu. Wann nimmt `main.ts` Stunden, wann Tage?
4. Ergänze in `auswertung.ts` den Tag mit dem höchsten Anteil von Wind und Sonne und schreibe einen Test dafür.
5. Füge in `staedte.ts` deine Stadt hinzu, baue ihr in der Datei ihrer Weltgegend ein Wahrzeichen und führe `npm run wetter` aus. Welcher Test sagt dir, wenn etwas fehlt?
6. Ändere in `lage.ts` die Schneehöhe, ab der alles weiß wird. Welcher Test prüft das?
