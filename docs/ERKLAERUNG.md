# So funktioniert GLBES

## In 30 Sekunden

Man sieht zuerst einen Globus mit dem Wetter der ganzen Welt. Von dort fliegt die Kamera in eine Stadt, steht vor deren Wahrzeichen und zeigt die Vorhersage für 7 Tage. Zur Wahl stehen 420 Städte in 204 Ländern und Gebieten, davon 27 in Deutschland.

Alle drei Stunden holt ein Skript bei GitHub Vorhersage, Warnungen und Weltkarten und legt sie als Dateien bei GitHub Pages ab. Die Webseite liest diese Dateien und fragt für die gezeigte Stadt zusätzlich live nach. Deshalb braucht sie keinen eigenen Server, kostet nichts und läuft weiter, wenn eine Quelle ausfällt.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `index.html`, `src/wetter.ts` | Verbindet alles: Knöpfe, Ort, Menü, Warnungen, Maus und Tasten |
| `src/vorhersagebild.ts` | Die drei Kurven mit der Uhrzeit am Strich |
| `src/stundentabelle.ts` | Die Tabelle mit Uhrzeit, Symbol und Temperatur |
| `src/stadtsuche.ts` | Das Suchfeld auf dem Globus |
| `src/stadtlink.ts` | Links, die direkt in eine Stadt führen |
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
| `src/szene/wahrzeichen/anzeige.ts` | Musterwerbung am Times Square, die zum Wetter passt |
| `src/szene/strasse.ts` | Die Straßen am Times Square und in Shibuya, auch nass und vereist |
| `src/szene/leben/plan.ts` | Was in welcher Stadt los ist: Fahrzeuge, Kleidung, Tiere, Boote, Pflaster |
| `src/szene/leben/index.ts` | Baut das Leben einer Stadt auf und bewegt es |
| `src/szene/leben/menschen.ts`, `figur.ts`, `trachten.ts` | Wege, Körper und Kleidung der Menschen |
| `src/szene/leben/verkehr.ts`, `fahrzeuge.ts`, `kreuzung.ts` | Fahrzeuge, Ampeln, Shibuya und Times Square |
| `src/szene/leben/fauna.ts`, `flotte.ts` | Tiere und Boote |
| `src/szene/leben/raster.ts`, `schatten.ts`, `platte.ts` | Wo man laufen darf, Schatten am Boden, Straße und Gehweg |
| `src/szene/bodenszene.ts` | Kamera, Spiegelung im See, Blitze |
| `src/szene/niederschlag.ts` | Regen und Schnee |
| `src/szene/bild.ts`, `glsl.ts`, `rauschen.ts` | Himmel, Wolken und Dunst |
| `src/szene/material.ts` | Licht und Farben für alle Dinge |
| `src/szene/rechnen.ts` | Sonnenstand und weiche Übergänge |
| `src/szene/linse.ts` | Fischauge, Tropfen und Frost auf dem Glas |
| `src/szene/weltkarte.ts`, `globus.ts` | Weltwetter lesen und als Kugel zeichnen |
| `src/szene/gebiete.ts` | Teilt große Länder und sucht das Land unter der Maus |
| `src/globusschilder.ts` | Städtenamen und Gradzahlen auf dem Globus |
| `src/szene/wetterwelt.ts` | Der Flug zwischen Boden und Globus |

Der Ordner `src/daten` zeichnet nichts. Das Skript bei GitHub und die Webseite benutzen denselben Code daraus.

## Woher die Daten kommen

| Was | Quelle | Wie |
|---|---|---|
| Vorhersage je Stunde | Open-Meteo | JSON für 420 Orte, eine kleine Datei je Stadt |
| Amtliche Warnungen | Deutscher Wetterdienst, über Bright Sky | Text, unverändert, nur für deutsche Orte |
| Weltwetter | GFS, das Modell des amerikanischen Wetterdienstes NOAA | GRIB2, wird zu Bildern umgerechnet |

