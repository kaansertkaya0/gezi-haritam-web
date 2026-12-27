// 2027 şenlikleri ve büyük etkinlikler. Kaynağın "likely" (kesinleşmedi) dediği tarihler alınmadı. Bakıldı 27.12.2026.
// Her satır: ülke, başlangıç, bitiş (aynı günse boş), 'Türkçe|English', 'yer|place', kaynak
const SenlikVeri = (() => {
  const R = u => ['Rick Steves', `https://www.ricksteves.com/europe/${u}/festivals`];
  const K = { it: R('italy'), fr: R('france'), de: R('germany'), en: R('england'), sc: R('scotland'), pt: R('portugal'), gr: R('greece'), ie: R('ireland'), at: R('austria'), ch: R('switzerland'), be: R('belgium'), cz: R('czech-republic'), hu: R('hungary'), hr: R('croatia'), nl: R('netherlands'), es: R('spain'), tr: R('turkey'),
    mu: ['muenchen.de', 'https://www.muenchen.de/veranstaltungen/oktoberfest.html'], ad: ['Millî Gazete', 'https://www.milligazete.com.tr/2027-adana-karnavali-korteji-hangi-gun-saat-kacta-baslayacak-yuruyus-nereden-gececek-ve-kostumlu-korteje-kimler-katila'], se: ['Sevilla Secreta', 'https://sevillasecreta.co/cuando-empieza-feria-de-abril-sevilla-2027-fechas-calendario/'], ri: ['Office Holidays', 'https://www.officeholidays.com/holidays/brazil/rio-de-janeiro/brazil-carnival'], th: ['Thai Holiday Guide', 'https://www.thaiholidayguide.com/events/events-calendar/'], tm: ['Toronto Metropolitan University', 'https://www.torontomu.ca/humanrights/religious-indigenous-and-spiritual-observances/2027-calendar/'], gi: ['In Your Pocket', 'https://www.inyourpocket.com/japan/kyoto/events/gion-matsuri'], sa: ['Wego', 'https://blog.wego.com/sapporo-snow-festival/'], no: ['neworleans.com', 'https://www.neworleans.com/events/holidays-seasonal/mardi-gras/future-mardi-gras-dates'], ex: ['METI', 'https://www.meti.go.jp/english/press/2026/0611_001.html'], sp: ['Wikipedia', 'https://en.wikipedia.org/wiki/2027_in_sports'] };
  const l = `
AT|0121|0131|Mozart Haftası|Mozart Week|Salzburg|Salzburg|at
AT|0514|0620|Viyana Festivali|Vienna Festival|Viyana|Vienna|at
AT|0625|0627|Tuna Adası Festivali|Danube Island Festival|Viyana|Vienna|at
AT|0716|0829|Salzburg Festivali|Salzburg Festival|Salzburg|Salzburg|at
AT|0721|0822|Bregenz Festivali|Bregenz Festival|Bregenz|Bregenz|at
AU|1001|1113|Erkekler Rugby Dünya Kupası|Men's Rugby World Cup|Ülke geneli|Across the country|sp
BE|0521|0523|Brüksel Caz Hafta Sonu|Brussels Jazz Weekend|Brüksel|Brussels|be
BE|0701|0704|Rock Werchter|Rock Werchter|Leuven yakını|Near Leuven|be
BE|0716|0718|Tomorrowland, 1. hafta sonu|Tomorrowland, weekend 1|Boom|Boom|be
BE|0716|0725|Gent Festivali|Ghent Festival|Gent|Ghent|be
BE|0723|0725|Tomorrowland, 2. hafta sonu|Tomorrowland, weekend 2|Boom|Boom|be
BR|0208|0209|Rio Karnavalı, pazartesi ve salı|Rio Carnival, Monday and Tuesday|Rio de Janeiro|Rio de Janeiro|ri
CH|0123|0131|Sıcak Hava Balonu Festivali|Hot Air Balloon Festival|Château-d'Oex|Château-d'Oex|ch
CH|0702|0717|Montrö Caz Festivali|Montreux Jazz Festival|Montrö|Montreux|ch
CH|0804|0814|Locarno Film Festivali|Locarno Film Festival|Locarno|Locarno|ch
CH|1122||Soğan Pazarı (Zibelemärit)|Onion Market (Zibelemärit)|Bern|Bern|ch
CH|1210|1212|Escalade Şenliği|Fête de l'Escalade|Cenevre|Geneva|ch
CN|0910|0919|Dünya Atletizm Şampiyonası|World Athletics Championships|Pekin|Beijing|sp
CZ|0512|0602|Prag Baharı Müzik Festivali|Prague Spring Music Festival|Prag|Prague|cz
CZ|0702|0710|Karlovy Vary Film Festivali|Karlovy Vary Film Festival|Karlovy Vary|Karlovy Vary|cz
CZ|1014|1017|Signal Işık Festivali|Signal Festival|Prag|Prague|cz
DE|0208||Köln Karnavalı, Gül Pazartesisi geçidi|Cologne Carnival, Rosenmontag parade|Köln|Cologne|de
DE|0210|0221|Berlin Film Festivali|Berlin Film Festival|Berlin|Berlin|de
DE|0619|0627|Kiel Haftası|Kieler Woche|Kiel|Kiel|de
DE|0918|1003|Oktoberfest|Oktoberfest|Münih|Munich|mu
DE|0924|1010|Cannstatter Volksfest|Cannstatter Volksfest|Stuttgart|Stuttgart|de
ES|0315|0319|Las Fallas|Las Fallas|Valensiya|Valencia|es
ES|0412|0418|Nisan Fuarı (Feria de Abril)|April Fair (Feria de Abril)|Sevilla|Seville|se
ES|0707|0714|San Fermín, boğa koşusu|San Fermín, running of the bulls|Pamplona|Pamplona|es
ES|0825||La Tomatina, domates savaşı|La Tomatina, tomato fight|Buñol, Valensiya yakını|Buñol, near Valencia|es
FR|0209|0228|Nice Karnavalı|Nice Carnival|Nice|Nice|fr
FR|0213|0228|Limon Festivali|Lemon Festival|Menton|Menton|fr
FR|0511|0522|Cannes Film Festivali|Cannes Film Festival|Cannes|Cannes|fr
FR|0621||Müzik Bayramı|Fête de la Musique|Ülke geneli|Across the country|fr
FR|0702|0725|Fransa Bisiklet Turu|Tour de France|Birçok şehir|Many towns|fr
FR|0714||Bastille Günü|Bastille Day|Ülke geneli|Across the country|fr
GB|0126||Up Helly Aa ateş şenliği|Up Helly Aa fire festival|Shetland|Shetland|sc
GB|0430||Beltane Ateş Festivali|Beltane Fire Festival|Edinburgh|Edinburgh|sc
GB|0518|0522|Chelsea Çiçek Fuarı|Chelsea Flower Show|Londra|London|en
GB|0612||Trooping the Colour, kraliyet geçidi|Trooping the Colour|Londra|London|en
GB|0623|0627|Glastonbury|Glastonbury|Somerset|Somerset|en
GB|0628|0711|Wimbledon|Wimbledon|Londra|London|en
GB|0806|0828|Edinburgh Askerî Gösterisi|Edinburgh Military Tattoo|Edinburgh|Edinburgh|sc
GB|0806|0830|Edinburgh Fringe|Edinburgh Fringe|Edinburgh|Edinburgh|sc
GB|0829|0830|Notting Hill Karnavalı|Notting Hill Carnival|Londra|London|en
GB|1105||Guy Fawkes Gecesi, havai fişek|Guy Fawkes Night, fireworks|Ülke geneli|Across the country|en
GR|0314||Patras Karnavalı, en kalabalık gün|Patras Carnival, main day|Patras|Patras|gr
GR|0430|0503|Ortodoks Paskalyası|Orthodox Easter|Ülke geneli|Across the country|gr
HR|0709|0711|Ultra Europe|Ultra Europe|Split|Split|hr
HR|0627|0629|INmusic Festivali|INmusic Festival|Zagreb|Zagreb|hr
HU|0708|0710|Eger Şarap Festivali|Eger Wine Festival|Eger|Eger|hu
HU|0730|0801|Formula 1 Macaristan|Formula 1 Hungarian Grand Prix|Budapeşte yakını|Near Budapest|hu
HU|0810|0814|Sziget Festivali|Sziget Festival|Budapeşte|Budapest|hu
IE|0317||Aziz Patrick Günü|St Patrick's Day|Ülke geneli|Across the country|ie
IE|0712|0725|Galway Sanat Festivali|Galway Arts Festival|Galway|Galway|ie
IE|0813|0817|Rose of Tralee|Rose of Tralee|Tralee|Tralee|ie
IN|0322||Holi, renk bayramı|Holi, festival of colours|Ülke geneli|Across the country|tm
IN|1029||Diwali, ışık bayramı|Diwali, festival of lights|Ülke geneli|Across the country|tm
IT|0123|0209|Venedik Karnavalı|Venice Carnival|Venedik|Venice|it
IT|0328||Scoppio del Carro|Scoppio del Carro|Floransa|Florence|it
IT|0508|1121|Venedik Mimarlık Bienali|Venice Architecture Biennale|Venedik|Venice|it
IT|0624||Calcio Storico, tarihî top oyunu|Calcio Storico, historic ball game|Floransa|Florence|it
IT|0702||Siena Palio at yarışı, temmuz|Palio of Siena, July|Siena|Siena|it
IT|0816||Siena Palio at yarışı, ağustos|Palio of Siena, August|Siena|Siena|it
IT|0905||Tarihî Gondol Yarışı|Historical Regatta|Venedik|Venice|it
JP|0204|0211|Sapporo Kar Festivali|Sapporo Snow Festival|Sapporo|Sapporo|sa
JP|0717||Gion Matsuri, büyük geçit|Gion Matsuri, main procession|Kyoto|Kyoto|gi
JP|0724||Gion Matsuri, ikinci geçit|Gion Matsuri, second procession|Kyoto|Kyoto|gi
KR|0801|0812|Dünya Üniversite Oyunları|World University Games|Chungcheong|Chungcheong|sp
NL|0116||Ulusal Lale Günü|National Tulip Day|Amsterdam|Amsterdam|nl
NL|0318|0509|Keukenhof lale bahçesi açık|Keukenhof gardens open|Lisse|Lisse|nl
NL|0417||Çiçek geçidi|Flower parade|Noordwijk, Haarlem|Noordwijk to Haarlem|nl
NL|0427||Kral Günü|King's Day|Ülke geneli|Across the country|nl
NL|0709|0711|North Sea Caz Festivali|North Sea Jazz Festival|Rotterdam|Rotterdam|nl
PT|0321|0328|Kutsal Hafta yürüyüşleri|Holy Week processions|Braga, Óbidos|Braga, Óbidos|pt
PT|0612|0613|Aziz Antonio Gecesi|Santo António|Lizbon|Lisbon|pt
PT|0623|0624|São João Gecesi|São João|Porto|Porto|pt
QA|0827|0912|Basketbol Dünya Kupası|Basketball World Cup|Ülke geneli|Across the country|sp
RS|0515|0815|Expo 2027|Expo 2027|Belgrad|Belgrade|ex
SA|1223||Asya Kupası başlıyor (21 Ocak 2028'e kadar)|Asian Cup starts (until 21 January 2028)|Ülke geneli|Across the country|sp
TH|0413|0415|Songkran, su bayramı|Songkran, water festival|Ülke geneli|Across the country|th
TH|1113||Loy Krathong|Loy Krathong|Ülke geneli|Across the country|th
TH|1113|1114|Yi Peng, fener gecesi|Yi Peng, lantern nights|Chiang Mai|Chiang Mai|th
TR|0320|0321|Nevruz|Nevruz|Ülke geneli|Across the country|tr
TR|0407|0411|Portakal Çiçeği Karnavalı|Orange Blossom Carnival|Adana|Adana|ad
TR|0408|0418|İstanbul Film Festivali|Istanbul Film Festival|İstanbul|Istanbul|tr
TR|0505|0506|Hıdırellez|Hıdırellez|İstanbul, Edirne|Istanbul, Edirne|tr
TR|1207|1217|Mevlana'yı Anma, Şeb-i Arus|Mevlana Festival|Konya|Konya|tr
US|0209||Mardi Gras|Mardi Gras|New Orleans|New Orleans|no
ZA|1004|1121|Kriket Dünya Kupası|Cricket World Cup|Namibya ve Zimbabve ile birlikte|With Namibia and Zimbabwe|sp`.trim().split('\n').map(x => { const [c, a, z, t, e, yt, ye, k] = x.split('|'), g = d => `2027-${d.slice(0, 2)}-${d.slice(2)}`; return { c, a: g(a), z: g(z || a), ad: [t, e], yer: [yt, ye], k: K[k] }; });
  return l.sort((x, y) => x.a < y.a ? -1 : x.a > y.a ? 1 : 0);
})();
