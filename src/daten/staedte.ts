import type { Wetterort } from "./orte.ts";

/**
 * Alle Städte der Welt außer den deutschen, nach Ländern. Die erste Stadt eines Landes ist auf dem Globus die wichtigste.
 * Aufbau: `Land | Zeitzone: Stadt breite laenge; Stadt breite laenge Zeitzone`. Das Land heißt wie in `laender.json`.
 */
const tabelle = `
Vereinigtes Königreich | Europe/London: London 51.51 -0.13; Edinburgh 55.95 -3.19; Liverpool 53.41 -2.98; Belfast 54.6 -5.93
Irland | Europe/Dublin: Dublin 53.35 -6.26
Frankreich | Europe/Paris: Paris 48.86 2.35; Marseille 43.3 5.37; Lyon 45.76 4.83; Bordeaux 44.84 -0.57; Nizza 43.7 7.26; Straßburg 48.58 7.75; Ajaccio 41.92 8.74
Spanien | Europe/Madrid: Madrid 40.42 -3.7; Barcelona 41.39 2.17; Sevilla 37.39 -5.99; Valencia 39.47 -0.38; Bilbao 43.26 -2.93; Granada 37.18 -3.6; Palma de Mallorca 39.57 2.65; Santa Cruz de Tenerife 28.46 -16.26 Atlantic/Canary
Portugal | Europe/Lisbon: Lissabon 38.72 -9.14; Porto 41.15 -8.61
Italien | Europe/Rome: Rom 41.9 12.5; Mailand 45.46 9.19; Venedig 45.44 12.33; Florenz 43.77 11.26; Neapel 40.85 14.27; Pisa 43.72 10.4; Turin 45.07 7.69; Palermo 38.12 13.36
Vatikanstadt | Europe/Rome: Vatikanstadt 41.902 12.453
San Marino | Europe/San_Marino: San Marino 43.94 12.45
Monaco | Europe/Monaco: Monaco 43.74 7.42
Andorra | Europe/Andorra: Andorra la Vella 42.51 1.52
Liechtenstein | Europe/Vaduz: Vaduz 47.14 9.52
Malta | Europe/Malta: Valletta 35.9 14.51
Luxemburg | Europe/Luxembourg: Luxemburg 49.61 6.13
Belgien | Europe/Brussels: Brüssel 50.85 4.35; Brügge 51.21 3.22
Niederlande | Europe/Amsterdam: Amsterdam 52.37 4.9; Rotterdam 51.92 4.48
Schweiz | Europe/Zurich: Zürich 47.37 8.54; Genf 46.2 6.14; Bern 46.95 7.45; Luzern 47.05 8.31
Österreich | Europe/Vienna: Wien 48.21 16.37; Salzburg 47.8 13.05; Innsbruck 47.27 11.39; Graz 47.07 15.44
Tschechien | Europe/Prague: Prag 50.08 14.44
Polen | Europe/Warsaw: Warschau 52.23 21.01; Krakau 50.06 19.94; Danzig 54.35 18.65
Ungarn | Europe/Budapest: Budapest 47.5 19.04
Slowakei | Europe/Bratislava: Bratislava 48.15 17.11
Slowenien | Europe/Ljubljana: Ljubljana 46.05 14.51
Kroatien | Europe/Zagreb: Zagreb 45.81 15.98; Dubrovnik 42.65 18.09
Bosnien und Herzegowina | Europe/Sarajevo: Sarajevo 43.86 18.41; Mostar 43.34 17.81
Serbien | Europe/Belgrade: Belgrad 44.79 20.45
Montenegro | Europe/Podgorica: Podgorica 42.44 19.26
Kosovo | Europe/Belgrade: Pristina 42.66 21.17
Nordmazedonien | Europe/Skopje: Skopje 42 21.43
Albanien | Europe/Tirane: Tirana 41.33 19.82
Bulgarien | Europe/Sofia: Sofia 42.7 23.32
Rumänien | Europe/Bucharest: Bukarest 44.43 26.1
Moldawien | Europe/Chisinau: Chișinău 47.01 28.86
Ukraine | Europe/Kyiv: Kyjiw 50.45 30.52; Odesa 46.48 30.73
Belarus | Europe/Minsk: Minsk 53.9 27.56
Litauen | Europe/Vilnius: Vilnius 54.69 25.28
Lettland | Europe/Riga: Riga 56.95 24.11
Estland | Europe/Tallinn: Tallinn 59.44 24.75
Finnland | Europe/Helsinki: Helsinki 60.17 24.94
Norwegen | Europe/Oslo: Oslo 59.91 10.75; Bergen 60.39 5.32
Schweden | Europe/Stockholm: Stockholm 59.33 18.07; Malmö 55.6 13
Dänemark | Europe/Copenhagen: Kopenhagen 55.68 12.57
Island | Atlantic/Reykjavik: Reykjavík 64.14 -21.93
Färöer | Atlantic/Faroe: Tórshavn 62.01 -6.77
Grönland | America/Nuuk: Nuuk 64.18 -51.72
Griechenland | Europe/Athens: Athen 37.98 23.73; Thessaloniki 40.63 22.95; Santorin 36.42 25.43
Zypern | Asia/Nicosia: Nikosia 35.16 33.36
Russland | Europe/Moscow: Moskau 55.76 37.62; Sankt Petersburg 59.94 30.32; Kasan 55.8 49.11; Wolgograd 48.74 44.54 Europe/Volgograd; Jekaterinburg 56.84 60.61 Asia/Yekaterinburg; Nowosibirsk 55.03 82.92 Asia/Novosibirsk; Jakutsk 62.03 129.73 Asia/Yakutsk; Wladiwostok 43.12 131.89 Asia/Vladivostok
Türkei | Europe/Istanbul: Istanbul 41.01 28.98; Ankara 39.93 32.86; Izmir 38.42 27.14; Antalya 36.89 30.71; Konya 37.87 32.5; Trabzon 41 39.72; Nevşehir 38.63 34.71
Georgien | Asia/Tbilisi: Tiflis 41.69 44.81
Armenien | Asia/Yerevan: Eriwan 40.18 44.51
Aserbaidschan | Asia/Baku: Baku 40.38 49.85
Israel | Asia/Jerusalem: Tel Aviv 32.08 34.78; Jerusalem 31.78 35.2
Palästina | Asia/Hebron: Bethlehem 31.7 35.2
Libanon | Asia/Beirut: Beirut 33.89 35.5
Syrien | Asia/Damascus: Damaskus 33.51 36.29
Jordanien | Asia/Amman: Amman 31.95 35.93; Petra 30.32 35.48
Irak | Asia/Baghdad: Bagdad 33.31 44.37
Iran | Asia/Tehran: Teheran 35.69 51.39; Isfahan 32.65 51.67
Saudi-Arabien | Asia/Riyadh: Riad 24.71 46.68; Mekka 21.42 39.83; Dschidda 21.54 39.18
Jemen | Asia/Aden: Sanaa 15.35 44.21
Oman | Asia/Muscat: Maskat 23.59 58.41
Vereinigte Arabische Emirate | Asia/Dubai: Dubai 25.2 55.27; Abu Dhabi 24.45 54.38
Katar | Asia/Qatar: Doha 25.29 51.53
Bahrain | Asia/Bahrain: Manama 26.23 50.58
Kuwait | Asia/Kuwait: Kuwait-Stadt 29.38 47.98
Afghanistan | Asia/Kabul: Kabul 34.53 69.17
Pakistan | Asia/Karachi: Karatschi 24.86 67.01; Lahore 31.55 74.34; Islamabad 33.69 73.05
Indien | Asia/Kolkata: Mumbai 18.93 72.83; Delhi 28.61 77.21; Agra 27.18 78.01; Jaipur 26.92 75.82; Kolkata 22.57 88.36; Chennai 13.08 80.27; Bengaluru 12.97 77.59; Hyderabad 17.39 78.49; Varanasi 25.32 83.01; Amritsar 31.63 74.87; Kochi 9.93 76.27
Nepal | Asia/Kathmandu: Kathmandu 27.72 85.32
Bhutan | Asia/Thimphu: Thimphu 27.47 89.64
Bangladesch | Asia/Dhaka: Dhaka 23.81 90.41
Sri Lanka | Asia/Colombo: Colombo 6.93 79.86; Sigiriya 7.96 80.76
Malediven | Indian/Maldives: Malé 4.18 73.51
Myanmar | Asia/Yangon: Rangun 16.84 96.17; Bagan 21.17 94.86
Thailand | Asia/Bangkok: Bangkok 13.75 100.5; Chiang Mai 18.79 98.98; Phuket 7.89 98.4
Laos | Asia/Vientiane: Vientiane 17.98 102.63
Kambodscha | Asia/Phnom_Penh: Phnom Penh 11.56 104.93; Siem Reap 13.36 103.86
Vietnam | Asia/Ho_Chi_Minh: Hanoi 21.03 105.85; Ho-Chi-Minh-Stadt 10.78 106.7; Da Nang 16.07 108.22
Malaysia | Asia/Kuala_Lumpur: Kuala Lumpur 3.14 101.69; George Town 5.41 100.33
Singapur | Asia/Singapore: Singapur 1.35 103.82
Indonesien | Asia/Jakarta: Jakarta -6.18 106.83; Yogyakarta -7.8 110.37; Denpasar -8.65 115.22 Asia/Makassar
Brunei | Asia/Brunei: Bandar Seri Begawan 4.89 114.94
Osttimor | Asia/Dili: Dili -8.56 125.57
Philippinen | Asia/Manila: Manila 14.6 120.98; Cebu 10.32 123.89
China | Asia/Shanghai: Peking 39.9 116.4; Shanghai 31.23 121.47; Guangzhou 23.13 113.26; Shenzhen 22.54 114.06; Chongqing 29.56 106.55; Chengdu 30.57 104.07; Xi’an 34.34 108.94; Wuhan 30.59 114.31; Hangzhou 30.27 120.15; Suzhou 31.3 120.58; Nanjing 32.06 118.8; Harbin 45.8 126.53; Guilin 25.27 110.29; Zhangjiajie 29.12 110.48; Dunhuang 40.14 94.66; Lhasa 29.65 91.14; Qinhuangdao 39.94 119.6; Sanya 18.25 109.51
Hongkong | Asia/Hong_Kong: Hongkong 22.31 114.17
Macao | Asia/Macau: Macau 22.19 113.54
Taiwan | Asia/Taipei: Taipeh 25.03 121.56; Kaohsiung 22.63 120.3
Mongolei | Asia/Ulaanbaatar: Ulaanbaatar 47.92 106.92
Nordkorea | Asia/Pyongyang: Pjöngjang 39.03 125.75
Südkorea | Asia/Seoul: Seoul 37.57 126.98; Busan 35.18 129.08
Japan | Asia/Tokyo: Tokio 35.68 139.69; Osaka 34.69 135.5; Kyoto 35.01 135.77; Hiroshima 34.39 132.45; Sapporo 43.06 141.35; Nagoya 35.18 136.9; Fujiyoshida 35.49 138.81; Fukuoka 33.59 130.4
Kasachstan | Asia/Almaty: Astana 51.17 71.43; Almaty 43.24 76.9
Usbekistan | Asia/Tashkent: Taschkent 41.3 69.24; Samarkand 39.65 66.96 Asia/Samarkand
Turkmenistan | Asia/Ashgabat: Aschgabat 37.94 58.38
Kirgisistan | Asia/Bishkek: Bischkek 42.87 74.59
Tadschikistan | Asia/Dushanbe: Duschanbe 38.56 68.78
Marokko | Africa/Casablanca: Casablanca 33.57 -7.59; Marrakesch 31.63 -7.99
Algerien | Africa/Algiers: Algier 36.75 3.06; Constantine 36.36 6.61
Tunesien | Africa/Tunis: Tunis 36.81 10.18
Libyen | Africa/Tripoli: Tripolis 32.89 13.19
Ägypten | Africa/Cairo: Kairo 30.04 31.24; Alexandria 31.2 29.92; Luxor 25.69 32.64
Sudan | Africa/Khartoum: Khartum 15.5 32.56
Südsudan | Africa/Juba: Juba 4.85 31.58
Äthiopien | Africa/Addis_Ababa: Addis Abeba 9.03 38.74; Lalibela 12.03 39.04
Eritrea | Africa/Asmara: Asmara 15.32 38.93
Dschibuti | Africa/Djibouti: Dschibuti 11.57 43.15
Somalia | Africa/Mogadishu: Mogadischu 2.04 45.34
Kenia | Africa/Nairobi: Nairobi -1.29 36.82; Mombasa -4.04 39.67
Uganda | Africa/Kampala: Kampala 0.32 32.58
Ruanda | Africa/Kigali: Kigali -1.95 30.06
Burundi | Africa/Bujumbura: Bujumbura -3.38 29.36
Tansania | Africa/Dar_es_Salaam: Daressalam -6.8 39.28; Arusha -3.37 36.68; Sansibar -6.16 39.2
Demokratische Republik Kongo | Africa/Kinshasa: Kinshasa -4.33 15.31; Goma -1.67 29.23 Africa/Lubumbashi
Republik Kongo | Africa/Brazzaville: Brazzaville -4.26 15.28
Gabun | Africa/Libreville: Libreville 0.42 9.47
Äquatorialguinea | Africa/Malabo: Malabo 3.75 8.78
Kamerun | Africa/Douala: Jaunde 3.87 11.52
Zentralafrikanische Republik | Africa/Bangui: Bangui 4.39 18.56
Tschad | Africa/Ndjamena: N’Djamena 12.13 15.06
Niger | Africa/Niamey: Niamey 13.51 2.11; Agadez 16.97 7.99
Nigeria | Africa/Lagos: Lagos 6.45 3.4; Abuja 9.06 7.49
Benin | Africa/Porto-Novo: Cotonou 6.37 2.42
Togo | Africa/Lome: Lomé 6.14 1.21
Ghana | Africa/Accra: Accra 5.55 -0.2
Burkina Faso | Africa/Ouagadougou: Ouagadougou 12.37 -1.52
Elfenbeinküste | Africa/Abidjan: Abidjan 5.34 -4.03; Yamoussoukro 6.81 -5.29
Liberia | Africa/Monrovia: Monrovia 6.31 -10.8
Sierra Leone | Africa/Freetown: Freetown 8.48 -13.23
Guinea | Africa/Conakry: Conakry 9.55 -13.67
Guinea-Bissau | Africa/Bissau: Bissau 11.86 -15.58
Gambia | Africa/Banjul: Banjul 13.45 -16.58
Senegal | Africa/Dakar: Dakar 14.72 -17.47
Mauretanien | Africa/Nouakchott: Nouakchott 18.08 -15.97
Mali | Africa/Bamako: Bamako 12.64 -8; Djenné 13.91 -4.56
Kap Verde | Atlantic/Cape_Verde: Praia 14.93 -23.51
São Tomé und Príncipe | Africa/Sao_Tome: São Tomé 0.34 6.73
Angola | Africa/Luanda: Luanda -8.84 13.23
Sambia | Africa/Lusaka: Lusaka -15.42 28.28
Simbabwe | Africa/Harare: Harare -17.83 31.05; Victoria Falls -17.93 25.84
Malawi | Africa/Blantyre: Lilongwe -13.97 33.79
Mosambik | Africa/Maputo: Maputo -25.97 32.57
Botswana | Africa/Gaborone: Gaborone -24.65 25.91
Namibia | Africa/Windhoek: Windhoek -22.57 17.08; Swakopmund -22.68 14.53
Südafrika | Africa/Johannesburg: Johannesburg -26.2 28.05; Kapstadt -33.92 18.42; Durban -29.86 31.02; Pretoria -25.75 28.19
Lesotho | Africa/Maseru: Maseru -29.31 27.48
Eswatini | Africa/Mbabane: Mbabane -26.31 31.14
Madagaskar | Indian/Antananarivo: Antananarivo -18.91 47.53; Morondava -20.28 44.28
Komoren | Indian/Comoro: Moroni -11.7 43.26
Seychellen | Indian/Mahe: Victoria -4.62 55.45
Mauritius | Indian/Mauritius: Port Louis -20.16 57.5
Vereinigte Staaten | America/New_York: New York 40.76 -73.98; Los Angeles 34.05 -118.24 America/Los_Angeles; Washington, D.C. 38.9 -77.04; Chicago 41.88 -87.63 America/Chicago; San Francisco 37.77 -122.42 America/Los_Angeles; Miami 25.78 -80.19; Las Vegas 36.17 -115.14 America/Los_Angeles; Seattle 47.61 -122.33 America/Los_Angeles; Boston 42.36 -71.06; Philadelphia 39.95 -75.16; Houston 29.76 -95.37 America/Chicago; Dallas 32.78 -96.8 America/Chicago; New Orleans 29.95 -90.07 America/Chicago; St. Louis 38.63 -90.2 America/Chicago; Denver 39.74 -104.99 America/Denver; Phoenix 33.45 -112.07 America/Phoenix; Detroit 42.33 -83.05 America/Detroit; Anchorage 61.22 -149.9 America/Anchorage; Honolulu 21.31 -157.86 Pacific/Honolulu
Kanada | America/Toronto: Toronto 43.65 -79.38; Montréal 45.5 -73.57; Vancouver 49.28 -123.12 America/Vancouver; Québec 46.81 -71.21; Ottawa 45.42 -75.7; Calgary 51.05 -114.07 America/Edmonton; Halifax 44.65 -63.58 America/Halifax
Mexiko | America/Mexico_City: Mexiko-Stadt 19.43 -99.13; Guadalajara 20.68 -103.35; Monterrey 25.67 -100.31 America/Monterrey; Mérida 20.97 -89.62 America/Merida
Guatemala | America/Guatemala: Guatemala-Stadt 14.63 -90.51; Antigua Guatemala 14.56 -90.73
Belize | America/Belize: Belize-Stadt 17.5 -88.2
Honduras | America/Tegucigalpa: Tegucigalpa 14.07 -87.19
El Salvador | America/El_Salvador: San Salvador 13.69 -89.22
Nicaragua | America/Managua: Managua 12.11 -86.24
Costa Rica | America/Costa_Rica: San José 9.93 -84.08
Panama | America/Panama: Panama-Stadt 8.98 -79.52
Kuba | America/Havana: Havanna 23.13 -82.38
Jamaika | America/Jamaica: Kingston 17.98 -76.79
Haiti | America/Port-au-Prince: Port-au-Prince 18.54 -72.34
Dominikanische Republik | America/Santo_Domingo: Santo Domingo 18.48 -69.93
Puerto Rico | America/Puerto_Rico: San Juan 18.45 -66.09
Bahamas | America/Nassau: Nassau 25.05 -77.35
Barbados | America/Barbados: Bridgetown 13.1 -59.61
Trinidad und Tobago | America/Port_of_Spain: Port of Spain 10.66 -61.51
Antigua und Barbuda | America/Antigua: Saint John’s 17.12 -61.84
Dominica | America/Dominica: Roseau 15.3 -61.38
Grenada | America/Grenada: Saint George’s 12.05 -61.75
St. Kitts und Nevis | America/St_Kitts: Basseterre 17.3 -62.72
St. Lucia | America/St_Lucia: Castries 14.01 -60.99
St. Vincent und die Grenadinen | America/St_Vincent: Kingstown 13.16 -61.22
Curaçao | America/Curacao: Willemstad 12.11 -68.93
Kolumbien | America/Bogota: Bogotá 4.6 -74.08; Medellín 6.25 -75.56; Cartagena 10.42 -75.54
Venezuela | America/Caracas: Caracas 10.5 -66.9
Guyana | America/Guyana: Georgetown 6.8 -58.16
Suriname | America/Paramaribo: Paramaribo 5.83 -55.17
Ecuador | America/Guayaquil: Quito -0.22 -78.51; Guayaquil -2.18 -79.88
Peru | America/Lima: Lima -12.05 -77.04; Cusco -13.52 -71.97; Arequipa -16.4 -71.54
Bolivien | America/La_Paz: La Paz -16.5 -68.15; Uyuni -20.46 -66.83
Chile | America/Santiago: Santiago de Chile -33.45 -70.65; Valparaíso -33.05 -71.61; Punta Arenas -53.16 -70.91 America/Punta_Arenas
Argentinien | America/Argentina/Buenos_Aires: Buenos Aires -34.6 -58.38; Córdoba -31.42 -64.18 America/Argentina/Cordoba; Mendoza -32.89 -68.84 America/Argentina/Mendoza; Puerto Iguazú -25.6 -54.57; Ushuaia -54.8 -68.3 America/Argentina/Ushuaia
Uruguay | America/Montevideo: Montevideo -34.9 -56.19
Paraguay | America/Asuncion: Asunción -25.28 -57.64
Brasilien | America/Sao_Paulo: São Paulo -23.55 -46.63; Rio de Janeiro -22.91 -43.17; Brasília -15.79 -47.88; Salvador da Bahia -12.97 -38.5 America/Bahia; Belo Horizonte -19.92 -43.94; Curitiba -25.43 -49.27; Manaus -3.13 -60.02 America/Manaus; Recife -8.05 -34.9 America/Recife; Fortaleza -3.73 -38.52 America/Fortaleza
Australien | Australia/Sydney: Sydney -33.87 151.21; Melbourne -37.81 144.96 Australia/Melbourne; Brisbane -27.47 153.03 Australia/Brisbane; Perth -31.95 115.86 Australia/Perth; Adelaide -34.93 138.6 Australia/Adelaide; Canberra -35.31 149.12; Hobart -42.88 147.33 Australia/Hobart; Darwin -12.46 130.84 Australia/Darwin; Cairns -16.92 145.77 Australia/Brisbane; Alice Springs -23.7 133.88 Australia/Darwin
Neuseeland | Pacific/Auckland: Auckland -36.85 174.76; Wellington -41.29 174.78; Christchurch -43.53 172.64; Queenstown -45.03 168.66
Papua-Neuguinea | Pacific/Port_Moresby: Port Moresby -9.44 147.18
Fidschi | Pacific/Fiji: Suva -18.14 178.44
Salomonen | Pacific/Guadalcanal: Honiara -9.43 159.95
Vanuatu | Pacific/Efate: Port Vila -17.74 168.31
Samoa | Pacific/Apia: Apia -13.83 -171.77
Tonga | Pacific/Tongatapu: Nukuʻalofa -21.14 -175.2
Kiribati | Pacific/Tarawa: Tarawa 1.45 173.04
Marshallinseln | Pacific/Majuro: Majuro 7.09 171.38
Mikronesien | Pacific/Pohnpei: Palikir 6.92 158.16
Palau | Pacific/Palau: Koror 7.34 134.48
Nauru | Pacific/Nauru: Yaren -0.55 166.92
Französisch-Polynesien | Pacific/Tahiti: Papeete -17.54 -149.57
Neukaledonien | Pacific/Noumea: Nouméa -22.27 166.45
`;

export const weltstaedte: Wetterort[] = tabelle.trim().split("\n").flatMap((zeile) => {
  const [, land, zone, liste] = zeile.match(/^(.+?) \| (.+?): (.+)$/)!;
  return liste.split("; ").map((eintrag) => {
    const [, name, breite, laenge, eigene] = eintrag.match(/^(.+?) (-?[\d.]+) (-?[\d.]+)(?: (\S+))?$/)!;
    return { name, breite: Number(breite), laenge: Number(laenge), land, zone: eigene ?? zone };
  });
});