Diese Dateien speichert GitHub nicht im Repository, denn sie wären nach drei Stunden alt und würden es ständig wachsen lassen. GitHub holt sie alle drei Stunden frisch und legt sie bei GitHub Pages ab. Die Seite liegt bei Vercel. Fragt der Browser dort nach `/wetter/…`, reicht Vercel die Datei von GitHub Pages durch. Das steht in `vercel.json`. So muss die Seite für neues Wetter nicht neu gebaut werden, und es braucht kein geheimes Kennwort zwischen beiden Diensten. Im Repository liegt nur ein Beispielstand. Ist die Vorhersage älter als 10 Stunden, sagt die Seite das.

**Live-Abruf:** Beim Flug in eine Stadt erscheint zuerst die gespeicherte Vorhersage. Ist sie älter als 30 Minuten, fragt der Browser direkt bei Open-Meteo nach und tauscht die Werte aus. Bleibt die Seite offen, wiederholt er das alle 30 Minuten. Klappt es nicht, bleibt die gespeicherte Vorhersage stehen. Skript und Seite prüfen die Antwort mit demselben Code in `src/daten/vorhersage.ts`. Warnungen kommen weiter nur aus den Dateien.

**Warum nicht jede Stunde für alle?** Open-Meteo zählt jede Stadt als einen Abruf und erlaubt 10.000 am Tag. Alle drei Stunden sind es 8 mal 420, also 3.360. Stündlich wären es 10.080 und damit zu viele. Auch neuer Code löst einen Lauf aus. Der holt das Wetter nur, wenn das gespeicherte älter als eine Stunde ist, sonst wären mehrere Änderungen kurz hintereinander zu viele Abrufe. Ändert sich, was in den Dateien steht, startet man den Lauf einmal von Hand (`workflow_dispatch`), der holt immer.

### Wie aktuell ist das Wetter?

| Was | Wie oft |
|---|---|
| Wetter in einer Stadt | Höchstens etwa 30 Minuten alt, durch den Live-Abruf |
| Wetter am eigenen Standort | Beim Antippen sofort, danach etwa alle 30 Minuten |
| Globus | Neue Daten geplant alle drei Stunden. Es gibt eine Karte je drei Stunden, gezeigt wird die nächstgelegene, also höchstens anderthalb Stunden neben der Uhrzeit |
| „Gerade auf der Welt“ | Geplant alle drei Stunden. Die Datei reicht 24 Stunden voraus |
| Amtliche Warnungen | Geplant alle drei Stunden, kein Live-Abruf |

