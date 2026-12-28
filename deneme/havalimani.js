// Havalimanından şehre: elle araştırıldı, her satırın kaynağı altında. Fiyat bulunamayan yere tahmin yazılmaz.
// y: yollar [simge, ad, nereye, [en az, en çok] fiyat | null (bilinmiyor, takside taksimetre) | 's' sabit fiyat | 0 ücretsiz, [en az, en çok] dakika | null, [tr, en] not, ['tarih', yeni fiyat] ]; k: kaynaklar [ad, adres, resmî mi]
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
      k: [['JFK Airport', 'https://www.jfkairport.com/transportation/taxi-service', 1], ['Your Mileage May Vary', 'https://yourmileagemayvary.com/2026/06/13/jfk-airport-manhattan-airtrain-subway/']] }],
  GE: [{ a: ['Tiflis (TBS)', 'Tbilisi (TBS)'], p: 'GEL', y: [
      ['🚌', '337', 'Rustaveli, Station Square', [1, 1], [45, 60], ['Metro Money kartı (2 lari) ya da bazı banka kartları geçer. 06.59-22.59.', 'Pay with a Metro Money card (2 GEL) or some bank cards. 06:59-22:59.']],
      ['🚕', 'Bolt, Yandex Go', 'Merkez|Centre', [15, 35], [20, 30]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [40, 60], [20, 30], ['Duraktaki taksi uygulamadan pahalıdır.', 'Taxis at the rank cost more than taxis booked in an app.']]],
      k: [['Tbilisi Airport', 'https://www.tbilisiairport.com/en-EN/bus/page/bus', 1], ['Wego', 'https://blog.wego.com/tbilisi-airport-transfer/']] }],
  BA: [{ a: ['Saraybosna (SJJ)', 'Sarajevo (SJJ)'], p: 'BAM', y: [
      ['🚌', 'Centrotrans', 'Baščaršija', [5, 5], [35, 35], ['Şoföre nakit ödenir. Günde 8-9 sefer, son sefer 20.30. Fiyat Ağustos 2025\'ten.', 'Pay the driver in cash. 8-9 a day, the last at 20:30. Price from August 2025.']],
      ['🚕', 'Taksi|Taxi', 'Baščaršija', null, null, ['Taksimetreyle 30-35 KM tutar, 40-60 KM sabit fiyat isteyen olur.', 'About 30-35 KM on the meter; some ask a flat 40-60 KM.']]],
      k: [['Cestee', 'https://www.cestee.fr/aeroport/sarajevo-sjj/acces'], ['TripProf', 'https://tripprof.com/da/blog/avoid-balkan-taxi-booking-scams/']] }],
  RS: [{ a: ['Belgrad (BEG)', 'Belgrade (BEG)'], p: 'RSD', y: [
      ['🚌', '72', 'Zeleni Venac', 0, [45, 60], ['Şehir otobüsü, ücretsiz (Nisan 2025 bilgisi). 04.00-24.00.', 'City bus, free (as of April 2025). 04:00-24:00.']],
      ['🚌', 'A1', 'Trg Slavija', [300, 400], [30, 35], ['Kaynaklar 300 ve 400 dinar diyor.', 'Sources say 300 and 400 dinars.']],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', 's', [20, 30], ['Sabit fiyat. Bavul salonundaki makineden fiş al, şoför yalnız fişteki tutarı isteyebilir.', 'Fixed fare. Take a voucher from a kiosk in baggage claim; the driver may only charge that amount.']]],
      k: [['Belgrade Airport', 'https://beg.aero/eng/practical-informations/taxi-service', 1], ['Cestee', 'https://www.cestee.com/airport/belgrade-beg/transport'], ['AirConnect', 'https://airconnect.live/en/airports/belgrade-airport-transport-guide']] }],
  MK: [{ a: ['Üsküp (SKP)', 'Skopje (SKP)'], p: 'MKD', y: [
      ['🚌', 'Vardar Ekspres', 'Holiday Inn', [175, 175], [30, 40], ['Günde yaklaşık 8 sefer. Nakit öde, fiyatı binerken sor.', 'About 8 a day. Pay in cash and check the fare when you board.']],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', null, null, ['600-900 dinar tutar. Fazlasını isteyene binme.', 'It should cost 600-900 denars. Do not pay more.']]],
      k: [['In Your Pocket', 'https://www.inyourpocket.com/north-macedonia/skopje/venues/skopje-airport'], ['Airport Transfer Portal', 'https://www.airporttransferportal.com/en/airport-guides/skp/cost-to-city'], ['TripProf', 'https://tripprof.com/da/blog/avoid-balkan-taxi-booking-scams/']] }],
  ME: [{ a: ['Podgorica (TGD)', 'Podgorica (TGD)'], p: 'EUR', y: [
      ['🚌', 'Otobüs|Bus', 'Otogar|Bus station', [1.5, 2.7], [15, 25], ['Saatte 1-2 sefer, düzensiz.', '1-2 an hour, irregular.']],
      ['🚕', 'Taksi|Taxi', 'Podgorica', [12, 15], null, ['Havalimanının listesinde 15 avro. Nakit öde.', '15 euros on the airport\'s own list. Pay in cash.']],
      ['🚕', 'Taksi|Taxi', 'Tivat', [80, 80], [90, 90]]],
      k: [['Airports of Montenegro', 'https://montenegroairports.com/en/?p=9304', 1], ['Cestee', 'https://www.cestee.com/airport/podgorica-tgd/transport']] }],
  AL: [{ a: ['Tiran (TIA)', 'Tirana (TIA)'], p: 'ALL', y: [
      ['🚌', 'Otobüs|Bus', 'Tiran merkez|Tirana centre', [400, 400], [30, 40], ['24 saat, her saat başı. Nakit öde.', '24 hours a day, on the hour. Pay in cash.']],
      ['🚌', 'Otobüs|Bus', 'Durrës', [600, 600], null],
      ['🚕', 'Taksi|Taxi', 'Tiran merkez|Tirana centre', 's', [20, 20], ['Resmî durak sabit 23 avro.', 'The official stand charges a fixed 23 euros.']]],
      k: [['Tirana Airport', 'https://tirana-airport.com/en/transport-and-directions/15/By-Bus', 1], ['Wander-Lush', 'https://wander-lush.org/tirana-airport-to-city/']] }],
  AZ: [{ a: ['Bakü (GYD)', 'Baku (GYD)'], p: 'AZN', y: [
      ['🚌', 'Aeroexpress', '28 May', [1.3, 1.3], [30, 30], ['24 saat. Önce makineden 2 manatlık BAKU CARD al, bir kart birkaç kişiye yeter.', '24 hours. First buy a 2 AZN BAKU CARD at the machine; one card works for a group.']],
      ['🚕', 'Bolt', 'Merkez|Centre', [10, 25], [30, 40]]],
      k: [['Baku Airport', 'https://www.airport.az/en/transport/aero-express/', 1], ['Wego', 'https://blog.wego.com/baku-airport-to-city-center/']] }],
  EG: [{ a: ['Kahire (CAI)', 'Cairo (CAI)'], p: 'EGP', y: [
      ['🚌', 'Otobüs|Bus', 'Merkez|Centre', [5, 15], [50, 75], ['Önce ücretsiz servisle otogara gidilir.', 'Take the airport shuttle to the bus station first.']],
      ['🚕', 'Uber, Careem', 'Merkez|Centre', [150, 300], [25, 45]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [150, 200], [25, 45], ['Taksimetreyle. 300 ve üstü isteyen olur, kabul etme.', 'On the meter. Some ask 300 or more; refuse.']]],
      k: [['Wego', 'https://blog.wego.com/cairo-airport-transfer/']] }],
  PT: [{ a: ['Lizbon (LIS)', 'Lisbon (LIS)'], p: 'EUR', y: [
      ['🚇', 'Metro', 'Baixa-Chiado', [1.9, 1.92], [35, 35], ['Temassız banka kartınla geç: 1,92 avro. Kâğıt bilette 0,50 avro kart ücreti eklenir. 06.30-01.00.', 'Tap your bank card: 1.92 euros. A paper ticket adds 0.50 for the card. 06:30-01:00.']],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [16, 20], [15, 25], ['Sabit fiyat: hafta içi gündüz 16, gece ve hafta sonu 20 avro. Bavul dahil.', 'Fixed fare: 16 euros on weekdays by day, 20 at night and weekends. Bags included.']]],
      k: [['Hostelworld', 'https://www.hostelworld.com/blog/lisbon-airport-to-city-centre/']] }],
  BE: [{ a: ['Brüksel (BRU)', 'Brussels (BRU)'], p: 'EUR', y: [
      ['🚆', 'Tren|Train', 'Brussels-Central', null, [11, 17], ['Bilete 7,10 avro havalimanı eki kendiliğinden eklenir. Toplamı gişede ya da uygulamada gör.', 'A 7.10 euro airport supplement is built into the ticket. See the total at the machine or in the app.']],
      ['🚌', 'Airport Line', 'Avrupa Mahallesi|European Quarter', null, [30, 40]]],
      k: [['SNCB', 'https://www.belgiantrain.be/en/products/supplements/airports/brussels-airport', 1], ['Airport Transfer Portal', 'https://www.airporttransferportal.com/en/airport-guides/bru']] }],
  CH: [{ a: ['Zürih (ZRH)', 'Zurich (ZRH)'], p: 'CHF', y: [
      ['🚆', 'Tren|Train', 'Zürich HB', [4.8, 4.8], [10, 13], ['1-2 bölge bileti, 1 saat geçerli.', '1-2 zone ticket, valid for 1 hour.']]],
      k: [['ZVV', 'https://www.zvv.ch/en/travelcards-and-tickets/tickets/single-tickets.html', 1], ['The Traveler', 'https://www.thetraveler.org/zurich-airport-train-to-city-centre-complete-guide.md']] }],
  BG: [{ a: ['Sofya (SOF)', 'Sofia (SOF)'], p: 'EUR', y: [
      ['🚇', 'Metro', 'Serdika', [0.8, 0.8], [20, 20]],
      ['🚕', 'OK Supertrans', 'Merkez|Centre', [5, 8], [15, 20], ['Yoğun saatte 10-15 dakika fazla sürer.', 'Add 10-15 minutes at rush hour.']]],
      k: [['Novinite', 'https://www.novinite.com/articles/236189/Public+Transport+in+Sofia%3A+Tickets+Now+%E2%82%AC0.80%2C+Annual+Pass+%E2%82%AC185'], ['Airport Transfer Portal', 'https://www.airporttransferportal.com/en/airport-guides/sof']] }],
  HR: [{ a: ['Zagreb (ZAG)', 'Zagreb (ZAG)'], p: 'EUR', y: [
      ['🚌', 'Pleso Prijevoz', 'Otogar|Bus station', [8, 8], [35, 45]],
      ['🚌', 'ZET 290', 'Kvaternikov trg', [1.33, 1.33], [50, 65]],
      ['🚕', 'Uber, Bolt', 'Merkez|Centre', [25, 35], [25, 35]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [35, 45], [25, 35]]],
      k: [['BookiScout', 'https://bookiscout.com/en/guides/zagreb-airport-access']] }],
  SA: [{ a: ['Riyad (RUH)', 'Riyadh (RUH)'], p: 'SAR', y: [
      ['🚇', 'Metro 4', 'Şehir ağı|City network', [4, 4], null, ['Sarı hat, bilet 2 saat geçerli. 06.00-24.00.', 'Yellow Line, ticket valid for 2 hours. 06:00-24:00.']]],
      k: [['King Khalid Airport', 'https://www.kkia.sa/en/Parking-And-Transport/Metro', 1]] }],
  SG: [{ a: ['Changi (SIN)', 'Changi (SIN)'], p: 'SGD', y: [
      ['🚇', 'MRT', 'Merkez|Centre', [2, 2], [35, 40], ['Tanah Merah ya da Expo\'da aktarma. Yaklaşık 05.30-23.18.', 'Change at Tanah Merah or Expo. About 05:30-23:18.']],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [25, 45], [30, 30], ['Üstüne havalimanı eki 6-8 dolar gelir, gece yarısından sonra %50 zam.', 'Plus a 6-8 dollar airport surcharge, and 50% after midnight.']]],
      k: [['Changi Airport', 'https://www.changiairport.com/en/airport-guide/transport/leaving-the-airport.html', 1], ['Miss Tourist', 'https://misstourist.com/singapore-airport-transfer/']] }],
  ID: [{ a: ['Bali Denpasar (DPS)', 'Bali Denpasar (DPS)'], p: 'IDR', y: [
      ['🚕', 'Taksi|Taxi', 'Kuta', [150000, 200000], [10, 15], ['Yaklaşık fiyat. Ödemeden önce gişede kesin tutarı sor.', 'Approximate. Ask for the exact fare at the counter before you pay.']],
      ['🚕', 'Taksi|Taxi', 'Seminyak', [200000, 300000], [15, 25]],
      ['🚕', 'Taksi|Taxi', 'Ubud', [450000, 650000], [60, 90]]],
      k: [['Wego', 'https://blog.wego.com/bali-airport-transfer/']] }],
  MA: [{ a: ['Kazablanka (CMN)', 'Casablanca (CMN)'], p: 'MAD', y: [
      ['🚆', 'Tren|Train', 'Casa Voyageurs, Casa Port', [45, 60], [30, 45]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [300, 400], [40, 40], ['Fiyatı binmeden konuş.', 'Agree the fare before you get in.']]],
      k: [['The Traveler', 'https://www.thetraveler.org/casablanca-airport-to-city-center-best-transfers-2026/']] }, { a: ['Marakeş (RAK)', 'Marrakech (RAK)'], p: 'MAD', y: [
      ['🚌', '19', 'Jemaa el-Fna', [30, 30], [25, 40], ['Aynı gün gidiş dönüş yaklaşık 50 dirhem.', 'Same-day return about 50 dirhams.']],
      ['🚕', 'Taksi|Taxi', 'Jemaa el-Fna', [150, 150], [15, 30], ['3 kişiye kadar. İlk başta 250-300 isteyebilirler, pazarlık et.', 'For up to three people. They may first ask 250-300, so bargain.']]],
      k: [['The Traveler', 'https://www.thetraveler.org/marrakech-airport-to-jemaa-el-fnaa-taxi-bus-19-transfers/']] }],
  TN: [{ a: ['Tunus Kartaca (TUN)', 'Tunis Carthage (TUN)'], p: 'TND', y: [
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', null, null, ['Taksimetreyle 5 dinar kadar tutan yola 40 dinar isteyen var. Taksimetreyi açtırmadan binme.', 'A ride worth about 5 dinars on the meter can be quoted at 40. Do not get in unless the meter is on.']]],
      k: [['Business News', 'https://businessnews.com.tn/2026/02/09/taxis-et-applications-de-transport-a-laeroport-de-tunis-carthage-larbitraire-tarifaire-comme-mode-de-fonctionnement/1387416/']] }],
  QA: [{ a: ['Doha Hamad (DOH)', 'Doha Hamad (DOH)'], p: 'QAR', y: [
      ['🚇', 'Metro', 'Msheireb', [2, 2], null, ['Günlük en çok 6 riyal. Gece çalışmaz.', '6 riyals at most per day. Not at night.']],
      ['🚕', 'Taksi|Taxi', 'Souq Waqif', [40, 55], null, ['Açılış 25 riyal.', 'Starts at 25 riyals.']],
      ['🚕', 'Taksi|Taxi', 'West Bay', [50, 70], null]],
      k: [['Qatar Living', 'https://www.qatarliving.com/en/article/airport-transport-qatar-hamad-airport']] }],
  CY: [{ a: ['Larnaka (LCA)', 'Larnaca (LCA)'], p: 'EUR', y: [
      ['🚌', 'Otobüs|Bus', 'Larnaka merkez|Larnaca centre', [2.7, 2.7], [15, 20], ['Nakit. 21.00-04.00 arasında 4,70 avro.', 'Cash. 4.70 euros from 21:00 to 04:00.']],
      ['🚌', 'Kapnos', 'Lefkoşa|Nicosia', [9, 10], [40, 50]],
      ['🚌', 'Kapnos', 'Ayia Napa', [13, 13], [45, 55]],
      ['🚌', 'Airport Express', 'Limasol|Limassol', [10, 10], [50, 75]],
      ['🚕', 'Taksi|Taxi', 'Larnaka merkez|Larnaca centre', [15, 25], [10, 15]],
      ['🚕', 'Taksi|Taxi', 'Lefkoşa|Nicosia', [55, 75], null]],
      k: [['Cyprus Mail', 'https://cyprus-mail.com/2026/09/04/larnaca-airport-lca-the-complete-guide-for-arrivals-transfers-and-parking']] }],
  MT: [{ a: ['Malta (MLA)', 'Malta (MLA)'], p: 'EUR', y: [
      ['🚌', 'TD4', 'Valletta', [3, 3], null, ['Yarım saatte bir.', 'Every 30 minutes.']],
      ['🚕', 'Taksi|Taxi', 'Valletta', [17, 17], [11, 20], ['Sabit fiyat. Küçük bir havalimanı ücreti eklenir.', 'Fixed fare, plus a small airport fee.']]],
      k: [['hemenhesap', 'https://www.hemenhesap.com/en/malta-airport-to-valletta']] }],
  PL: [{ a: ['Varşova Chopin (WAW)', 'Warsaw Chopin (WAW)'], p: 'PLN', y: [
      ['🚆', 'SKM S2, S3', 'Merkez|Centre', [4.4, 4.4], [20, 20], ['Şehir içi bilet geçer, okutmayı unutma.', 'A normal city ticket works; validate it.']],
      ['🚌', '175', 'Merkez|Centre', [4.4, 4.4], [35, 45]],
      ['🚕', 'Bolt, Uber, Free Now', 'Merkez|Centre', [40, 70], [20, 30]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [60, 90], [20, 30], ['Yalnız resmî duraktan bin, korsan üç dört kat ister.', 'Use only the official rank; unlicensed drivers ask three or four times as much.']]],
      k: [['AirConnect', 'https://airconnect.live/en/airports/warsaw-airport-transport-guide'], ['In Your Pocket', 'https://inyourpocket.com/poland/warsaw/venues/warsaw-chopin-airport']] }],
  RO: [{ a: ['Bükreş Otopeni (OTP)', 'Bucharest Otopeni (OTP)'], p: 'RON', y: [
      ['🚌', '100', 'Piața Unirii', [3, 3], [60, 60], ['24 saat. Temassız kartla bir kez okut.', '24 hours. Tap a contactless card once.']],
      ['🚆', 'Tren|Train', 'Gara de Nord', [10, 10], [20, 25], ['Yaklaşık 40 dakikada bir. Binmeden al, trende iki katı.', 'About every 40 minutes. Buy before boarding; it costs double on the train.']],
      ['🚕', 'Taksi|Taxi', 'Eski şehir|Old Town', null, [20, 20], ['Kilometresi 2,29-3,50 ley, yol 20 km. İçerideki ekrandan ya da uygulamadan çağır.', '2.29-3.50 lei per km, about 20 km. Order from the terminal screens or an app.']]],
      k: [['In Your Pocket', 'https://www.inyourpocket.com/romania/bucharest/articles/getting-around-bucharest-airport-trains-and-metro']] }],
  SE: [{ a: ['Stockholm Arlanda (ARN)', 'Stockholm Arlanda (ARN)'], p: 'SEK', y: [
      ['🚌', 'Flygbussarna', 'Merkez|Centre', [129, 129], [40, 50]],
      ['🚆', 'Pendeltåg 41', 'T-Centralen', [200, 200], [38, 43]],
      ['🚆', 'Arlanda Express', 'T-Centralen', [340, 340], [18, 18]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [600, 800], [35, 50], ['Fiyatı binmeden sor.', 'Ask the price before you get in.']]],
      k: [['Stockholm Spirit', 'https://www.stockholm-spirit.com/guides/arlanda-airport-to-city-options/']] }],
  NO: [{ a: ['Oslo Gardermoen (OSL)', 'Oslo Gardermoen (OSL)'], p: 'NOK', y: [
      ['🚆', 'Vy', 'Oslo S', null, [23, 23], ['Flytoget yerine normal tren. Fiyatı Vy uygulamasında.', 'The regular train. See the Vy app for the price.']],
      ['🚆', 'Flytoget', 'Oslo S', [276, 276], [19, 20]],
      ['🚌', 'Flybussen', 'Bussterminal', null, [40, 60]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [700, 900], [35, 50]]],
      k: [['Visit Oslo', 'https://www.visitoslo.com/transport/transport-airport/oslo-gardermoen', 1], ['Oslo Spirit', 'https://www.oslo-spirit.com/guides/oslo-airport-to-city/']] }],
  DK: [{ a: ['Kopenhag (CPH)', 'Copenhagen (CPH)'], p: 'DKK', y: [
      ['🚇', 'Metro M2', 'Nørreport', [30, 30], [15, 15]],
      ['🚆', 'Tren|Train', 'København H', [30, 30], [15, 15]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [250, 400], null]],
      k: [['Visit Copenhagen', 'https://www.visitcopenhagen.com/copenhagen/planning/transportation/copenhagen-airport-to-city-center-all-your-options', 1]] }],
  VN: [{ a: ['Hanoi (HAN)', 'Hanoi (HAN)'], p: 'VND', y: [
      ['🚌', '86', 'Merkez|Centre', [45000, 45000], [45, 60]],
      ['🚕', 'Grab', 'Merkez|Centre', [300000, 450000], [40, 60], ['Geçiş ve havalimanı ücreti eklenir.', 'Tolls and airport fees are added.']],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [350000, 500000], [40, 60], ['Resmî duraktan bin, taksimetreyi açtır.', 'Use the official rank and insist on the meter.']]],
      k: [['Vietnamtourism.com', 'https://www.vietnamtourism.com/en/noi-bai-airport-taxi-fares-grab-and-private-cars']] }, { a: ['Ho Chi Minh (SGN)', 'Ho Chi Minh City (SGN)'], p: 'VND', y: [
      ['🚌', '109', 'Ben Thanh', [15000, 20000], [45, 60], ['Muavine nakit, küçük banknotla.', 'Pay the conductor in small notes.']],
      ['🚕', 'Grab', '1. Bölge|District 1', [150000, 250000], [25, 45]],
      ['🚕', 'Vinasun, Mai Linh', '1. Bölge|District 1', [170000, 280000], [25, 45], ['Taksimetre 11.000-12.000 dongla açılır, daha fazlaysa in.', 'The meter starts at 11,000-12,000 dong; if it shows more, get out.']]],
      k: [['Vietnamtourism.com', 'https://www.vietnamtourism.com/en/tan-son-nhat-airport-to-district-1-taxi-grab-bus-109-and-real-prices']] }],
  MY: [{ a: ['Kuala Lumpur (KUL)', 'Kuala Lumpur (KUL)'], p: 'MYR', y: [
      ['🚌', 'Skybus', 'KL Sentral', [13, 13], [75, 75]],
      ['🚆', 'KLIA Ekspres', 'KL Sentral', [55, 55], [28, 28], ['2027 başında zam geliyor.', 'The fare goes up in early 2027.'], ["2027-01-01", 65]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [75, 102], [45, 75], ['Gişeden kuponla, sabit fiyat.', 'Fixed price with a coupon from the counter.']],
      ['🚕', 'Grab', 'Merkez|Centre', [80, 130], null]],
      k: [['Wego', 'https://blog.wego.com/klia-to-kuala-lumpur-city/'], ['SoyaCincau', 'https://soyacincau.com/2026/10/01/klia-ekspres-and-transit-adult-fares-to-hit-rm65-starting-1st-january-2027/']] }],
  IN: [{ a: ['Delhi (DEL)', 'Delhi (DEL)'], p: 'INR', y: [
      ['🚇', 'Airport Express', 'New Delhi', [60, 80], [20, 22], ['3 numaralı terminalden.', 'From Terminal 3.']],
      ['🚕', 'Taksi|Taxi', 'New Delhi', [500, 900], [30, 60], ['Uber ya da Ola fiyatı baştan gösterir.', 'Uber and Ola show the price first.']]],
      k: [['The Traveler', 'https://www.thetraveler.org/delhi-airport-metro-guide-airport-express-line-explained/'], ['GOV.UK', 'https://www.gov.uk/foreign-travel-advice/india/safety-and-security']] }],
  CN: [{ a: ['Pekin (PEK)', 'Beijing Capital (PEK)'], p: 'CNY', y: [
      ['🚇', 'Airport Express', 'Dongzhimen', [25, 25], [25, 30]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [100, 140], [45, 60]]],
      k: [['Wego', 'https://blog.wego.com/beijing-airport-transfer/']] }, { a: ['Pekin Daxing (PKX)', 'Beijing Daxing (PKX)'], p: 'CNY', y: [
      ['🚇', 'Daxing Express', 'Caoqiao', [35, 35], [19, 22]],
      ['🚕', 'Taksi|Taxi', 'Merkez|Centre', [220, 220], [60, 90]]],
      k: [['Wego', 'https://blog.wego.com/beijing-airport-transfer/']] }, { a: ['Şanghay Pudong (PVG)', 'Shanghai Pudong (PVG)'], p: 'CNY', y: [
      ['🚇', 'Metro 2', 'People\'s Square', [7, 7], [60, 60]],
      ['🚕', 'Taksi|Taxi', 'People\'s Square', [180, 180], [50, 50]]],
      k: [['Shanghai.gov.cn', 'https://english.shanghai.gov.cn/en-Transportation/20231214/649e06ea38f74aaeb573fa2debbe97d3.html', 1]] }]
} };
