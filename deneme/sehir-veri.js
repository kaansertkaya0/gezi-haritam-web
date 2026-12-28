// Aramada şehirden ülkeye: ÜLKE:Türkçe|English|başka yazılış,... Tek ad varsa iki dilde aynıdır. Burada olmayan başkentler bilgi.json'dan gelir. Yalnız coğrafi ad, kaynak gerekmez.
const SehirVeri = (() => {
  const V = `TR:İstanbul|Istanbul,Ankara,İzmir|Izmir,Antalya,Bodrum,Marmaris,Fethiye,Alanya,Kapadokya|Cappadocia,Göreme|Goreme,Pamukkale,Efes|Ephesus,Trabzon,Bursa,Konya,Gaziantep,Şanlıurfa|Sanliurfa,Kaş|Kas,Çeşme|Cesme,Kuşadası|Kusadasi,Dalaman
FR:Paris,Nice,Lyon,Marsilya|Marseille,Bordeaux,Strazburg|Strasbourg,Cannes,Toulouse,Lille
IT:Roma|Rome,Milano|Milan,Venedik|Venice,Floransa|Florence|Firenze,Napoli|Naples,Bologna,Torino|Turin,Verona,Pisa,Palermo,Bari,Amalfi,Como,Sicilya|Sicily,Sardinya|Sardinia
ES:Madrid,Barselona|Barcelona,Sevilla|Seville,Valencia,Granada,Malaga|Málaga,Bilbao,Kordoba|Cordoba|Córdoba,Mayorka|Mallorca|Majorca,İbiza|Ibiza,Tenerife,San Sebastian
PT:Lizbon|Lisbon,Porto,Faro,Madeira
GB:Londra|London,Edinburgh,Manchester,Liverpool,Oxford,Cambridge,Bath,Glasgow,İngiltere|England,İskoçya|Scotland,Galler|Wales,Kuzey İrlanda|Northern Ireland
IE:Dublin,Galway,Cork
DE:Berlin,Münih|Munich|München,Frankfurt,Hamburg,Köln|Cologne,Düsseldorf|Dusseldorf,Stuttgart,Dresden,Nürnberg|Nuremberg,Heidelberg
AT:Viyana|Vienna|Wien,Salzburg,Innsbruck,Hallstatt
CH:Zürih|Zurich|Zürich,Cenevre|Geneva,Basel,Bern,Luzern|Lucerne,Interlaken
NL:Amsterdam,Rotterdam,Lahey|The Hague,Utrecht,Eindhoven
BE:Brüksel|Brussels,Brugge|Bruges,Gent|Ghent,Anvers|Antwerp
LU:Lüksemburg|Luxembourg
GR:Atina|Athens,Selanik|Thessaloniki,Santorini,Mikonos|Mykonos,Rodos|Rhodes,Girit|Crete,Korfu|Corfu,Midilli|Lesbos,Sakız|Chios,Kos|Kos|İstanköy,Samos|Samos|Sisam
CY:Lefkoşa|Nicosia,Larnaka|Larnaca,Limasol|Limassol,Girne|Kyrenia
CZ:Prag|Prague,Brno,Karlovy Vary
HU:Budapeşte|Budapest
PL:Varşova|Warsaw,Krakov|Krakow|Kraków,Gdansk|Gdansk|Gdańsk,Wroclaw|Wroclaw|Wrocław
HR:Zagreb,Dubrovnik,Split
RS:Belgrad|Belgrade,Novi Sad
BA:Saraybosna|Sarajevo,Mostar
ME:Kotor,Budva,Podgorica
MK:Üsküp|Skopje,Ohri|Ohrid
AL:Tiran|Tirana,Saranda
XK:Priştine|Pristina,Prizren
BG:Sofya|Sofia,Filibe|Plovdiv,Varna,Burgaz|Burgas
RO:Bükreş|Bucharest,Braşov|Brasov,Kluj|Cluj-Napoca
MD:Kişinev|Chisinau
UA:Kiev|Kyiv,Lviv,Odessa|Odesa
RU:Moskova|Moscow,Saint Petersburg|Saint Petersburg|St Petersburg,Kazan,Soçi|Sochi
GE:Tiflis|Tbilisi,Batum|Batumi
AM:Erivan|Yerevan
AZ:Bakü|Baku
DK:Kopenhag|Copenhagen
SE:Stokholm|Stockholm,Göteborg|Gothenburg
NO:Oslo,Bergen,Tromso|Tromso|Tromsø
FI:Helsinki,Rovaniemi,Laponya|Lapland
IS:Reykjavik
EE:Tallinn
LV:Riga
LT:Vilnius
SI:Ljubljana,Bled
SK:Bratislava
MT:Valletta
MC:Monako|Monaco,Monte Carlo
US:New York,Los Angeles,San Francisco,Las Vegas,Miami,Chicago,Washington|Washington D.C.,Boston,Orlando,Seattle,Hawaii,San Diego
CA:Toronto,Vancouver,Montreal,Ottawa,Quebec
MX:Meksiko|Mexico City,Cancun|Cancun|Cancún,Tulum
CU:Havana
BR:Rio de Janeiro,Sao Paulo|Sao Paulo|São Paulo
AR:Buenos Aires
PE:Lima,Cusco,Machu Picchu
CL:Santiago
CO:Bogota,Cartagena
AE:Dubai,Abu Dabi|Abu Dhabi
QA:Doha
SA:Riyad|Riyadh,Cidde|Jeddah,Mekke|Mecca|Makkah,Medine|Medina|Madinah
JO:Amman,Petra,Akabe|Aqaba
LB:Beyrut|Beirut
IL:Tel Aviv,Kudüs|Jerusalem
EG:Kahire|Cairo,Şarm El Şeyh|Sharm El Sheikh,Hurgada|Hurghada,Luksor|Luxor
MA:Marakeş|Marrakesh|Marrakech,Kazablanka|Casablanca,Fas şehri|Fez|Fes,Rabat,Tanca|Tangier,Şafşavan|Chefchaouen,Agadir
TN:Tunus şehri|Tunis,Hammamet
ZA:Cape Town,Johannesburg
KE:Nairobi,Mombasa
TZ:Zanzibar
UZ:Taşkent|Tashkent,Semerkant|Samarkand,Buhara|Bukhara
KZ:Almatı|Almaty,Astana
IN:Delhi|Delhi|New Delhi,Mumbai,Goa,Jaipur,Agra
NP:Katmandu|Kathmandu
LK:Kolombo|Colombo
MV:Male|Male|Malé
TH:Bangkok,Phuket,Chiang Mai,Pattaya,Krabi,Koh Samui
VN:Hanoi,Ho Chi Minh|Ho Chi Minh City|Saigon,Da Nang,Hoi An
KH:Siem Reap,Angkor Wat
MY:Kuala Lumpur,Penang,Langkawi
SG:Singapur|Singapore
ID:Bali,Cakarta|Jakarta,Ubud
PH:Manila,Boracay,Cebu
JP:Tokyo,Kyoto,Osaka,Hiroşima|Hiroshima,Nara,Sapporo,Fukuoka,Okinawa
KR:Seul|Seoul,Busan,Jeju
CN:Pekin|Beijing,Şanghay|Shanghai,Guangzhou,Shenzhen,Xian|Xi'an
HK:Hong Kong
MO:Makao|Macau|Macao
TW:Taipei
AU:Sidney|Sydney,Melbourne,Brisbane,Perth
NZ:Auckland,Queenstown,Wellington
VA:Vatikan|Vatican`.split('\n').flatMap(s => s.slice(3).split(',').map(x => [s.slice(0, 2), ...x.split('|')]));
  const ad = x => x[DIL === 'en' ? 2 : 1] || x[1];
  // Yazılanla başlayan şehirler: [ülke, ad]. Kısa sözcükte ad içindeki sözcük başları da sayılır
  function bul(q, sade, baskent, tam) { // tam: yalnız adın kendisi
    q = sade(q.trim()); if (q.length < 2) return []; const T = [...V, ...baskent.filter(([c, b]) => !V.some(x => x[0] === c && x.includes(b)))];
    const uy = x => Math.max(...x.slice(1).map(n => { n = sade(n); return n === q ? 3 : n.startsWith(q) ? 2 : (' ' + n).includes(' ' + q) ? 1 : 0; }));
    return T.map(x => [x, uy(x)]).filter(x => x[1] > (tam ? 2 : 0)).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([x]) => [x[0], ad(x)]);
  }
  const liste = c => V.filter(x => x[0] === c).map(ad), baskent = (c, b) => ad(V.find(x => x[0] === c && x.includes(b)) || [c, b]);
  return { V, bul, liste, baskent };
})();
