// Havalimanından şehre: elle araştırıldı, her satırın kaynağı altında. Fiyat bulunamayan yere tahmin yazılmaz.
// y: yollar [simge, ad, nereye, [en az, en çok] fiyat | null, [en az, en çok] dakika | null, [tr, en] not, ['tarih', yeni fiyat] ]; k: kaynaklar [ad, adres, resmî mi]
const Havalimani = { bakildi: '2026-12-27', l: {
  TR: [
    { a: ['İstanbul Havalimanı (IST)', 'Istanbul Airport (IST)'], p: 'TRY', y: [
      ['🚇', 'Metro M11', 'Gayrettepe', [37.4, 73.19], [30, 30], ['İstanbulkart tarifesi, gidilen durak sayısına göre. Taksim aktarmayla 50-65 dakika. Gece çalışmaz, yaklaşık 06.00-24.00.', 'Istanbulkart fare, depends on the number of stations. Taksim takes 50-65 minutes with a change. No night service, about 06:00-24:00.']],
      ['🚌', 'Havaist', 'Taksim, Aksaray', [470, 470], [90, 90], ['Büyük bavul için ek ücret alınabilir.', 'There may be an extra charge for large bags.']],
      ['🚕', 'Taksi|Taxi', 'Taksim', null, [45, 75], ['Taksimetre: açılış 71,94 TL, kilometre 47,92 TL, en az 230 TL (sarı taksi). 40 km yaklaşık 2.000 TL eder; geçiş ücreti ve trafikte bekleme eklenir.', 'Metered: 71.94 TRY to start, 47.92 TRY per km, minimum 230 TRY (yellow taxi). 40 km comes to about 2,000 TRY, plus tolls and waiting in traffic.']]],
      k: [['Kingsworld M11', 'https://kingsworldtransfer.com/en/blog/istanbul-airport-metro-m11'], ['AirportNavi Havaist', 'https://airportnavi.com/en/blog/istanbul-airport-havaist-guide'], ['i24Haber', 'https://www.i24haber.com/2666-istanbul-taksi-ucreti'], ['istanbul.com', 'https://istanbul.com/tr/blog/airport-transportation/istanbul-airport-city-center-transportation-guide']] },
    { a: ['Sabiha Gökçen (SAW)', 'Sabiha Gökçen (SAW)'], p: 'TRY', y: [
      ['🚌', 'Havabüs', 'Kadıköy', [300, 300], [60, 60]], ['🚌', 'Havabüs', 'Taksim', [485, 485], [90, 90]]],
      k: [['RayHaber', 'https://rayhaber.com/2026/12/sabiha-gokcen-havalimani-otobus-saatleri-duraklari-ucretleri-2026/']] },
    { a: ['Antalya (AYT)', 'Antalya (AYT)'], p: 'TRY', y: [
      ['🚇', 'AntRay T1A', 'İsmetpaşa (Kaleiçi)', [42, 50], [30, 40], ['42 TL Antalyakart, 50 TL temassız banka kartı. T1B havalimanına girmez.', '42 TRY with Antalyakart, 50 TRY with a contactless bank card. T1B does not serve the airport.']],
      ['🚕', 'Taksi|Taxi', 'Kaleiçi', null, [20, 30], ['Taksimetre: açılış 50 TL, kilometre 50 TL, kısa mesafe 200 TL.', 'Metered: 50 TRY to start, 50 TRY per km, 200 TRY for a short trip.']]],
      k: [['Mapa Metro', 'https://mapa-metro.com/en/turkey/antalya/antalya-tram-map.htm'], ['eleman.net', 'https://www.eleman.net/is-rehberi/guncel/antalya-da-ulasim-ucretlerine-zam-h23647'], ['Antalya Gezi Rehberi', 'https://www.antalyagezirehberi.net/antalya-havalimani-ulasim.html']] }],
  FR: [
    { a: ['Paris Charles de Gaulle (CDG)', 'Paris Charles de Gaulle (CDG)'], p: 'EUR', y: [
      ['🚇', 'RER B', 'Gare du Nord, Châtelet', [14, 14], null, ['Havalimanı bileti al; normal metro bileti geçmez.', 'Buy the airport ticket; a normal metro ticket is not valid.'], ['2027-01-01', 14.9]],
      ['🚕', 'Taksi|Taxi', 'Paris', [56, 65], null, ['Sabit fiyat: Seine\'in sağ yakası 56, sol yakası 65 avro. Ek ücret istenemez.', 'Fixed fare: 56 euros to the right bank, 65 to the left bank. No extras may be added.']]],
      k: [['Île-de-France Mobilités', 'https://www.iledefrance-mobilites.fr/en/tickets-fares/detail/paris-region-airports-ticket', 1], ['RATP 2027', 'https://www.bonjour-ratp.fr/actualites/articles/tarifs-forfaits-navigo-tickets-2027/', 1], ['Service-Public', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34349?lang=en', 1]] },
    { a: ['Paris Orly (ORY)', 'Paris Orly (ORY)'], p: 'EUR', y: [
      ['🚇', 'Metro 14', 'Châtelet, Gare de Lyon', [14, 14], null, ['Havalimanı bileti al; normal metro bileti geçmez.', 'Buy the airport ticket; a normal metro ticket is not valid.'], ['2027-01-01', 14.9]],
      ['🚕', 'Taksi|Taxi', 'Paris', [36, 45], null, ['Sabit fiyat: Seine\'in sol yakası 36, sağ yakası 45 avro. Ek ücret istenemez.', 'Fixed fare: 36 euros to the left bank, 45 to the right bank. No extras may be added.']]],
      k: [['Île-de-France Mobilités', 'https://www.iledefrance-mobilites.fr/en/tickets-fares/detail/paris-region-airports-ticket', 1], ['RATP 2027', 'https://www.bonjour-ratp.fr/actualites/articles/tarifs-forfaits-navigo-tickets-2027/', 1], ['Service-Public', 'https://www.service-public.gouv.fr/particuliers/vosdroits/F34349?lang=en', 1]] }],
  IT: [{ a: ['Roma Fiumicino (FCO)', 'Rome Fiumicino (FCO)'], p: 'EUR', y: [
      ['🚌', 'Otobüs|Bus', 'Termini', [5.9, 7], [50, 60]],
      ['🚇', 'FL1', 'Trastevere, Ostiense, Tiburtina', [8, 8], null, ['Termini\'ye gitmez.', 'Does not go to Termini.']],
      ['🚇', 'Leonardo Express', 'Termini', [14, 14], [32, 32]],
      ['🚕', 'Taksi|Taxi', 'Roma merkez|Central Rome', [55, 55], null, ['Aurelian surlarının içine sabit fiyat, 4 yolcu ve bavullar dahil.', 'Fixed fare inside the Aurelian Walls, for up to 4 passengers with luggage.']]],
      k: [['Untold Italy', 'https://untolditaly.com/rome-airport-transfers/']] }],
  GB: [{ a: ['Londra Heathrow (LHR)', 'London Heathrow (LHR)'], p: 'GBP', y: [
      ['🚇', 'Piccadilly line', 'West End', [5.9, 5.9], [50, 50], ['Temassız banka kartınla geç, bilet almana gerek yok.', 'Tap in with a contactless bank card, no ticket needed.']],
      ['🚇', 'Elizabeth line', 'Paddington, Liverpool Street', [14.6, 15.5], [27, 39], ['Paddington 14,60, daha içerisi 15,50 sterlin.', '14.60 pounds to Paddington, 15.50 further into the centre.']],
      ['🚇', 'Heathrow Express', 'Paddington', [26, 26], null, ['Aynı gün alınan bilet. Elizabeth line\'dan 12-15 dakika hızlı.', 'Ticket bought on the day. 12-15 minutes faster than the Elizabeth line.']]],
      k: [['TfL', 'https://www.wired-gov.net/wg/news.nsf/articles/TfL+reminds+customers+of+changes+to+Tube+and+rail+fares+from+1+March+23022026100500?open=', 1], ['London Airports', 'https://www.londonairports.uk/heathrow/elizabeth-line']] }],
  GR: [{ a: ['Atina (ATH)', 'Athens (ATH)'], p: 'EUR', y: [
      ['🚌', 'X95', 'Syntagma', [5.5, 5.5], [45, 75], ['24 saat çalışır.', 'Runs 24 hours.']],
      ['🚇', 'Metro 3', 'Syntagma', [9, 9], [33, 45], ['Gidiş dönüş 16 avro. Yaklaşık 06.30-23.30.', '16 euros return. About 06:30-23:30.']],
      ['🚕', 'Taksi|Taxi', 'Atina merkez|Central Athens', [50, 65], [30, 45], ['Sabit fiyat: 05.00-24.00 arası 50, gece 65 avro. Otoyol ve bavul dahil.', 'Fixed fare: 50 euros from 05:00 to 24:00, 65 at night. Tolls and luggage included.']]],
      k: [['Athens Tourism', 'https://www.athenstourism.org/athens-airport-to-city-center/'], ['From Airport', 'https://www.from-airport.com/athens-to-city-center/']] }],
  ES: [
    { a: ['Barselona (BCN)', 'Barcelona (BCN)'], p: 'EUR', y: [
      ['🚇', 'R2 Nord', 'Sants', [4.6, 4.6], [30, 35], ['Yalnız Terminal 2\'den kalkar.', 'Leaves from Terminal 2 only.']],
      ['🚇', 'Metro L9 Sud', 'Zona Universitària', [5.9, 5.9], [45, 60], ['Havalimanı bileti; merkez için aktarma gerekir.', 'Airport ticket; you need to change for the centre.']],
      ['🚌', 'Aerobús', 'Plaça Catalunya', [7.45, 7.45], [35, 45], ['24 saat çalışır.', 'Runs 24 hours.']],
      ['🚕', 'Taksi|Taxi', 'Barselona merkez|Central Barcelona', [35, 45], [20, 35], ['Taksimetre. Havalimanından kalkışta en az 21 avro.', 'Metered. Minimum 21 euros from the airport.']]],
      k: [['TMB', 'https://static-web.tmb.cat/en/barcelona-fares-metro-bus', 1], ['AMB Taxi', 'https://taxi.amb.cat/en/usuari/tarifes', 1], ['BCN Flex Living', 'https://bcnflexliving.com/blog/aerobus-barcelona/'], ['Barcelona Activity Guide', 'https://barcelonaactivityguide.com/es/guia/guia-transporte-aeropuerto-barcelona-2026']] },
    { a: ['Madrid Barajas (MAD)', 'Madrid Barajas (MAD)'], p: 'EUR', y: [
      ['🚇', 'Cercanías C1', 'Atocha', [1.7, 2.6], null, ['Yalnız Terminal 4\'ten.', 'From Terminal 4 only.']],
      ['🚇', 'Metro 8', 'Nuevos Ministerios', [4.5, 5], [13, 18], ['3 avro havalimanı eki dahil.', 'Includes the 3 euro airport supplement.']],
      ['🚌', 'Exprés 203', 'Atocha, Cibeles', [5, 5.1], [30, 40], ['24 saat çalışır.', 'Runs 24 hours.']],
      ['🚕', 'Taksi|Taxi', 'M-30 içi|Inside the M-30', [33, 33], null, ['Sabit fiyat, ek ücret yok.', 'Fixed fare, no extras.']]],
      k: [['Patillero', 'https://www.patillero.es/traslado-aeropuerto-madrid/'], ['Hosteltur', 'https://www.hosteltur.com/madrid-responde/en/airport-barajas-centre-madrid']] }],
  DE: [{ a: ['Berlin (BER)', 'Berlin (BER)'], p: 'EUR', y: [
      ['🚇', 'FEX, S-Bahn, RE', 'Berlin merkez|Central Berlin', [5, 5], null, ['ABC bölge bileti al. Trende ek ücret yok; binmeden bileti okut.', 'Buy an ABC zone ticket. No surcharge on the trains; validate before boarding.'], ['2027-01-01', 5.2]]],
      k: [['VBB', 'https://www.vbb.de/en/driving-information/ber-airport/', 1], ['VBB 2027', 'https://www.vbb.de/news/neue-fahrpreise-im-vbb-zum-1-januar-2027/', 1]] }],
  NL: [{ a: ['Amsterdam Schiphol (AMS)', 'Amsterdam Schiphol (AMS)'], p: 'EUR', y: [
      ['🚇', 'NS', 'Amsterdam Centraal', [5.5, 7.1], [16, 17], ['Tek kullanımlık kâğıt bilette 1,60 avro ek ücret var.', 'A disposable paper ticket costs 1.60 euros more.']],
      ['🚌', '397 Airport Express', 'Elandsgracht', [6.5, 6.5], [30, 35], ['Merkez istasyona gitmez.', 'Does not go to Central Station.']],
      ['🚕', 'Taksi|Taxi', 'Amsterdam merkez|Central Amsterdam', [50, 80], [25, 45], ['Taksimetre.', 'Metered.']]],
      k: [['Amsterdam Tips', 'https://www.amsterdamtips.com/schiphol-airport-to-amsterdam']] }],
  AT: [{ a: ['Viyana (VIE)', 'Vienna (VIE)'], p: 'EUR', y: [
      ['🚇', 'REX7', 'Wien Hauptbahnhof', [5.5, 5.5], [20, 20], ['1 Ocak 2027\'de Viyana biletleri zamlanıyor, bu tutar biraz artabilir.', 'Vienna fares go up on 1 January 2027, so this may rise slightly.']],
      ['🚇', 'S7', 'St. Marx', [5.5, 5.5], [18, 18], ['31 Ekim 2027\'ye kadar merkeze gitmiyor.', 'Does not reach the centre until 31 October 2027.']]],
      k: [['wien.info', 'https://www.wien.info/en/travel-info/to-and-around/airport-to-center/express-train-s7-345644', 1], ['VOR', 'https://www.vor.at/unternehmen/presse/tarifanpassung-im-verkehrsverbund-ost-region-vor-ab-1-jaenner-2027', 1]] }],
  CZ: [{ a: ['Prag (PRG)', 'Prague (PRG)'], p: 'CZK', y: [
      ['🚌', '59 + Metro A', 'Veleslavín', [46, 50], [35, 35], ['90 dakikalık bilet: uygulamada 46, kâğıt 50 kron. Metroda da geçer.', '90-minute ticket: 46 crowns in the app, 50 on paper. Also valid on the metro.']],
      ['🚌', 'Airport Express (AE)', 'Hlavní nádraží', [200, 200], [45, 45]]],
      k: [['PID', 'https://pid.cz/en/travel-information/airport-and-stations/', 1]] }],
  HU: [{ a: ['Budapeşte (BUD)', 'Budapest (BUD)'], p: 'HUF', y: [
      ['🚌', '100E', 'Deák Ferenc tér', [2500, 2500], [40, 40], ['24 saat çalışır. Otobüste banka kartıyla ödenir. Normal bilet geçmez.', 'Runs 24 hours. Pay by bank card on board. A normal ticket is not valid.']]],
      k: [['BKK', 'https://bkk.hu/en/travel-information/airport-express/', 1]] }],
  AE: [{ a: ['Dubai (DXB)', 'Dubai (DXB)'], p: 'AED', y: [
      ['🚇', 'Metro (Red Line)', 'Burj Khalifa', [5, 6], [25, 25], ['Nol kart 5, kâğıt bilet 6 dirhem. Pazar sabahı 08.00\'de açılır.', '5 dirhams with a Nol card, 6 with a paper ticket. Opens at 08:00 on Sundays.']],
      ['🚕', 'Taksi|Taxi', 'Dubai', null, null, ['Havalimanından açılış 25 dirhem, üstüne kilometre ücreti.', 'Starts at 25 dirhams from the airport, plus the distance.']]],
      k: [['Dubai.ae', 'https://www.dubai.ae/visit/arriving-to-dubai/facilities-and-services-at-dubai-airports', 1], ['Dubai Metro Trains', 'https://dubaimetrotrains.com/tickets-fares/']] }],
  JP: [
    { a: ['Tokyo Haneda (HND)', 'Tokyo Haneda (HND)'], p: 'JPY', y: [
      ['🚇', 'Keikyu', 'Shinagawa', [330, 330], [11, 14]], ['🚇', 'Tokyo Monorail', 'Hamamatsucho', [520, 520], [18, 18]],
      ['🚕', 'Taksi|Taxi', 'Tokyo merkez|Central Tokyo', [6000, 12000], [25, 50]]],
      k: [['Watabi', 'https://watabi.org/en/articles/tokyo-airport-transport-guide']] },
    { a: ['Tokyo Narita (NRT)', 'Tokyo Narita (NRT)'], p: 'JPY', y: [
      ['🚇', 'Keisei', 'Ueno', [1030, 1030], null], ['🚇', 'Skyliner', 'Ueno', [2470, 2470], null, ['Mart 2027\'de zam bekleniyor.', 'A fare rise is expected in March 2027.']],
      ['🚌', 'Limousine Bus', 'Tokyo', [3200, 3600], null],
      ['🚕', 'Taksi|Taxi', 'Tokyo', [23500, 38500], null, ['Bölgeye göre sabit fiyat; otoyol ve gece farkı ayrıca.', 'Fixed fare by zone; tolls and night surcharge are extra.']]],
      k: [['Keisei', 'https://www.keisei.co.jp/keisei/tetudou/skyliner/us/traffic/skyliner_fares.php', 1], ['Watabi', 'https://watabi.org/en/articles/tokyo-airport-transport-guide']] }],
  KR: [{ a: ['Seul Incheon (ICN)', 'Seoul Incheon (ICN)'], p: 'KRW', y: [
      ['🚇', 'AREX All-Stop', 'Seoul Station', [4750, 5350], [59, 66], ['Terminal 1\'den 4.750, Terminal 2\'den 5.350 won.', '4,750 won from Terminal 1, 5,350 from Terminal 2.']],
      ['🚇', 'AREX Express', 'Seoul Station', [13000, 13000], [43, 51]],
      ['🚌', 'Airport Limousine', 'Seul|Seoul', [10000, 17000], [60, 90]], ['🚕', 'Taksi|Taxi', 'Seul|Seoul', [60000, 80000], [60, 90]]],
      k: [['Lacha', 'https://lacha.co.kr/korea-guide/en/arex-express-vs-all-stop-ticket/'], ['The Right Tour', 'https://therighttour.com/guides/arex-express-vs-all-stop-train'], ['Mileasia', 'https://mileasia.com/korea/incheon-airport-to-seoul-station/']] }],
  TH: [{ a: ['Bangkok Suvarnabhumi (BKK)', 'Bangkok Suvarnabhumi (BKK)'], p: 'THB', y: [
      ['🚇', 'Airport Rail Link', 'Phaya Thai', [45, 45], [26, 26], ['05.30-24.00 arası.', 'From 05:30 to 24:00.']], ['🚌', 'S1', 'Khao San Road', [60, 60], [60, 90], ['06.00-20.00 arası.', 'From 06:00 to 20:00.']],
      ['🚕', 'Taksi|Taxi', 'Bangkok merkez|Central Bangkok', [300, 525], null, ['Taksimetre 250-400, üstüne 50 baht havalimanı ücreti ve 25-75 baht otoyol. Taksimetreyi açtır.', 'Meter 250-400, plus 50 baht airport fee and 25-75 baht tolls. Insist on the meter.']]],
      k: [['Suvarnabhumi Airport', 'https://suvarnabhumi.airportthai.co.th/service/airport-guide/detail/Transportation_BKK', 1], ['Arukikata', 'https://www.arukikata.co.jp/areainfo/th-bkk-access/']] }],
  US: [{ a: ['New York JFK', 'New York JFK'], p: 'USD', y: [
      ['🚇', 'AirTrain + Subway', 'Manhattan', [11.75, 11.75], null, ['AirTrain 8,75 ve metro 3 dolar. Jamaica\'dan sonra metro 35-40 dakika. 2027\'de zam planlanıyor.', 'AirTrain 8.75 plus subway 3 dollars. 35-40 minutes by subway from Jamaica. A rise is planned for 2027.']],
      ['🚕', 'Taksi|Taxi', 'Manhattan', [70, 70], null, ['Sabit fiyat. Üstüne geçiş ücreti, 2,75-8,50 dolar ek ve bahşiş gelir.', 'Fixed fare. Tolls, 2.75-8.50 dollars in fees and a tip are added.']]],
      k: [['JFK Airport', 'https://www.jfkairport.com/transportation/taxi-service', 1], ['Your Mileage May Vary', 'https://yourmileagemayvary.com/2026/06/13/jfk-airport-manhattan-airtrain-subway/']] }]
} };
