// Cizim gezgini notlari: proje -> gorsel sirasi -> numarali pinler.
// x, y: gorselin genisligine / yuksekligine gore yuzde (0-100). scale: cizimin ustunde yazan olcek (yoksa olceksiz).
// Musteri adi, ada/parsel ve kisisel veri buraya YAZILMAZ.
const P = (x, y, tr, en) => ({ x, y, tr, en });

export const PINS = {
  'konut-rezidans': {
    3: { pins: [
      P(34, 76, 'Salon ve mutfak tek hacim (23,3 m²); balkona açılıyor.', 'Living room and kitchen share one space (23.3 m²) that opens onto the balcony.'),
      P(34, 20, 'Ebeveyn bölümü: yatak odası, giyinme odası ve ebeveyn banyosu bir arada.', 'Main suite: bedroom, dressing room and en-suite bathroom together.'),
      P(81, 27, 'İki çocuk odası (11,9 m²) aynı cephede.', 'Two children’s rooms (11.9 m²) on the same façade.'),
      P(50, 51, 'Islak hacimler ortada toplandı; tesisat kısa kalıyor.', 'Wet rooms are grouped in the middle, which keeps the plumbing runs short.'),
      P(68, 84, 'Hol (16 m²) bütün odalara dağıtıyor.', 'The hall (16 m²) leads to every room.'),
    ] },
    4: { pins: [
      P(80, 71, '4+1 daire, brüt 157,9 m².', '4+1 apartment, 157.9 m² gross.'),
      P(35, 80, 'Salon (24 m²) ve mutfak (8,1 m²), 22,6 m²lik balkona açılıyor.', 'Living room (24 m²) and kitchen (8.1 m²) open onto a 22.6 m² balcony.'),
      P(76, 11, 'Ebeveyn yatak odası, giyinme odası ve banyo.', 'Main bedroom with dressing room and bathroom.'),
      P(29, 27, 'İki büyük çocuk odası (19,3 m²).', 'Two large children’s rooms (19.3 m²).'),
      P(80, 45, 'Merdiven ve asansör çekirdeği; daire girişi bu holden.', 'Stair and lift core; the apartment is entered from this landing.'),
      P(58, 61, 'Hol (23,8 m²) gündüz ve gece bölümlerini ayırıyor.', 'The hall (23.8 m²) separates the day and night zones.'),
    ] },
    5: { pins: [
      P(31, 12, 'Kırma çatı; en üst kot +15,40.', 'Hipped roof; top level +15.40.'),
      P(29, 45, 'Tip kat: salon+mutfak 21,3 m², yatak odası 10,8 m². Beş kat üst üste aynı.', 'Typical floor: living+kitchen 21.3 m², bedroom 10.8 m². All five floors repeat.'),
      P(44, 49, 'Merdiven çekirdeği; kat yüksekliği 3,00 m.', 'Stair core; floor-to-floor height 3.00 m.'),
      P(57, 20, 'Asansör boşluğu çatıdaki platforma kadar çıkıyor.', 'The lift shaft rises to the platform on the roof.'),
      P(22, 85, 'Bodrum: çamaşırhane (12,8 m²), kot -3,20.', 'Basement: laundry room (12.8 m²), level -3.20.'),
      P(75, 85, 'Bodrumda sığınak (67,5 m²).', 'Shelter in the basement (67.5 m²).'),
    ] },
  },
  lojistik: {
    3: { pins: [
      P(26, 71, 'Peronlar ve raylar; trenler bu hacmin altında duruyor.', 'Platforms and tracks; the trains stop under this hall.'),
      P(29, 46, 'Çelik kafes kirişli çatı, peronların üstünü açıklıkla geçiyor.', 'A steel truss roof spans the platforms.'),
      P(51, 58, 'Yürüyen merdiven yolcuyu karşılama katına bağlıyor.', 'Escalators link passengers to the arrivals level.'),
      P(61, 66, 'Yolcu karşılama alanı.', 'Passenger arrivals area.'),
      P(77, 66, 'Kayıp eşya, bilet satış ofisleri ve güvenlik aynı sırada.', 'Lost property, ticket offices and security in one row.'),
    ] },
  },
  'kultur-muzesi': {
    2: { pins: [
      P(41, 40, 'Yay biçimli plan; sirkülasyon kavis boyunca akıyor.', 'A curved plan; circulation follows the arc.'),
      P(68, 21, 'Konferans salonu ve sahne (01 detayı).', 'Conference hall and stage (detail 01).'),
      P(23, 61, 'Kütüphane ve okuma alanı (02 detayı).', 'Library and reading area (detail 02).'),
      P(86, 62, 'Açık fuaye; iki kanadı bir araya getiriyor.', 'Open foyer that brings the two wings together.'),
      P(19, 92, 'Ana giriş.', 'Main entrance.'),
      P(84, 42, 'Fuaye tarafındaki ikinci giriş.', 'Second entrance on the foyer side.'),
    ] },
    3: { pins: [
      P(42, 68, 'Eğimli amfi oturma; sahneye doğru iniyor.', 'Raked auditorium seating stepping down to the stage.'),
      P(24, 69, 'Sahne ve sahne arkası; sahne kotu -3,00.', 'Stage and backstage; stage level -3.00.'),
      P(57, 72, 'Projeksiyon odası salonun arkasında.', 'Projection room at the back of the hall.'),
      P(14, 19, 'Kulis, depo ve sanatçı odası; ayrı sanatçı-teknik girişi.', 'Green room, storage and artists’ room with a separate artists’ and technical entrance.'),
      P(88, 83, 'Fuaye.', 'Foyer.'),
      P(43, 92, 'Yeşil alan ve sergi şeridi.', 'Green strip and exhibition area.'),
    ] },
    4: { pins: [
      P(56, 52, 'Kütüphane.', 'Library.'),
      P(34, 42, 'Kitap okuma ve çalışma alanı.', 'Reading and study area.'),
      P(41, 25, 'Bilgisayar odası.', 'Computer room.'),
      P(24, 82, 'Kafeterya ve mutfak.', 'Café and kitchen.'),
      P(84, 72, 'Dinlenme alanı.', 'Lounge area.'),
      P(74, 49, 'Kütüphanenin giriş ve çıkışı.', 'Library entrance and exit.'),
    ] },
  },
  gokcebel: {
    1: { pins: [
      P(13, 34, 'Padel kortu: iki kat boyunca çift yükseklikli hacim.', 'Padel court: a double-height space through both floors.'),
      P(15, 65, 'Makineli ağırlık bölümü (132 m²).', 'Machine weights area (132 m²).'),
      P(26, 79, 'Serbest ağırlık bölümü.', 'Free weights area.'),
      P(15, 8, 'Soyunma odaları ve duşlar.', 'Changing rooms and showers.'),
      P(38, 58, 'Giriş, iç bahçe boyunca.', 'Entrance along the inner garden.'),
      P(70, 8, 'Asma kat: sauna, buhar ve masaj odaları.', 'Mezzanine: sauna, steam and massage rooms.'),
      P(75, 15, 'Kafeterya padel kortuna bakıyor.', 'The café overlooks the padel court.'),
      P(64, 63, 'Kardiyo ve reformer alanları.', 'Cardio and reformer areas.'),
    ] },
  },
  cark: {
    11: { pins: [
      P(84, 47, '1 Nehir (188,2 m²): su aynasının üzerinde asılı 342 damla.', '1 River (188.2 m²): 342 drops hanging above the reflecting pool.'),
      P(69, 5.5, '2 Toprak (169,0 m²): katmanlı duvar, önünde dokunma masaları.', '2 Earth (169.0 m²): the layered wall with touch tables in front.'),
      P(25.5, 14, '3 Çark (169,0 m²): dönen platformda 26 dilime ayrılmış kap.', '3 Wheel (169.0 m²): a vessel cut into 26 slices on a turning platform.'),
      P(50, 35.7, '4 Ateş (78,5 m²): 11 m yüksekliğindeki fırın kulesi; dördüncü durakta girilir.', '4 Fire (78.5 m²): the 11 m high kiln tower, entered at the fourth stop.'),
      P(17, 42, '5 Kap (188,2 m²): kapların sergilendiği raf duvarları.', '5 Vessel (188.2 m²): shelf walls displaying the pots.'),
      P(52, 85, 'Yol giriş meydanında başlar ve burada biter; giriş ve çıkış aynı fuayeden.', 'The route begins and ends on the entrance square; visitors enter and leave through the same foyer.'),
    ] },
  },
  uygulama: {
    0: { scale: '1:50', pins: [
      P(34, 33, 'Her dairede net ve brüt alan planın üzerinde (ör. Daire 1: net 59,22 m², brüt 74,73 m²).', 'Net and gross areas are written on every flat (e.g. Flat 1: 59.22 m² net, 74.73 m² gross).'),
      P(47, 46, 'Merdiven ve asansör çekirdeği; korunumlu merdiven holü 120 dakika yangına dayanıklı.', 'Stair and lift core; the protected stair hall is rated for 120 minutes of fire resistance.'),
      P(43, 57, 'Asansör kuyusu 2,00 × 2,20 m, 10 kişilik.', 'Lift shaft 2.00 × 2.20 m, 10-person car.'),
      P(23, 21, 'Kapalı otopark rampası: genişlik 380 cm, eğim %5,90.', 'Covered car-park ramp: 380 cm wide, 5.90% slope.'),
      P(66, 49, 'Bina girişi ve engelli erişimi; bahçe yolu ve rampalar kaymaz yüzeyli.', 'Building entrance and accessible route; garden path and ramps have non-slip surfaces.'),
    ] },
    1: { scale: '1:50', pins: [
      P(27, 44, 'Bodrum katta otopark ve su deposu; temel ve perde duvarlarda su yalıtımı notu.', 'Basement car park and water tank; waterproofing note for the foundation and retaining walls.'),
      P(47, 64, 'B-B kesiti merdiven kovasından geçiyor; her kat sahanlığı kotlandı.', 'Section B-B cuts through the stair; every landing is levelled.'),
      P(38, 8, 'Ahşap çatı konstrüksiyonu ve kiremit örtü.', 'Timber roof structure with tiled covering.'),
      P(92, 60, '15’lik bims dış duvar, 5 cm XPS mantolama; 10’luk iç duvar detayları 1/20.', '15 cm pumice-block external wall with 5 cm XPS insulation; 10 cm internal wall details at 1:20.'),
    ] },
    2: { scale: '1:50' },
    3: { scale: '1:20 – 1:5' },
    4: { scale: '1:5', pins: [
      P(12, 55, 'Basamak 27 cm; kaplama, harç ve tesviye katmanları milimetre düzeyinde ölçülendirildi.', 'Treads are 27 cm; finish, mortar and screed layers are dimensioned to the millimetre.'),
    ] },
  },
  'plan-cozumu': {
    0: { pins: [
      P(26, 52, 'Açık mutfak (30 m²), adayla salona bağlanıyor.', 'Open kitchen (30 m²) linked to the living room by an island.'),
      P(54, 32, 'Salon (20,2 m²); kitaplık bölücü olarak çalışıyor.', 'Living room (20.2 m²); a bookcase acts as the divider.'),
      P(86, 26, 'Yatak odası, giyinme odası ve banyo süiti.', 'Bedroom suite with dressing room and bathroom.'),
      P(61, 82, 'Helezon merdiven ve yeşil alan.', 'Spiral stair and planted area.'),
      P(86, 87, 'Servis: çamaşır odası ve teknik oda.', 'Service: laundry room and plant room.'),
      P(51, 65, 'Hol bütün bölümleri ortada topluyor.', 'The hall gathers every zone at the centre.'),
    ] },
    1: { pins: [
      P(26, 33, 'Köşe daireler 70,65 m², ara daireler 56 m².', 'Corner flats are 70.65 m², middle flats 56 m².'),
      P(50, 17, 'Merdiven ve asansör çekirdeği ortada.', 'Stair and lift core in the middle.'),
      P(14, 69, 'Salon-mutfaklar cepheye ve balkona açılıyor.', 'Living-kitchens face the façade and the balconies.'),
      P(50, 64, 'Plan, orta eksene göre ayna simetrik.', 'The plan is mirror-symmetric about the central axis.'),
    ] },
  },
  valenza: {
    5: { pins: [
      P(41, 49, 'Ortak çekirdek; altı daire çevresinde.', 'Shared core with six apartments around it.'),
      P(80, 49, 'Alan tablosu: daireler 116,6–121 m², toplam 708,4 m².', 'Area schedule: flats 116.6–121 m², 708.4 m² in total.'),
      P(27, 48, 'Her dairenin girişi çekirdekten.', 'Every apartment is entered from the core.'),
    ] },
    6: { scale: '1:80', pins: [
      P(15, 27, 'Daire girişi geniş antreye (21 m²) açılıyor.', 'The front door opens into a generous entrance hall (21 m²).'),
      P(36, 9, 'Ebeveyn yatak odası.', 'Main bedroom.'),
      P(34, 48, 'Mutfak (17 m²) yemek alanıyla salona bağlı.', 'Kitchen (17 m²) linked to the living room via the dining area.'),
      P(31, 72, 'Salon ve oturma odası, balkona açılıyor.', 'Living room and sitting room opening onto the balcony.'),
      P(80, 10, 'Daire 117,7 m²; mekân mekân alan tablosu.', 'Apartment 117.7 m², with a room-by-room area schedule.'),
    ] },
  },
  cepmex: {
    2: { pins: [
      P(7, 56, 'Gizli kapı kaplamanın içinde kayboluyor.', 'The hidden door disappears into the cladding.'),
      P(39, 60, 'Yuvarlatılmış köşeli panel kaplama.', 'Panel cladding with rounded corners.'),
      P(91, 37, 'Işık bandı iki siyah bant arasında.', 'A light strip between two black bands.'),
    ] },
    3: { pins: [
      P(50, 8, 'Dış ölçü 115 × 75 cm.', 'Overall size 115 × 75 cm.'),
      P(13, 58, 'Dört kenarda ışık kanalı.', 'Light channels on all four sides.'),
      P(65, 50, 'İç panel 101 × 71 cm.', 'Inner panel 101 × 71 cm.'),
    ] },
  },
};