Alle drei Stunden ist der Plan, nicht die Garantie. GitHub startet kostenlose Zeitpläne oft verspätet oder lässt sie aus. Ende Dezember 2026 lagen zwischen zwei geplanten Läufen 5 bis 11 Stunden. Seitdem gibt es jede Stunde einen Termin. Er schaut nur nach, wie alt das gespeicherte Wetter ist, und holt erst nach 160 Minuten neues. Fällt ein Termin aus, springt der nächste ein, und das Limit von Open-Meteo bleibt eingehalten. Beim Stadtwetter merkt man das nicht, weil der Browser live nachfragt. Der Globus zeigt weiter die passende Uhrzeit, denn die Karten reichen mindestens zwölf Stunden voraus, sie sind dann nur früher berechnet. Bei den Warnungen fehlt eine neue aber so lange, wie kein Lauf kommt. Nach 10 Stunden weist die Seite darauf hin. Für wichtige Entscheidungen zählt deshalb [dwd.de](https://www.dwd.de/).

Vorhersage und Globus sind berechnetes Wetter, keine Messung. Draußen kann es deshalb anders aussehen.

**Zeitplan wachhalten:** GitHub schaltet Zeitpläne ab, wenn 60 Tage lang kein neuer Code kommt. Deshalb schaltet sich der Ablauf bei jedem Lauf selbst wieder ein.

## Von der Vorhersage zum Bild

1. Jede Stunde hat einen internationalen Wettercode, zum Beispiel 63 für Regen.
2. `lageVon()` macht daraus eine von acht Lagen. Gefährliches geht vor: erst Eis, dann Gewitter, dann Schnee.
3. **Eis** gilt, wenn der Wetterdienst gerade vor Glätte warnt oder gefrierender Regen vorhergesagt ist. Eine Frostwarnung allein reicht nicht, denn trockener Frost macht noch kein Glatteis.
4. `szeneAus()` ergänzt die echten Werte: Wolken, Wind, Menge des Regens und ob es in den letzten sechs Stunden nass war.
5. Das Bild geht weich in die neuen Werte über.

Wählt man im Menü eine Lage, steht „Beispielansicht“ dabei und die Temperatur verschwindet. Sonst könnte jemand das Beispiel für die Vorhersage halten.

## Kurven und Tabelle

Beide zeigen dieselbe Stunde. Wer über die Kurven fährt, sieht die Uhrzeit am Strich, und die Tabelle rollt mit. Ein Klick in der Tabelle bewegt umgekehrt den Strich.

- Die Temperatur hat keine gefüllte Fläche. Ihre Achse beginnt nicht immer bei 0, und eine Fläche würde dann falsche Größen vortäuschen.
- Das Symbol kommt aus dem Wettercode. Ob Sonne oder Mond erscheint, entscheidet der berechnete Sonnenstand am Ort.

## Die Wahrzeichen

Es gibt keine fertigen 3D-Modelle. Jede Stadt hat einen Bauplan im Code, der einfache Formen stapelt: Der Berliner Fernsehturm ist ein schmaler Schaft, eine Kugel und eine rot-weiße Spitze. Häufige Teile wie Kirchtürme oder Hängebrücken stehen nur einmal in `bau.ts`.

- **Ein Stück:** Alle Teile einer Stadt werden zu einem einzigen Netz verschmolzen. Die Grafikkarte zeichnet es in einem Durchgang, das ist viel schneller als Tausende Einzelteile.
- **Jede Fläche weiß, was sie ist:** Stein, Fenster, Glas, Werbetafel oder Lampe. Der Shader malt daraus Fensterreihen und lässt nachts einen Teil davon leuchten.
- **Häuser im Hintergrund** verteilt der Zufall. Jede Stadt hat ihre eigene Startzahl. Deshalb sieht sie bei jedem Besuch gleich aus, aber anders als alle anderen.
- **Schauplatz:** Im Bauplan steht auch, was davor liegt: See, Meer, Land oder Platz, dazu Bodenfarbe, Wasserfarbe und Baumart. Alice Springs hat rote Erde ohne Baum, Uyuni eine Salzfläche mit Kakteen.
- **Nichts doppelt:** Ein Test misst für jede Stadt den Umriss vor dem Himmel, in 48 Spalten. Dann vergleicht er alle Städte miteinander. Sind sich zwei zu ähnlich, schlägt er fehl.
- **Nur eine Stadt im Speicher:** Erst wenn du eine Stadt wählst, wird sie gebaut und ihre Vorhersage geladen. Auf meinem Rechner dauert das Bauen höchstens eine halbe Sekunde.
- **Times Square** hat statt des Sees eine Straße. Bei Regen spiegelt sie die Tafeln. Die Werbung male ich im Browser selbst, damit keine echten Marken vorkommen. Zwei Tafeln zeigen die erfundene Marke Tavuro: Schirm bei Regen, Mütze bei Kälte, Sonnenbrille bei Sonne, sonst Schuhe, dazu die aktuelle Temperatur. Das ist ein Muster, mit dem ich zeigen kann, wie Werbung hier aussehen könnte. Echte Werbung wäre erst mit bezahlten Tarifen bei Vercel und Open-Meteo erlaubt.
- **Videowand:** Der Shader schiebt alle paar Sekunden das nächste gemalte Bild herein. Ein echtes Video gibt es nicht.
- **Sonnenstand:** Die Höhe der Sonne stimmt, die Richtung nicht immer. Steht sie hoch, scheint sie von hinten auf die Gebäude, sonst sähe man nur dunkle Umrisse.

## Das Leben in den Städten

In jeder der 420 Städte sind Menschen unterwegs, in den meisten auch Fahrzeuge, Tiere oder Boote. Von Hand gebaut ist das nicht. Es entsteht in drei Stufen.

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

**Für draußen:** Unter dem Wetter steht, was man anziehen sollte, zum Beispiel „Mantel und Mütze, ab 15:00 Uhr Schirm“. `kleidung()` nimmt die gefühlte Temperatur der gezeigten Stunde und schaut zwölf Stunden voraus, ob es regnet oder der UV-Index 3 erreicht. Die Menschen im Bild richten sich nach denselben Werten. Ein Test prüft, dass die Zeile genau dann einen Mantel nennt, wenn im Bild alle einen tragen.

## Die Landschaft am See

- **Boden:** Ein Netz aus Ringen um die Kamera, vorne eng, hinten weit. Jeder Punkt kennt zwei Höhen, Hügelland und Hochgebirge. Bei Schnee gleitet er von der einen zur anderen.
- **Spiegelung:** Die Szene wird zweimal gezeichnet, einmal von einer Kamera unter dem Wasser. Dieses zweite Bild liegt auf dem See und wird von den Wellen verzerrt.
- **Regen und Schnee:** Ein paar Tausend Tropfen fallen nur in einem Kasten um die Kamera. Wer unten herausfällt, kommt oben wieder herein.
- **Fischauge:** Die Kamera nimmt ein sehr weites Bild auf. Danach staucht `linse.ts` den Rand zusammen, dadurch biegt sich der Horizont.
- **Blitze:** Im Abstand von vier bis zehn Sekunden, denn schnelles Flackern kann bei manchen Menschen Anfälle auslösen. Wer weniger Bewegung eingestellt hat, sieht keine.

## Die Wolken

Eine Wolke hat keine Oberfläche. Für jeden Bildpunkt geht der Shader deshalb in kleinen Schritten durch die Wolkenschicht und fragt überall: Wie dicht ist es hier, und wie viel Sonnenlicht kommt an? Das heißt Raymarching. Wo Wolken sind, bestimmt ein Würfel aus Zufallswerten, die weich ineinander übergehen.

Das ist der teuerste Teil. Darum werden die Wolken nur in halber Breite und Höhe gerechnet, also mit einem Viertel der Bildpunkte. Weil sie weich sind, fällt das kaum auf.

## Der Globus

Das Skript holt für jedes halbe Grad der Erde Wolken, Temperatur, Niederschlag und Wind. Das sind 720 mal 361, also rund 260.000 Punkte je Wert. Es versteckt sie in den Farben von PNG-Bildern: Rot sind zum Beispiel die Wolken, Grün der Niederschlag. So sind sie klein, und die Grafikkarte kann sie direkt lesen.

Davon speichert das Skript sechs Zeitpunkte im Abstand von drei Stunden, von kurz vor jetzt bis mindestens zwölf Stunden voraus. Die Seite lädt nur den, der am nächsten an der Uhrzeit liegt, also höchstens anderthalb Stunden daneben. Bleibt sie offen, sieht sie alle fünf Minuten nach und wechselt von selbst zur nächsten Karte. Fallen ein paar Läufe bei GitHub aus, stimmt der Globus deshalb trotzdem.

- **Wind:** Bis zu 5.200 Punkte treiben mit dem echten Wind und ziehen eine Spur. Nach höchstens vier Sekunden starten sie woanders, sonst sammeln sie sich alle an denselben Stellen.
- **Temperatur:** Farbe und Zahl zeigen dasselbe. Um 0 Grad ist die Karte dunkel, zur Kälte hin wird sie blau, zur Wärme hin orange und rot. Die Zahlen liest das Programm aus derselben Datei wie die Farben.
- **Schilder:** Namen und Gradzahlen sind normaler Text über dem Bild. Die Zahl an einer Stadt kommt aus ihrer eigenen Vorhersage, damit unten dieselbe steht. Die Zahlen auf der Fläche kommen aus der Weltkarte, die gröber ist. Für jedes Schild wird berechnet, wo sein Ort gerade liegt. Passt ein Name nicht rechts neben seinen Punkt, rückt er auf die linke Seite. Überdecken sich zwei auch dann noch, bleibt nur das wichtigere.
- **Länder:** Das Land unter der Maus leuchtet, links steht sein Wetter. Die Werte sind der Durchschnitt aus vielen Punkten, die gleichmäßig im Land verteilt sind. Russland, Kanada, die USA, China, Brasilien und Australien sind in West, Zentral und Ost geteilt, denn ein Mittelwert von Moskau bis Wladiwostok sagt nichts aus. Alaska und Hawaii zählen einzeln.
- **Gerade auf der Welt:** Drei Zeilen sagen, wo gerade etwas passiert, zum Beispiel „In Sapporo schneit es“. Ein Klick fliegt hin. Das Wetterskript schreibt dafür `ueberblick.json`, eine kleine Datei mit Wettercode, Temperatur und Wind aller 420 Städte für 24 Stunden. `waehleEreignisse()` nimmt daraus ein besonderes Wetter, einen Ort, an dem die Sonne gerade auf- oder untergeht, und die heißeste oder kälteste Stadt. Den Sonnenstand rechnet die Seite selbst aus. Weil die Auswahl an der Uhrzeit hängt, kommt jede Stunde etwas anderes, und alle Besucher sehen dasselbe. In schmalen Fenstern steht nur eine Zeile da und wechselt alle sechs Sekunden.
- **Suche:** Sie findet Städte auch ohne Umlaute, auf Englisch, über das Land oder das Wahrzeichen. „Munchen“, „Tokyo“ und „Big Ben“ funktionieren alle, auch „LA“, „Mallorca“ oder „Machu Picchu“. Dafür vergleicht `sucheStaedte()` Texte ohne Akzente und sortiert nach dem besten Treffer.
- **Fenstergröße:** Die Anordnung richtet sich nach Breite und Höhe des Fensters, nicht nach dem Gerät. Ist es schmal oder niedrig, gibt es ein Diagramm statt drei, sehr niedrig keines. So bleiben Unwetterwarnung und Stunden immer sichtbar. Die Grenzen stehen als `@media` in `src/wetter.css`.
- **Handy:** Zuerst sind nur Bild, Wetter und Stunden zu sehen. Diagramme, Kartenebenen und der volle Text einer Warnung öffnen sich auf Antippen. Sie fahren weich auf: Die Höhe des Fachs wächst, und der Knopf „Ebenen“ fährt oben auf seinem Fach mit.
- **Bild hinter Safaris Leisten:** Auf iPhones liegen Adressleiste und Menü durchsichtig über der Seite. Fest verankerte Flächen schneidet Safari dort ab. Deshalb ist die Seite auf iPhones oben und unten 130 Pixel höher als der Bildschirm, und `src/randlos.ts` hält sie in der Mitte. Der Blickwinkel der Kamera wächst mit, damit im sichtbaren Teil alles gleich groß bleibt.
- **Mein Standort:** Open-Meteo kennt das Wetter für jeden Punkt der Erde, Landschaften gibt es aber nur für 420 Städte. Deshalb kommt das Wetter vom eigenen Standort und das Bild von der nächsten Stadt, mit Angabe der Entfernung. `src/daten/standort.ts` rundet den Punkt auf 0,05 Grad, bevor er den Browser verlässt, und sucht die nächste Stadt über die Entfernung auf der Erdkugel.
- **Direkte Links:** In einer Stadt steht ihr Name in der Adresse, zum Beispiel `#los-angeles`. Wer den Link öffnet, landet gleich dort. „Zurück“ im Browser führt zum Globus oder in die Stadt davor. Der Teil hinter `#` bleibt im Browser, kein Server erfährt die Stadt aus dem Link. Der eigene Standort kommt nie in die Adresse.
- **Logo:** Der Planet steht still, „GLBES“ dreht sich als Ring darum. Es steht neben dem Menüknopf, und der Titel darunter ist genau so breit wie beide zusammen. Es ist kein Video. `src/logo.ts` rechnet für jeden Punkt der Buchstaben aus, wo er auf dem Ring liegt und wie groß er aus dieser Entfernung wirkt. Vor dem Planeten kehrt der Zeichenmodus `xor` die Farbe um. Die Umrisse stehen in `src/logowort.ts`, deshalb muss keine Schrift geladen sein. Das Tab-Symbol zeigt nur Planet und Band, denn Buchstaben wären dort zu klein.
- **Vorschau beim Verschicken:** WhatsApp und LinkedIn zeigen zu jedem Link dasselbe Bild, `public/vorschau.jpg`. Es ist ein echtes Bild aus der Seite. Ein eigenes je Stadt geht nicht, weil diese Dienste den Teil hinter `#` nicht sehen.
- **Schwung:** Beim Ziehen misst `src/steuerung.ts` das Tempo der letzten Zehntelsekunde. Nach dem Loslassen dreht sich der Globus damit weiter und wird langsam langsamer, auf schnellen und langsamen Rechnern gleich weit. Antippen hält ihn an. Wer weniger Bewegung eingestellt hat, sieht keinen Schwung.
- **Mausrad oder Touchpad:** Das Mausrad zoomt, zwei Finger auf dem Touchpad drehen. Der Browser verrät nicht, womit gerollt wird. Ein Mausrad springt aber in festen Stufen, Finger gleiten in kleinen Schritten, und daran erkennt `Rollart` den Unterschied. Bei Mäusen mit stufenlosem Rad kann das danebenliegen.
- **Landen:** Die Suche, ein Klick auf eine Stadt oder weites Hineinzoomen startet den Flug nach unten.
- **Tag und Nacht:** Berechnet aus Datum und Uhrzeit, über welchem Ort die Sonne senkrecht steht.
- **Ländername:** Vom geklickten Punkt geht ein gedachter Strahl nach Osten. Kreuzt er die Grenze eines Landes ungerade oft, liegt der Punkt darin.
- **Übergang:** Boden und Globus sind zwei getrennte Szenen. Gewechselt wird mitten in den Wolken, wenn alles weiß ist.

## Warum der Start schnell ist

Auf meinem Rechner dauerte es früher etwa sechs Sekunden, bis der Globus da war. Jetzt sind es ein bis zwei. Das Netz war nicht schuld: Fast vier Sekunden lang übersetzte die Grafikkarte die Shader der Stadtlandschaft, die am Anfang noch niemand sieht. So lange stand die Seite still.

- **Erst der Globus:** Die Landschaft wird erst gebaut, wenn der Globus zu sehen ist, und in kleinen Schritten. Wer sofort losfliegt, bleibt einen Moment länger in den Wolken.
- **Übersetzen im Hintergrund:** `src/szene/uebersetzen.ts` gibt der Grafikkarte alle Shader auf einmal und wartet, ohne die Seite anzuhalten. In einer Stadt kommt zuerst dran, was dort zu sehen ist.
- **Keine Fehlersuche im Betrieb:** three.js prüft sonst jeden Shader einzeln auf Tippfehler. Das passiert jetzt nur noch beim Entwickeln.
- **Früher laden:** Die Wetterkarten sind schon unterwegs, während der Rest noch gebaut wird.

**Wenn beim Veröffentlichen eine Datei fehlt:** Jede Version hat eigene Dateinamen. Schaltet Vercel um, passt die Seite manchmal für ein paar Sekunden nicht zu ihren Dateien und erschien dann ohne Gestaltung. `public/nachladen.js` bemerkt das, lässt den Bildschirm dunkel und lädt bis zu viermal neu. Der Zähler dafür hängt am Verlaufseintrag, gespeichert wird nichts. Vercel hat einen eigenen Schutz dafür, der kostet aber Geld.

## Zwölf Sprachen

Die Seite gibt es auf Deutsch, Englisch, Spanisch, Französisch, Portugiesisch, Türkisch, Russisch, Arabisch, Hindi, Chinesisch, Japanisch und Koreanisch. `src/sprache.ts` entscheidet einmal beim Laden: Zuerst zählt die eigene Wahl aus dem Menü, dann die Liste der Sprachen, die der Browser meistens vom System übernimmt. Passt keine davon, ist die Seite englisch.

Deutsch und Englisch stehen direkt an ihrer Stelle: im Code als `t("Jetzt", "Now")`, in `index.html` als `data-en`. Der englische Text ist zugleich das Stichwort für die Wörterbücher in `src/sprachen/`. Jede andere Sprache ist dort eine eigene Datei, und der Browser lädt nur die eine, die er braucht. Platzhalter wie `{0} aus {1}` lassen jeder Sprache ihre eigene Wortstellung: Auf Japanisch steht die Windrichtung vor der Geschwindigkeit. Ein Test prüft, dass in keiner Sprache ein Text fehlt.

Die Namen der Städte kommen aus Wikidata, die der Länder aus Unicode CLDR, beide sind frei nutzbar. Uhrzeiten und Zahlen formatiert der Browser passend zur Sprache (`Intl`). Im Programm selbst heißen Städte und Länder weiter deutsch, denn danach sind Dateien und Baupläne benannt. Die Zeile „Im Bild“ mit dem Wahrzeichen gibt es nur auf Deutsch und Englisch, ebenso Datenschutz, Lizenzen und Impressum.

Die Wetterwarnungen übersetze ich nicht selbst: Der Deutsche Wetterdienst liefert eine englische Fassung mit, die alle Sprachen außer Deutsch zeigen. Beim Umschalten merkt sich der Browser die Wahl (`localStorage`, in `src/gemerkt.ts`) und lädt die Seite neu. Das ist einfacher und sicherer, als jeden Text im laufenden Betrieb auszutauschen. Datenschutz, Lizenzen und Impressum kommen ohne JavaScript aus und liegen deshalb als eigene Seiten unter `en/`.

Die Daten sind immer in °C, Metern pro Sekunde und Millimetern gespeichert. `src/einheiten.ts` rechnet sie erst für die Anzeige um. °F, mph, Inch und Meilen gibt es von selbst nur, wenn Browsersprache und Zeitzone nach USA aussehen. Die Sprache allein reicht nicht, denn „en-US“ ist auf der ganzen Welt die Voreinstellung vieler Browser. Die Wetterwarnungen bleiben im Wortlaut und damit in km/h.

## Sicherheit

Die Seite hat keine Anmeldung, keine Datenbank, keine Formulare und keine Geheimnisse im Code. Was ein Angreifer nicht findet, kann er nicht stehlen. Geschützt werden deshalb vor allem diese Stellen:

| Gefahr | Schutz |
|---|---|
| Fremder Code läuft auf der Seite | Eine Content Security Policy in `vercel.json`. Der Browser führt nur Dateien der eigenen Seite aus und spricht nur mit ihr und Open-Meteo. |
| Die Seite steckt unsichtbar in einer anderen | Einbetten darf sie nur der Portfolio-Hub (`frame-ancestors`). |
| Ein Wetterdienst liefert Unsinn | `src/daten/pruefung.ts` prüft Typen, Wertebereiche und Größen. Passt etwas nicht, bricht der Lauf ab und das letzte gute Wetter bleibt online. |
| Ein Paket wird gekapert | Pakete dürfen beim Installieren keine Skripte ausführen (`.npmrc`). Dependabot schlägt neue Versionen erst nach sieben Tagen vor, Sicherheitsupdates sofort. |
| Eine GitHub Action wird gekapert | Jede Action steht mit genauer Prüfsumme im Ablauf und hat nur die Rechte, die sie braucht. |
| Zu viele Abrufe verbrauchen das kostenlose Kontingent | Vercel behält Wetterdateien zehn Minuten, statt sie jedes Mal bei GitHub zu holen. |

`npm run preview` schickt dieselben Schutz-Header wie die echte Seite. So fällt schon vor dem Hochladen auf, wenn die Policy etwas Eigenes blockiert.

Die Adresse `info@glbes.com` ist kein eigenes Postfach. Im DNS der Domain steht, dass ImprovMX ihre Mails annimmt (MX), und der Dienst leitet sie weiter. Das ist kostenlos und braucht keinen eigenen Server. Die Domain verschickt selbst keine Mails, deshalb weist der DMARC-Eintrag gefälschte Absender ab.

Welche Daten beim Besuch anfallen, steht unter `datenschutz/index.html` und auf Englisch unter `en/privacy/index.html`. Die Seite kommt ohne JavaScript aus. Ein Test vergleicht sie mit der Content Security Policy: Kommt ein neuer Dienst dazu, den der Browser fragen darf, muss er auch dort stehen.

Das Impressum steht unter `impressum/index.html`, aber ohne Anschrift, denn der Code ist öffentlich und Git vergisst nichts. Die Anschrift liegt als Umgebungsvariable `IMPRESSUM_ANSCHRIFT` in den Einstellungen bei Vercel, zum Beispiel `Musterweg 1, 12345 Musterstadt`. Beim Bauen setzt `skripte/impressum.ts` sie ein. Fehlt sie, wie auf dem eigenen Rechner, entstehen weder die Seite noch die Links dorthin. Nach einer Änderung muss Vercel neu bauen. Öffentlich sichtbar ist die Anschrift auf der Seite trotzdem, Suchmaschinen werden nur gebeten, sie nicht aufzunehmen.

„GLBES unterstützen“ im Menü ist ein einfacher Link zu Ko-fi. Die Seite lädt nichts von dort, deshalb erfährt Ko-fi erst beim Klick etwas über den Besucher, und die Content Security Policy musste sich nicht ändern.

## Arbeiten mit Branches

`main` ist immer die Version, die online ist. Direkt darauf wird nicht gearbeitet:

1. Für jede Änderung gibt es einen eigenen Branch, benannt nach Art und Thema, zum Beispiel `sicherheit/schutz-header`, `funktion/neue-stadt` oder `fehler/wolken`.
2. Daraus wird ein Pull Request. GitHub prüft Stil, Typen, Tests und den Bau der Seite. Vercel baut eine Vorschau zum Ansehen.
3. Erst wenn die Prüfung grün ist, lässt GitHub das Zusammenführen zu. Danach ist die Änderung live und der Branch wird gelöscht.

## Entscheidungen

- **Dateien statt Datenbank:** Die gespeicherten Daten ändern sich alle drei Stunden und sind für alle gleich. Dateien reichen dafür.
- **Skript statt Abfrage im Browser:** Fällt eine Quelle aus, läuft die Seite weiter. Außerdem erfahren die Quellen nichts über die Besucher.
- **Seite und Wetter getrennt:** Der Code ändert sich selten, das Wetter oft. Deshalb baut Vercel nur bei neuem Code. Klappt ein Abruf nicht, bleibt das letzte Wetter stehen.
- **Eine Datei je Stadt:** Der Browser lädt nur die Vorhersage, die er zeigt.
- **Keine Besucherzählung:** Das Zählskript von Vercel las bei jedem Start den Speicher des Browsers. Dafür kann nach § 25 TDDDG eine Einwilligung nötig sein. Deshalb habe ich es entfernt, statt ein Cookie-Banner einzubauen.
- **Bild passt sich an:** Wird es ruckelig, rechnet die Seite mit weniger Bildpunkten.
- **Eigenes Projekt:** GLBES war zuerst ein Teil des Energie-Dashboards. Er wurde so groß, dass er jetzt für sich steht.

## Mögliche Fragen im Gespräch

**Warum fragt die Seite nicht alles live ab?**
Dann würde jeder Besucher Hunderte Anfragen auslösen, und das Gratislimit wäre schnell weg. Deshalb liegt für alle Städte eine gespeicherte Vorhersage bereit. Live gefragt wird nur für die eine Stadt, die man gerade ansieht, und nur, wenn ihre Daten älter als 30 Minuten sind.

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
420 Städte wären sehr viele Megabyte zum Laden, und bei jedem Modell müsste ich die Lizenz prüfen. Die Baupläne sind nur Text und wiegen zusammen weniger als ein paar Fotos.

**Warum zeigt der Globus manchmal ein Grad mehr als die Stadt?**
Der Globus nutzt ein amerikanisches Modell mit einem Wert alle halbe Grad, das sind bis zu 55 Kilometer. Die Vorhersage der Stadt kommt von Open-Meteo und ist feiner.

**Warum hast du das Format GRIB selbst gelesen?**
Die fertigen Programme dafür sind groß und müssen installiert werden. Gebraucht werden nur drei Packarten, dafür reichen gut hundert Zeilen. Ein Test baut eine winzige Datei und prüft, dass die richtigen Zahlen herauskommen.

**Was hast du an der 3D-Szene selbst gemacht und was macht three.js?**
three.js spricht mit der Grafikkarte, verwaltet die Kamera und liefert das Überstrahlen. Die Städte, die Menschen, der Himmel, die Wolken, das Licht und der Globus stehen in diesem Projekt.

## Zum Üben

1. Füge in `staedte.ts` deine Stadt hinzu, baue ihr in der Datei ihrer Weltgegend ein Wahrzeichen und führe `npm run wetter` aus. Welcher Test sagt dir, wenn etwas fehlt?
2. Ändere in `lage.ts` die Schneehöhe, ab der alles weiß wird. Welcher Test prüft das?
3. Stelle in `verkehr.ts` die Ampel um. Welcher Test merkt, wenn dadurch ein Auto in einen Fußgänger fährt?
