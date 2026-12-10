// Proje ozeti: problem -> fikir -> cozum (proje sayfasinda ozetin altinda uc sutun).
// Yalnizca data.js'deki proje metinlerinde yazan bilgiden uretildi; yeni bilgi, sayi, musteri/kisi/ofis adi, ada/parsel YOK.
// Kaynak metni ince olan projeler (moda, ramsey, volveras, ay-reklam, lojistik) bilerek yok: bilgi uydurulmaz.
const B = (ptr, pen, itr, ien, str, sen) => ({
  problem: { tr: ptr, en: pen }, idea: { tr: itr, en: ien }, solution: { tr: str, en: sen },
});

export const BRIEFS = {
  valenza: B(
    'Zemin katı ticari, üstünde 18 daire bulunan yapıda mevcut cephe üç alternatifle karşılaştırıldı; satış sürecinde kullanılacak tanıtım araçları hazırlandı.',
    'For a building with shopfronts below and 18 flats above, the existing façade was compared with three alternatives and digital tools were prepared for the sales process.',
    'Seçilen beyaz-gri kabukta vitrinler sürekli bir cam bant, konut katları kat bantları ve köşe balkonlarıyla okunuyor.',
    'In the chosen white and grey shell, the shopfronts read as a continuous glass band and the flats through floor bands and corner balconies.',
    'Mobilyalı planlar, daire daire alan paftaları ve kat ile daire seçilerek gezilen bir sanal satış ofisi hazırlandı.',
    'Furnished plans, flat-by-flat area sheets and a virtual sales office, explored by choosing a floor and a flat, were prepared.',
  ),
  gokcebel: B(
    'Padel alanının gerektirdiği açıklık ve mevcut yapının geometrisi, spor ve sosyal alanların yerleşimini belirledi.',
    'The clear span of the padel court and the geometry of the existing building set the layout of the sports and social spaces.',
    'Fitness, pilates, kafe ve spa işlevleri iki kotta birlikte kurgulandı.',
    'Fitness, pilates, café and spa functions were arranged together across two levels.',
    'Soyunma odaları masaj ve spa alanına, ana spor alanından görünmeyen özel bir merdivenle bağlandı.',
    'A private stair, hidden from the main sports area, links the changing rooms to the massage and spa area.',
  ),
  yalikavak: B(
    'Mevcut konutun sınırlı gün ışığı alması, iç mekânın cephe açıklıklarıyla birlikte ele alınmasını gerektiriyordu.',
    'The existing house received limited daylight, so the interior had to be considered together with the façade openings.',
    'Öneri, cam açıklıkları büyüterek iç mekânın dışarıyla ilişkisini güçlendiriyor.',
    'The proposal enlarges the glazed openings to strengthen the interior’s connection with the outside.',
    'Yerleşim ve malzeme kararları bu yaklaşımla bütünleştirildi.',
    'Layout and material decisions were integrated with this approach.',
  ),
  elysium: B(
    'Spor, bakım ve dinlenme işlevleri tek bir iç mekân önerisinde bir araya geliyor.',
    'Sport, care and relaxation come together within a single interior proposal.',
    'Farklı işlevler ortak bir malzeme ve aydınlatma diliyle ele alındı.',
    'The different functions share one language of materials and lighting.',
    'Spor alanı, masaj odası ve sauna görselleştirildi; üçünde de aynı malzeme ve aydınlatma dili sürüyor.',
    'The gym, massage room and sauna were visualised, all sharing the same language of materials and lighting.',
  ),
  puppetry: B(
    'Çalışma alanını mevcut tiyatro, okul ve iki sokakla kurduğu ilişkiler tanımlıyor.',
    'The site is defined by its relationships with the existing theatre, a school and two streets.',
    'Ekip önerisi, mevcut tiyatroyla bağlantı kurarak onunla birlikte sokak boyunca süreklilik gösteren bir siluet oluşturmayı amaçlıyor.',
    'The team’s proposal connects to the existing theatre and, together with it, aims to form a continuous silhouette along the street.',
    'Ortak giriş, önerilen kütlenin mevcut yapıyla birleştiği noktaya yerleştirildi.',
    'The shared entrance sits where the proposed mass meets the existing building.',
  ),
  restoran: B(
    'Restoranda iç mekân ile avlu cam bölmelerle birbirinden ayrılıyor.',
    'In the restaurant, the interior and the courtyard are divided by glass partitions.',
    'Cam bölmenin iki yanında aynı malzemeyi sürdürerek iç mekân ile avlu arasında süreklilik kurmak.',
    'Carry the same materials on both sides of the glass to create continuity between interior and courtyard.',
    'Oturma düzeni bitkili adaların çevresinde şekillendi; ahşap ve metal yüzeyler bölmenin iki yanında devam ediyor.',
    'Seating is arranged around planted islands, with timber and metal surfaces continuing on both sides of the partitions.',
  ),
  cepmex: B(
    'Dar bir satış alanında, Aksaray’daki alışılmış mağaza dilinin dışında kalan bir mekân istendi.',
    'On a narrow sales floor, the brief asked for a space unlike the usual shops in Aksaray.',
    'Organik tavan ve sergileme elemanlarıyla süreklilik kurmak; ayna ve parlak yüzeylerle dar satış alanının derinlik algısını artırmak.',
    'Create continuity with organic ceiling and display elements, and make the narrow sales floor feel deeper with mirrors and glossy surfaces.',
    'Kaplama düzeni, gizli kapı ve ışık kanalı ustalara açıklayıcı çizimlerle aktarıldı; proje uygulandı (uygulama takibinde yer almadım).',
    'The cladding layout, concealed door and light channel were explained to the craftsmen in drawings; the project was built, without my involvement in construction follow-up.',
  ),
  karma: B(
    'Zemin kattaki dükkânlar ile üst katlardaki konutlar aynı binayı paylaşıyor.',
    'Ground-floor shops and upper-floor flats share one building.',
    'Zemin kattaki dükkânlar ile üst kattaki konutların girişleri birbirinden ayrıldı.',
    'The entrances of the ground-floor shops and the upper-floor flats were separated.',
    'Konutlara hizmet veren ortak giriş, cephe ve daire içleriyle birlikte modellenip görselleştirildi.',
    'The residents’ shared entrance was modelled and visualised together with the façade and the flat interiors.',
  ),
  'plan-cozumu': B(
    'Kentsel dönüşüm ve yeni yapı işlerinde taslak planlar ihtiyaç programı ve proje koşulları üzerinden geliştirildi.',
    'In urban-renewal and new-build work, draft plans were developed from the brief and the project constraints.',
    'Mevcut yapıya ek alan kazandırmak ve yeni yerleşimleri ihtiyaç programı üzerinden kurmak.',
    'Extend existing buildings and build new layouts from the brief.',
    'Bir konutun büyütmesinde plan yerleşimleri geliştirildi; İstanbul’daki taslakta planla birlikte teknik şartname hazırlandı.',
    'Plan layouts were developed for a house extension; the Istanbul draft paired the plans with a technical specification.',
  ),
  'kultur-muzesi': B(
    'Sergi, atölye, konferans salonu ve fuayeyi tek bir kültür yapısında bir araya getiren akademik bir proje.',
    'An academic project bringing exhibition spaces, workshops, a conference hall and a foyer together in one cultural building.',
    'Sergi, atölye ve konferans salonu eğrisel bir örtünün altında bir araya geliyor.',
    'Exhibitions, workshops and a conference hall come together under one curved roof.',
    'Örtü ve dış çeper, modelin ayrıştırılmış görünüşüyle gösterildi; zemin kat genel planla birlikte sunuldu.',
    'The roof and outer envelope are shown in an exploded view of the model, alongside the ground-floor general plan.',
  ),
  'konut-rezidans': B(
    'Çalışma, dört konut tipini 16 blokluk tek bir yerleşkede bir araya getirmeyi ele aldı.',
    'The study set out to bring four housing types together on a single 16-block site.',
    'Konut tipleri ortak açık alanların çevresinde toplandı.',
    'The housing types were gathered around shared open spaces.',
    'On altı blok tiplere göre dağıtıldı: iki 1+1, sekiz 2+1, iki 3+1 ve dört 4+1 yapı.',
    'The 16 blocks were divided by type: two 1+1, eight 2+1, two 3+1 and four 4+1 buildings.',
  ),
};
