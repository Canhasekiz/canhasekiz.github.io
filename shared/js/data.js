// Portfolyo icerigi (TR/EN). Kaynak: "AHMET CAN HASEKIZ PORTFOLYO" (2026) PDF.
// Turkce metinler PDF'ten aynen alindi; Ingilizceler ceviri.
// Istisna: 'valenza' kaydi PDF'te yok; metni proje dosyalarindan hazirlanan
// .claude/valenza-spec.md sartnamesinden birebir alindi (musteri ve tapu bilgisi yazilmaz).
// demo: { href, label, note, lang? } -> proje sayfasinda "canli demo" baglantisi (viewer.js); lang = demo arayuzunun dili (hreflang).
// 'cark' de PDF'te yok (konsept proje; kaynak: E:/Claude/cark-muze/sergi/pafta.html).
// film: { w, h, title, text } -> img/p/<slug>/film.mp4 + film-poster.webp (viewer.js). renderNote: kayda ozel render notu (yoksa PROFILE.renderNote).
// Her metin alani { tr, en } nesnesidir; i18n.js icindeki t() ile okunur.
import { MEDIA } from './media.js';
import { PINS } from './pins.js';

const ROOT = new URL('../../', import.meta.url).href;

/** Proje gorselinin URL'si. i: 0 tabanli sira, size: 800 | 1600 */
export function imgUrl(slug, i, size = 1600) {
  return `${ROOT}img/p/${slug}/${String(i + 1).padStart(2, '0')}-${size}.webp`;
}
/** <img srcset> icin hazir dize */
export function imgSrcset(slug, i) {
  const m = MEDIA[slug]?.[i];
  if (!m) return '';
  const big = Math.min(1600, m.w);
  const hi = m.hi ? `, ${imgUrl(slug, i, 2400)} 2400w` : '';
  return `${imgUrl(slug, i, 800)} ${Math.min(800, m.w)}w, ${imgUrl(slug, i, 1600)} ${big}w${hi}`;
}
export const decorUrl = (name, size = 1600) => `${ROOT}img/decor/${name}-${size}.webp`;
export const siteRoot = ROOT;

export const PERSON = {
  name: 'Ahmet Can Hasekiz',
  title: { tr: 'Mimar', en: 'Architect' },
  disciplines: { tr: 'Mimarlık / İç mekân / Uygulama', en: 'Architecture / Interiors / Construction' },
  email: 'canhasekiz@hotmail.com',
  phone: '+90 553 009 18 66',
  phoneHref: '+905530091866',
  base: { tr: 'Türkiye / Yurt dışı', en: 'Türkiye / Abroad' },
  year: '2026',
  // site iceriginden uretilir: python -I tools/pdf/build_pdf.py
  pdf: { tr: `${ROOT}files/ahmet-can-hasekiz-portfolyo-2026.pdf`, en: `${ROOT}files/ahmet-can-hasekiz-portfolio-2026-en.pdf` },
};

export const PROFILE = {
  lead: {
    tr: 'Mekânın potansiyelini kullanıcı ihtiyaçlarıyla birlikte değerlendirir, tasarımı gerektiğinde başlangıç kabullerini sorgulayarak geliştiririm. Çizim ile uygulama arasındaki ilişkiyi işin merkezinde tutarım.',
    en: "I assess a space's potential together with its users' needs, and develop the design by questioning initial assumptions when necessary. I keep the relationship between drawing and construction at the centre of the work.",
  },
  pillars: [
    {
      h: { tr: 'Tasarım ve proje geliştirme', en: 'Design & project development' },
      p: {
        tr: 'Farklı yapı programlarında plan, iç mekân ve görselleştirme çalışmaları yürüttüm. Tek başıma üretim yaptığım dönemlerin yanı sıra ekipte iş bölümünü ve çizim koordinasyonunu üstlendim.',
        en: 'I have carried out planning, interior and visualisation work across a range of building programmes. Alongside periods of working on my own, I have taken on task allocation and drawing coordination within teams.',
      },
    },
    {
      h: { tr: 'Uygulama ve saha koordinasyonu', en: 'Construction & site coordination' },
      p: {
        tr: 'Villa tadilatları ve restoran uygulamasında malzeme araştırması, iş programı ve saha koordinasyonunu üstlendim. Tasarım kararlarını ustalara aktararak imalat sırasını planladım ve uygulamayı yerinde takip ettim.',
        en: 'On villa renovations and a restaurant fit-out, I handled material research, work scheduling and site coordination. I conveyed design decisions to the craftsmen, planned the sequence of works and followed construction on site.',
      },
    },
  ],
  experience: [
    { when: '2026', where: 'Örs Mimarlık', what: { tr: 'Mimar / Tasarım, çizim ve uygulama takibi', en: 'Architect / Design, drawings and construction follow-up' } },
    { when: '2023 – 2025', where: { tr: 'Aktaş Mimarlık / Serbest çalışmalar', en: 'Aktaş Mimarlık / Freelance' }, what: { tr: 'Mimar / Proje geliştirme, müşteri ve ruhsat süreçleri', en: 'Architect / Project development, client and permit processes' } },
    { when: '2023', where: 'Architectural Spies / Varna', what: { tr: 'Erasmus ofis stajı / Çok kültürlü ekip', en: 'Erasmus office internship / Multicultural team' } },
    { when: '2022 / 2024', where: { tr: 'Büyük Deller Arkeoloji Kazısı', en: 'Büyük Deller Archaeological Excavation' }, what: { tr: 'Rölöve, 3D belgeleme ve saha çalışması', en: 'Measured survey, 3D documentation and fieldwork' } },
  ],
  education: { tr: 'Aksaray Üniversitesi, Mimarlık / 2018 – 2025', en: 'Aksaray University, Architecture / 2018 – 2025' },
  language: { tr: 'İngilizce B2 · IELTS 6', en: 'English B2 · IELTS 6' },
  certificate: { tr: 'Bina Akustiği · D1 · 2025', en: 'Building Acoustics · D1 · 2025' },
  tools: ['AutoCAD', 'SketchUp', '3ds Max', 'Rhino', 'D5 Render', 'Lumion', 'Unreal Engine', 'Agisoft Metashape', 'Photoshop', 'Premiere Pro'],
  next: {
    h: { tr: 'Bir sonraki işte', en: 'In my next role' },
    p: {
      tr: 'Tasarım geliştirme ve uygulama takibi deneyimimi, daha büyük ölçekli ve disiplinler arası projelerde sürdürmek istiyorum. Yeni sorumluluklar üstlenebileceğim ve mesleki birikimimi geliştirebileceğim bir ekip arıyorum.',
      en: 'I want to carry my experience in design development and construction follow-up into larger-scale, interdisciplinary projects. I am looking for a team where I can take on new responsibilities and keep growing professionally.',
    },
  },
  renderNote: {
    tr: 'Renderlar tasarım görselleştirmesidir. Seçili görseller yapay zekâ desteğiyle düzenlenmiştir.',
    en: 'Renders are design visualisations. Selected images were edited with AI assistance.',
  },
};

export const GROUPS = {
  work: { tr: 'Seçilmiş işler', en: 'Selected work' },
  academic: { tr: 'Akademik çalışmalar', en: 'Academic work' },
  tool: { tr: 'Geliştirdiğim araçlar', en: 'Tools I built' },
};

const F = (k, v) => ({ k, v });
const K = {
  role: { tr: 'Katkı', en: 'Role' },
  status: { tr: 'Durum', en: 'Status' },
  office: { tr: 'Ofis', en: 'Office' },
  year: { tr: 'Yıl', en: 'Year' },
  place: { tr: 'Yer', en: 'Location' },
  type: { tr: 'Tür', en: 'Type' },
  phase: { tr: 'Aşama', en: 'Phase' },
};
const NOT_BUILT = { tr: 'Tasarım aşamasında kaldı; uygulanmadı', en: 'Remained at design stage; not built' };
const DESIGN_VIS = { tr: 'Tasarım, modelleme ve görselleştirme', en: 'Design, modelling and visualisation' };
const VIS = { tr: 'Görselleştirme', en: 'Visualisation' };

/**
 * Projeler, portfolyodaki sirayla.
 * gallery[i].cap -> MEDIA[slug][i] ile ayni sirada.
 * accent: kartus etiketi / rulo bandi / maket vurgusu icin renk.
 * mono  : acilis ekraninda kullanilacak tek harf / kisa isaret.
 */
export const PROJECTS = [
  {
    slug: 'valenza', no: '01', group: 'work', year: '2026', accent: '#2B3A55', mono: 'V',
    place: { tr: 'Aksaray', en: 'Aksaray, Türkiye' },
    title: { tr: 'Valenza', en: 'Valenza' },
    type: { tr: 'Konut ve ticaret', en: 'Residential & retail' },
    summary: {
      tr: 'Zemin katta ticari vitrinler, üstünde üç konut katı ve toplam 18 daireden oluşan yapı için mobilyalı kat planları, cephe ve iç mekân görselleştirmeleri ile satış sürecinde kullanılan dijital tanıtım araçlarını hazırladım.',
      en: 'For a building with shopfronts on the ground floor and three residential floors above, 18 flats in total, I prepared the furnished floor plans, façade and interior visualisations, and the digital tools used in the sales process.',
    },
    quip: {
      tr: 'Zeminde vitrinler, üstte 18 daire; satış için tarayıcıda çalışan bir sanal ofis.',
      en: 'Shopfronts below, 18 flats above, and a browser-based virtual sales office.',
    },
    facts: [
      F(K.role, { tr: 'Mobilyalı kat planları, cephe alternatifleri, iç ve dış görselleştirme, tanıtım filmleri, sanal satış ofisi uygulaması', en: 'Furnished floor plans, façade options, interior and exterior visualisation, promotional films, virtual sales office app' }),
      F(K.phase, { tr: 'Tasarım geliştirme → satış sunumu', en: 'Design development → sales presentation' }),
      F(K.place, { tr: 'Aksaray', en: 'Aksaray, Türkiye' }),
      F(K.year, '2026'),
    ],
    sections: [
      {
        h: { tr: 'Cephe ve sokak', en: 'Façade and street' },
        p: {
          tr: 'Mevcut cephe üç alternatifle karşılaştırıldı; seçilen beyaz ve gri kabukta zemin kattaki vitrinler sürekli bir cam bant olarak ele alındı, konut katları kat bantları ve köşe balkonlarıyla tanımlandı.',
          en: 'The existing façade was compared with three alternatives. In the chosen white-and-grey shell, the ground-floor shopfronts read as a continuous glass band, while the residential floors are defined by floor bands and corner balconies.',
        },
      },
      {
        h: { tr: 'Daire planları ve iç mekân', en: 'Flat plans and interiors' },
        p: {
          tr: 'Kat planı mobilyalı olarak yeniden çizildi; her daire için oda oda alanları gösteren ayrı paftalar hazırlandı. Örnek daire için salon, mutfak, yatak odaları, banyo, kiler ve antre görselleştirildi.',
          en: 'The floor plan was redrawn with furniture, and a separate sheet showing room-by-room areas was prepared for each flat. For the sample flat, the living room, kitchen, bedrooms, bathroom, pantry and entrance hall were visualised.',
        },
      },
      {
        h: { tr: 'Sanal satış ofisi', en: 'Virtual sales office' },
        p: {
          tr: 'Satış sürecinde kullanılmak üzere tarayıcıda çalışan, kurulabilir bir uygulama geliştirdim. Ziyaretçi binayı farklı açılardan gündüz ve gece görünümüyle gezebiliyor, kat ve daire seçerek planı, alanları ve cephe yönünü görebiliyor, örnek dairenin iç mekânlarında dolaşabiliyor. Uygulama satış ofisindeki ekranda kiosk modunda ve telefonda çevrimdışı da çalışıyor. Proje için kısa tanıtım filmleri de hazırlandı.',
          en: 'I developed an installable, browser-based app for the sales process. Visitors can explore the building from different angles in day and night views, pick a floor and a flat to see its plan, areas and orientation, and walk through the interiors of the sample flat. The app runs in kiosk mode on the sales-office screen and offline on phones. Short promotional films were also produced for the project.',
        },
      },
    ],
    demo: {
      href: 'demo/valenza/',
      lang: 'tr', // demo arayuzu yalniz Turkce
      label: { tr: 'Canlı demoyu aç', en: 'Open the live demo' },
      note: {
        tr: 'Uygulamanın portfolyo için hazırlanmış demo sürümü; yeni sekmede açılır.',
        en: 'A portfolio demo version of the app (Turkish interface); opens in a new tab.',
      },
    },
    gallery: [
      { cap: { tr: 'Cadde cephesi', en: 'Street façade' } },
      { cap: { tr: 'Güneydoğu köşe', en: 'South-east corner' } },
      { cap: { tr: 'Zemin kat vitrinleri ve cephe detayı', en: 'Ground-floor shopfronts and façade detail' } },
      { cap: { tr: 'Doğu cephesi ve araç rampası', en: 'East façade and car ramp' } },
      { cap: { tr: 'Güneybatı köşe', en: 'South-west corner' } },
      { cap: { tr: '1. kat mobilyalı plan', en: 'First floor, furnished plan' } },
      { cap: { tr: 'Daire 1 planı ve alan tablosu', en: 'Flat 1 plan and area schedule' } },
      { cap: { tr: 'Salon', en: 'Living room' } },
      { cap: { tr: 'Mutfak', en: 'Kitchen' } },
      { cap: { tr: 'Ebeveyn yatak odası', en: 'Main bedroom' } },
      { cap: { tr: 'Çocuk odası', en: 'Child’s bedroom' } },
      { cap: { tr: 'Antre', en: 'Entrance hall' } },
      { cap: { tr: 'Sanal satış ofisi: bina', en: 'Virtual sales office: building' } },
      { cap: { tr: 'Sanal satış ofisi: kat planı', en: 'Virtual sales office: floor plan' } },
      { cap: { tr: 'Sanal satış ofisi: iç mekân turu', en: 'Virtual sales office: interior tour' } },
      { cap: { tr: 'Malzeme ve renk panosu: dış cephe ve örnek daire', en: 'Material and colour board: exterior and sample flat' } },
      { cap: { tr: 'Revizyon geçmişi: aynı açıdan üç tur (22.11 → 26.11 → 29.11)', en: 'Revision history: three rounds from the same view (22.11 → 26.11 → 29.11)' } },
    ],
    tags: ['konut', 'ticari'],
  },
  {
    slug: 'gokcebel', no: '02', group: 'work', year: '2026', accent: '#C34F2A', mono: 'G',
    title: { tr: 'Gökçebel Spor Salonu', en: 'Gökçebel Sports Centre' },
    type: { tr: 'Spor ve sosyal alanlar', en: 'Sports & social spaces' },
    summary: {
      tr: 'Padel alanının boyutları ve mevcut yapının geometrisi, spor ve sosyal alanların yerleşimini belirledi. Fitness, pilates, kafe ve spa işlevleri iki kotta birlikte kurgulandı.',
      en: 'The size of the padel court and the geometry of the existing building set the layout of the sports and social spaces. Fitness, pilates, café and spa functions were organised together across two levels.',
    },
    quip: {
      tr: 'Padel kortu her şeyi belirledi: fitness, pilates, kafe ve spa iki kotta.',
      en: 'The padel court set the rules: fitness, pilates, café and spa on two levels.',
    },
    facts: [
      F(K.role, { tr: 'Tasarım ve görselleştirme; metraj ve fiyat çalışması', en: 'Design and visualisation; quantity take-off and pricing' }),
      F(K.phase, { tr: 'Konsept → plan revizyonları → metraj ve teklif', en: 'Concept → plan revisions → take-off and tender' }),
      F(K.status, { tr: 'Teklif aşamasında kaldı; uygulanmadı', en: 'Remained at proposal stage; not built' }),
      F(K.year, '2026'),
    ],
    sections: [
      {
        h: { tr: 'Yerleşim ve bütçe', en: 'Layout & budget' },
        p: {
          tr: 'Padel alanının gerektirdiği açıklık ve yapının biçimi, diğer işlevlerin dağılımını yönlendirdi. Maliyet değerlendirmeleri doğrultusunda yerleşim birden fazla kez revize edildi. Metraj ve fiyat çalışmaları tamamlandı; bütçede uzlaşma sağlanamadığı için proje uygulanmadı.',
          en: 'The clear span required by the padel court and the shape of the building guided how the other functions were distributed. The layout was revised several times in line with cost assessments. Quantity take-off and pricing were completed; the project was not built because no agreement was reached on the budget.',
        },
      },
      {
        h: { tr: 'Mahremiyeti koruyan dolaşım', en: 'Circulation that protects privacy' },
        p: {
          tr: 'Her iki soyunma odasından masaj ve spa alanına, ana spor alanından görünmeyen özel merdiven erişimi kurgulandı. Bu bağlantı genel dolaşımdan bağımsız ele alındı.',
          en: 'A private stair, hidden from the main sports hall, was designed to lead from both changing rooms to the massage and spa area. This link was treated independently of the general circulation.',
        },
      },
    ],
    gallery: [
      { cap: VIS },
      { cap: { tr: '01 Zemin kat · 02 Asma kat. Önceki plan revizyonu; görselleştirmelerdeki yerleşimle farklılık gösterir. İki plandaki padel alanı aynı çift yükseklikli hacimdir.', en: '01 Ground floor · 02 Mezzanine. An earlier plan revision that differs from the layout in the visualisations. The padel court in both plans is the same double-height volume.' } },
      { cap: { tr: 'Soyunma odalarından spa alanına erişim şeması. Konum ve ölçek belirtmez.', en: 'Access diagram from the changing rooms to the spa. Not to scale; positions indicative.' } },
    ],
    tags: ['spor', 'iç mekân'],
  },
  {
    slug: 'yalikavak', no: '03', group: 'work', year: '2026', office: 'Örs Mimarlık', accent: '#2E6E8E', mono: 'Y',
    title: { tr: 'Yalıkavak Villa', en: 'Yalıkavak Villa' },
    type: { tr: 'Konut / İç mekân tasarımı', en: 'Residential / Interior design' },
    summary: {
      tr: 'Mevcut yapıda iç mekân tasarımı, modelleme ve görselleştirme.',
      en: 'Interior design, modelling and visualisation for an existing house.',
    },
    highlight: {
      tr: 'Yaklaşık bir saatlik rölöve sonrasında tasarım önerisi, üç boyutlu görselleştirmeler ve metraj çalışması iki gün içinde tamamlandı.',
      en: 'After a measured survey of about one hour, the design proposal, 3D visualisations and quantity take-off were completed within two days.',
    },
    quip: {
      tr: 'Bir saatlik rölöve, iki günde tasarım önerisi, görseller ve metraj.',
      en: 'A one-hour survey; proposal, visuals and take-off in two days.',
    },
    facts: [
      F(K.office, 'Örs Mimarlık'),
      F(K.role, { tr: 'Rölöve, iç mekân tasarımı, modelleme, görselleştirme ve metraj', en: 'Survey, interior design, modelling, visualisation and take-off' }),
      F(K.phase, { tr: 'Rölöve → tasarım önerisi', en: 'Survey → design proposal' }),
      F(K.status, { tr: 'Tasarım çalışması / Uygulanmadı', en: 'Design study / Not built' }),
      F(K.year, '2026'),
    ],
    sections: [
      {
        h: { tr: 'Mevcut yapıya yaklaşım', en: 'Approach to the existing house' },
        p: {
          tr: 'Mevcut yapının sınırlı günışığı alması, tasarımı cephe açıklıklarıyla birlikte ele almayı gerektiriyordu. Cam açıklıklarını büyüterek iç mekânın dışarıyla ilişkisini güçlendiren bir öneri geliştirdim; yerleşim ve malzeme kararlarını bu yaklaşımla bütünleştirdim.',
          en: 'The house received limited daylight, so the design had to be considered together with the façade openings. I developed a proposal that enlarges the glazed openings to strengthen the interior’s connection with the outside, and integrated the layout and material decisions with this approach.',
        },
      },
      {
        h: { tr: 'Rölöveden tasarım önerisine', en: 'From survey to design proposal' },
        p: {
          tr: 'Yaklaşık bir saatlik rölöve sonrasında tasarım önerisi, üç boyutlu görselleştirmeler ve metraj çalışması iki gün içinde tamamlandı.',
          en: 'After a measured survey of about one hour, the design proposal, 3D visualisations and quantity take-off were completed within two days.',
        },
      },
    ],
    gallery: [
      { cap: VIS },
      { cap: { tr: '01 Yatak odası', en: '01 Bedroom' } },
      { cap: { tr: '02 Mutfak', en: '02 Kitchen' } },
    ],
    tags: ['konut', 'iç mekân'],
  },
  {
    slug: 'elysium', no: '04', group: 'work', year: '2026', office: 'Örs Mimarlık', accent: '#8A5A3C', mono: 'E',
    title: { tr: 'Elysium Spa', en: 'Elysium Spa' },
    type: { tr: 'İç mekân', en: 'Interior' },
    summary: {
      tr: 'Spor, bakım ve dinlenme işlevlerinin ortak bir malzeme ve aydınlatma diliyle ele alındığı iç mekân önerisi.',
      en: 'An interior proposal in which sport, care and relaxation share one language of materials and lighting.',
    },
    quip: {
      tr: 'Spor, bakım, dinlenme… hepsi aynı ışık ve malzeme diliyle.',
      en: 'Sport, care and rest, all speaking one language of light and material.',
    },
    facts: [F(K.office, 'Örs Mimarlık'), F(K.role, DESIGN_VIS), F(K.phase, { tr: 'Konsept', en: 'Concept' }), F(K.status, NOT_BUILT), F(K.year, '2026')],
    sections: [],
    gallery: [
      { cap: { tr: 'Spor alanı', en: 'Gym' } },
      { cap: { tr: 'Masaj odası', en: 'Massage room' } },
      { cap: { tr: 'Sauna', en: 'Sauna' } },
    ],
    tags: ['spor', 'iç mekân'],
  },
  {
    slug: 'puppetry', no: '05', group: 'work', year: '2023', accent: '#B0306A', mono: 'P',
    place: { tr: 'Stara Zagora, Bulgaristan', en: 'Stara Zagora, Bulgaria' },
    title: { tr: 'Experimental Puppetry Arts Centre', en: 'Experimental Puppetry Arts Centre' },
    type: { tr: 'Ekip projesi / Render ve diyagram', en: 'Team project / Renders and diagrams' },
    summary: {
      tr: 'Ekip projesi. Katkım: iç mekân renderları, kütle diyagramları ve bazı tasarım kararları.',
      en: 'A team project. My contribution: interior renders, massing diagrams and some of the design decisions.',
    },
    quip: {
      tr: 'Bulgaristan’da bir kukla sanatları merkezi. Ekip projesi; iç mekân renderları bana ait.',
      en: 'A puppetry arts centre in Bulgaria. A team project; the interior renders are mine.',
    },
    facts: [
      F(K.place, { tr: 'Stara Zagora, Bulgaristan', en: 'Stara Zagora, Bulgaria' }),
      F(K.role, { tr: 'İç mekân renderları, kütle diyagramları ve bazı tasarım kararları', en: 'Interior renders, massing diagrams and some design decisions' }),
      F(K.phase, { tr: 'Konsept (ekip projesi)', en: 'Concept (team project)' }),
      F(K.year, '2023'),
    ],
    sections: [
      { h: { tr: '01 Kentsel bağlam', en: '01 Urban context' }, p: { tr: 'Çalışma alanı; mevcut tiyatro, okul ve iki sokak arasındaki ilişkilerle tanımlanır.', en: 'The site is defined by its relationships with the existing theatre, a school and two streets.' } },
      { h: { tr: '02 Yapılar arası bağlantı', en: '02 Linking the buildings' }, p: { tr: 'Öneri, mevcut tiyatroyla bağlantı kurar. Ortak giriş iki yapının birleştiği noktada konumlanır.', en: 'The proposal connects to the existing theatre. The shared entrance sits where the two buildings meet.' } },
      { h: { tr: '03 Ortak sokak silueti', en: '03 A shared street silhouette' }, p: { tr: 'Önerilen kütle, mevcut yapıyla birlikte sokak boyunca süreklilik gösteren bir siluet oluşturmayı amaçlar.', en: 'Together with the existing building, the proposed mass aims to form a continuous silhouette along the street.' } },
    ],
    gallery: [
      { cap: VIS },
      { cap: { tr: '01 Üst galeri', en: '01 Upper gallery' } },
      { cap: { tr: '02 Salon', en: '02 Auditorium' } },
      { cap: { tr: 'Kütle diyagramı 01: Kentsel bağlam (18,00 m / 22,50 m / 3,00 m)', en: 'Massing diagram 01: Urban context (18.00 m / 22.50 m / 3.00 m)' } },
      { cap: { tr: 'Kütle diyagramı 02: Yapılar arası bağlantı', en: 'Massing diagram 02: Linking the buildings' } },
      { cap: { tr: 'Kütle diyagramı 03: Ortak sokak silueti', en: 'Massing diagram 03: Shared street silhouette' } },
    ],
    tags: ['kültür', 'ekip'],
  },
  {
    slug: 'restoran', no: '06', group: 'work', accent: '#6F7D3E', mono: 'R',
    title: { tr: 'Restoran Tasarımı', en: 'Restaurant Design' },
    type: { tr: 'İç mekân / Serbest çalışma', en: 'Interior / Freelance' },
    summary: {
      tr: 'Oturma düzeni bitkili adaların çevresinde şekillendi. Cam bölmelerin iki yanında devam eden ahşap ve metal yüzeylerle, iç mekân ile avlu arasında malzeme sürekliliği hedeflendi.',
      en: 'The seating layout was shaped around planted islands. With timber and metal surfaces continuing on both sides of the glass partitions, the design aims for material continuity between the interior and the courtyard.',
    },
    quip: {
      tr: 'Oturma düzeni bitkili adaların çevresinde kuruldu.',
      en: 'Seating arranged around planted islands.',
    },
    facts: [F(K.role, DESIGN_VIS), F(K.phase, { tr: 'Konsept', en: 'Concept' }), F(K.type, { tr: 'Serbest çalışma', en: 'Freelance' })],
    sections: [],
    gallery: [
      { cap: VIS },
      { cap: { tr: '01 Bar', en: '01 Bar' } },
      { cap: { tr: 'Avlu / Kısmi model görünüşü', en: 'Courtyard / Partial model view' } },
    ],
    tags: ['iç mekân', 'yeme-içme'],
  },
  {
    slug: 'cepmex', no: '07', group: 'work', year: '2025', accent: '#1F1F1F', mono: 'C',
    place: { tr: 'Aksaray', en: 'Aksaray' },
    title: { tr: 'Cepmex', en: 'Cepmex' },
    type: { tr: 'Ticari mekân / Tasarım görselleştirmesi', en: 'Retail / Design visualisation' },
    summary: {
      tr: 'Müşterinin Aksaray’daki alışılmış mağaza dilinin dışında bir mekân talebi, tasarımın çıkış noktasıydı. Organik tavan ve sergileme elemanlarıyla süreklilik kurarken ayna ve parlak yüzeylerle dar satış alanının derinlik algısını artırmayı hedefledim.',
      en: 'The client wanted a space unlike the usual shops in Aksaray, and that was the starting point. While creating continuity with an organic ceiling and display elements, I aimed to make the narrow sales floor feel deeper with mirrors and glossy surfaces.',
    },
    quip: {
      tr: 'Aynalar ve parlak yüzeyler dar mağazayı bir anda derinleştirdi. Proje uygulandı.',
      en: 'Mirrors and glossy surfaces made a narrow shop feel deep. The project was built.',
    },
    facts: [
      F(K.role, { tr: 'Mekân tasarımı, görselleştirme ve ustalar için açıklayıcı çizimler', en: 'Space design, visualisation and explanatory drawings for the craftsmen' }),
      F(K.phase, { tr: 'Tasarım → usta çizimleri → uygulandı', en: 'Design → drawings for the craftsmen → built' }),
      F(K.status, { tr: 'Uygulandı. Uygulama takibinde yer almadım.', en: 'Built. I was not involved in the construction follow-up.' }),
      F(K.year, '2025'),
    ],
    sections: [
      {
        h: { tr: 'Ustalarla tasarım iletişimi', en: 'Talking design with the craftsmen' },
        p: {
          tr: 'Ustalarla tasarım kararlarını paylaşmak için hazırladığım bu çizimler; kaplama düzenini, gizli kapıyı ve ışık kanalı ilişkisini açıklamaya yöneliktir.',
          en: 'I prepared these drawings to share design decisions with the craftsmen. They explain the cladding layout, the concealed door and how both relate to the light channel.',
        },
      },
    ],
    gallery: [
      { cap: { tr: 'Mağaza cephesi', en: 'Shopfront' } },
      { cap: { tr: 'İç mekân', en: 'Interior' } },
      { cap: { tr: '01 Işık kanallı kaplama ve gizli kapı', en: '01 Cladding with light channel and concealed door' } },
      { cap: { tr: '02 Işık kanallı ünite / Açıklayıcı yan görünüş', en: '02 Light-channel unit / Explanatory side elevation' } },
    ],
    tags: ['ticari', 'uygulandı'],
  },
  {
    slug: 'moda', no: '08', group: 'work', year: '2025', accent: '#C9A27E', mono: 'M',
    title: { tr: 'Moda Butik & Gelinlik', en: 'Fashion & Bridal Boutique' },
    type: { tr: 'Ticari mekân', en: 'Retail' },
    summary: {
      tr: 'Mağaza konsepti, iç mekân ve görselleştirme.',
      en: 'Store concept, interior design and visualisation.',
    },
    quip: {
      tr: 'Gelinlik ve moda butiği: merdiven bile vitrinin bir parçası.',
      en: 'A bridal and fashion boutique where even the stair is part of the display.',
    },
    facts: [F(K.role, { tr: 'Mağaza konsepti, iç mekân ve görselleştirme', en: 'Store concept, interior and visualisation' }), F(K.phase, { tr: 'Konsept', en: 'Concept' }), F(K.year, '2025')],
    sections: [],
    gallery: [
      { cap: VIS },
      { cap: { tr: '01 Merdiven', en: '01 Staircase' } },
      { cap: { tr: '02 Satış alanı', en: '02 Sales floor' } },
    ],
    tags: ['ticari', 'iç mekân'],
  },
  {
    slug: 'karma', no: '09', group: 'work', year: '2023 – 2024', office: 'Aktaş Mimarlık', accent: '#113F31', mono: 'K',
    title: { tr: 'Karma Kullanım', en: 'Mixed-Use Building' },
    type: { tr: 'Konut ve ticaret / Konsept tasarım', en: 'Residential & retail / Concept design' },
    summary: {
      tr: 'Tasarım, modelleme ve görselleştirme. Bina cephesi, ortak giriş ve konut iç mekânları.',
      en: 'Design, modelling and visualisation of the façade, the shared entrance and the apartment interiors.',
    },
    quip: {
      tr: 'Zeminde mağazalar, üstte evler. Girişler birbirinden ayrı.',
      en: 'Shops below, homes above, with separate entrances.',
    },
    facts: [F(K.office, 'Aktaş Mimarlık'), F(K.role, DESIGN_VIS), F(K.phase, { tr: 'Konsept', en: 'Concept' }), F(K.year, '2023 – 2024')],
    sections: [
      {
        h: { tr: 'Sokaktan içeriye', en: 'From the street inside' },
        p: {
          tr: 'Zemin kattaki ticari birimler ile üst katlardaki konutların girişleri ayrıştırıldı. Görselleştirmede, konutlara hizmet veren ortak giriş ele alınıyor.',
          en: 'The entrances of the ground-floor shops and the upper-floor apartments were separated. The visualisation shows the shared entrance that serves the apartments.',
        },
      },
    ],
    gallery: [
      { cap: { tr: 'Bina cephesi', en: 'Façade' } },
      { cap: { tr: '01 Ortak giriş', en: '01 Shared entrance' } },
      { cap: { tr: 'İşlev şeması: zeminde mağaza, üst katlarda konut', en: 'Programme diagram: shops at ground level, homes above' } },
    ],
    tags: ['konut', 'ticari'],
  },
  {
    slug: 'plan-cozumu', no: '10', group: 'work', year: '2026', accent: '#5C655F', mono: '⌗',
    title: { tr: 'Plan Çözümü ve Taslak Çalışmalar', en: 'Plan Studies & Draft Layouts' },
    type: { tr: 'Geriş / Merter Cem Apartmanı', en: 'Geriş / Merter Cem Apartments' },
    summary: {
      tr: 'Çeşitli kentsel dönüşüm projeleri ve yeni yapılar için taslak plan çalışmaları hazırladım. Mevcut yapıya ek alan kazandıran düzenlemeleri ve yeni yerleşimleri, ihtiyaç programı ve proje koşulları üzerinden geliştirdim.',
      en: 'I prepared draft plans for several urban-renewal projects and new buildings, developing extensions to existing buildings and new layouts from the brief and the project constraints.',
    },
    quip: {
      tr: 'Bu arsadan kaç daire çıkar? Taslak planlar burada.',
      en: 'How many flats fit on this plot? The draft plans are here.',
    },
    facts: [F(K.role, { tr: 'Taslak kat ve daire yerleşimleri, şartname', en: 'Draft floor and flat layouts, specification' }), F(K.phase, { tr: 'Fizibilite / ön tasarım', en: 'Feasibility / pre-design' }), F(K.year, '2026')],
    sections: [
      { h: { tr: '01 Geriş: mevcut proje üzerinde büyütme', en: '01 Geriş: extending an existing project' }, p: { tr: 'Konutun büyütülmesi kapsamında plan yerleşimlerini geliştirdim. Projenin uygulaması sürüyor.', en: 'I developed the plan layouts for enlarging the house. Construction is ongoing.' } },
      { h: { tr: '02 Merter Cem Apartmanı: taslak plan ve şartname', en: '02 Merter Cem Apartments: draft plan and specification' }, p: { tr: 'İstanbul’daki konut taslak çalışmalarından bir örnek. Kat ve daire yerleşimiyle birlikte teknik şartnamede malzeme ve uygulama esaslarını tarifledim.', en: 'One of my residential draft studies in Istanbul. Along with the floor and apartment layouts, I set out the materials and workmanship principles in the technical specification.' } },
    ],
    gallery: [
      { cap: { tr: '01 Geriş: B blok / Zemin kat yerleşiminden seçki', en: '01 Geriş: Block B / excerpt from the ground-floor layout' } },
      { cap: { tr: '02 Merter: Konut taslağı / Kat planından seçki', en: '02 Merter: Residential draft / excerpt from the floor plan' } },
    ],
    tags: ['plan', 'konut'],
  },
  {
    slug: 'ramsey', no: '11', group: 'work', year: '2021', office: 'Akrotes Mimarlık', accent: '#7A6A58', mono: 'R',
    title: { tr: 'Ramsey', en: 'Ramsey' },
    type: { tr: 'Mağaza / Modelleme ve görselleştirme', en: 'Store / Modelling and visualisation' },
    summary: {
      tr: 'Mağaza projesinin üç boyutlu modelini, yeni yerleşim ve istenen modüllere göre hazırladım.',
      en: 'I built the 3D model of the store according to the new layout and the requested modules.',
    },
    quip: { tr: '2021’den bir mağaza modeli: sergileme düzeni ve satış tezgâhı.', en: 'A store model from 2021: display layout and sales counter.' },
    facts: [F(K.office, 'Akrotes Mimarlık'), F(K.role, { tr: 'Üç boyutlu model ve görselleştirme', en: '3D model and visualisation' }), F(K.phase, { tr: 'Tasarım geliştirme', en: 'Design development' }), F(K.year, '2021')],
    sections: [],
    gallery: [
      { cap: { tr: '01 Sergileme düzeni', en: '01 Display layout' } },
      { cap: { tr: '02 Satış tezgâhı', en: '02 Sales counter' } },
    ],
    tags: ['ticari'],
  },
  {
    slug: 'cark', no: '12', group: 'work', year: '2026', accent: '#A4452A', mono: 'Ç',
    title: { tr: 'ÇARK Müzesi', en: 'ÇARK Museum' },
    type: { tr: 'Konsept proje / Yapay zekâ tasarımı', en: 'Concept project / Designed by AI' },
    summary: {
      tr: 'ÇARK, Menemen çömlekçiliği üzerine bir deneyim müzesi için hazırlanmış konsept projedir. Müzeyi yapay zekâ (Claude) tasarladı; gerçek bir arsası ya da işvereni yoktur. Ziyaretçi bir kabın yolunu yürür: nehir, toprak, çark, ateş ve kap. Aynı tasarım üç biçimde çalışıldı: sergi mekânı, Unreal Engine’de gezilebilir bir blokaj sahnesi ve tarayıcıda çalışan bir cephe aracı.',
      en: 'ÇARK (Turkish for “wheel”) is a concept project for an experience museum about the pottery of Menemen. The museum was designed by AI (Claude); it has no real site or client. Visitors walk the path of a pot: river, earth, wheel, fire and vessel. The same design was worked out in three forms: the exhibition space, an explorable blockout scene in Unreal Engine and a façade tool that runs in the browser.',
    },
    quip: {
      tr: 'Konsept bir çömlek müzesi: nehirden başlayan yol, ateşten geçip kaplara varıyor.',
      en: 'A concept pottery museum: a one-way path from river to vessel, with fire at its centre.',
    },
    facts: [
      F(K.role, { tr: 'Çalışma konularının seçimi: sergi, oyun sahnesi ve cephe aracı', en: 'Choice of the three areas to explore: exhibition, game scene and façade tool' }),
      F(K.phase, { tr: 'Konsept proje', en: 'Concept project' }),
      F({ tr: 'Yazılım', en: 'Software' }, 'Blender, Unreal Engine 5.7, three.js'),
      F({ tr: 'Yapay zekâ kullanımı', en: 'Use of AI' }, { tr: 'Konsepti, planı, sergi tasarımını, üç boyutlu modeli ve metinleri yapay zekâ üretti; renderlar görüntü üreten yapay zekâ ile işlendi. Cephe aracının kodunu da yapay zekâ yazdı.', en: 'AI produced the concept, the plan, the exhibition design, the 3D model and the texts; the renders were reworked with image-generating AI. AI also wrote the code of the façade tool.' }),
      F(K.year, '2026'),
    ],
    sections: [
      {
        h: { tr: 'Tek yönlü bir halka, ortada ateş', en: 'A one-way loop with fire at its centre' },
        p: {
          tr: 'Beş salon, ortadaki fırın kulesinin çevresinde döner. Kule dışarıdan çatının üstünde görünür, ama içine ancak dördüncü durakta girilir. Ziyaretçi önce malzemeyi, sonra hareketi, en son ısıyı tanır. İç mekânda yaklaşık 111 m süren yol başladığı fuayede biter; böylece giriş, danışma ve çıkış tek noktadan yönetilir.',
          en: 'Five galleries turn around the kiln tower in the middle. The tower is visible above the roof from outside, but visitors only enter it at the fourth stop. They meet the material first, then the movement and finally the heat. The indoor route is about 111 m long and ends in the foyer where it began, so entrance, information desk and exit are managed from a single point.',
        },
      },
      {
        h: { tr: 'Beş salon', en: 'Five galleries' },
        p: {
          tr: 'Nehir salonunda 342 pişmiş toprak damla, su aynasının üzerinde asılı durur. Toprak salonunun duvarı, çömlekçi kilinin geldiği katmanları büyütür. Çark salonunda 26 dilime ayrılmış dev bir kap, platformuyla birlikte döner. Ateş salonu tuğla fırın kulesinin içidir; ışık ocaktan ve tepe açıklığından gelir. Yol, Kap salonundaki ışıklı raf duvarının önünde sona erer.',
          en: 'In the River gallery, 342 terracotta drops hang above a reflecting pool. The wall of the Earth gallery magnifies the layers that potter’s clay comes from. In the Wheel gallery, a giant vessel cut into 26 slices turns with its platform. The Fire gallery is the inside of the brick kiln tower, lit by the hearth and the opening overhead. The path ends in the Vessel gallery, in front of an illuminated wall of shelves.',
        },
      },
      {
        h: { tr: 'Cephe bir kuralla üretilir', en: 'A façade generated by a rule' },
        p: {
          tr: 'Yapıyı pişmiş toprak çubuklar sarar. Çubukların aralığı ve dönüşü girişe ve pencereye yaklaştıkça değişir; derinlikleri çark izini andıran bir dalgayı izler. Müzede kullanılan ayar 735 çubuktan ve toplam 4.828 m uzunluktan oluşur. Kural, tarayıcıda çalışan bir araca dönüştürüldü: sürgü değiştikçe çubuk sayısı ve toplam uzunluk yeniden hesaplanır.',
          en: 'Terracotta bars wrap the building. Their spacing and rotation change as they approach the entrance and the window, and their depth follows a wave that recalls the marks left by a potter’s wheel. The setting used for the museum has 735 bars with a total length of 4,828 m. The rule was turned into a tool that runs in the browser: as the sliders move, the number of bars and the total length are recalculated.',
        },
      },
      {
        h: { tr: 'Unreal Engine sahnesi', en: 'The Unreal Engine scene' },
        p: {
          tr: 'Müze, aynı modelden Unreal Engine 5.7’ye aktarıldı. Sahne şu an blokaj aşamasındadır: mekân, ışık ve yürüme hazırdır, objeler ise basit yer tutuculardır. Ayrıntılı oyun objeleri henüz modellenmedi.',
          en: 'The museum was brought into Unreal Engine 5.7 from the same model. The scene is currently a blockout: the space, the lighting and the walking are in place, while the objects are simple placeholders. The detailed game assets have not been modelled yet.',
        },
      },
    ],
    demo: {
      href: 'demo/cark/',
      lang: 'tr', // arac arayuzu yalniz Turkce
      label: { tr: 'Cephe aracını aç', en: 'Open the façade tool' },
      note: {
        tr: 'Müzenin cephesini sürgülerle değiştirebileceğiniz tasarım aracı; yeni sekmede açılır. Taşıyıcı hesap içermez.',
        en: 'A design tool for changing the museum’s façade with sliders (Turkish interface); opens in a new tab. It does not include structural calculations.',
      },
    },
    film: {
      w: 864, h: 1080,
      title: { tr: 'Kısa film', en: 'Short film' },
      text: {
        tr: 'Film cepheden başlar ve ziyaretçinin sırasıyla beş salondan geçer: Nehir, Toprak, Çark, Ateş, Kap. Görüntüler sayfadaki renderlardan üretildi: her plan, tek bir karenin üzerinde yavaş bir kamera hareketidir. Süre 19 saniye, sesli.',
        en: 'The film starts at the façade and passes through the five galleries in the visitor’s order: River, Earth, Wheel, Fire, Vessel. It is made from the renders on this page: each shot is a slow camera move over a single still. 19 seconds, with sound; on-screen titles are in Turkish.',
      },
    },
    renderNote: {
      tr: 'Renderlar, kodla kurulan modelin Blender Cycles çıktısından hazırlandı; malzeme, ışık, bitki ve insanlar görüntü üreten yapay zekâ ile (Google Nano Banana 3) işlendi.',
      en: 'The renders started as Blender Cycles output of the code-built model; materials, light, planting and people were then reworked with image-generating AI (Google Nano Banana 3).',
    },
    gallery: [
      { cap: { tr: 'Giriş cephesi ve fırın kulesi', en: 'Entrance façade and kiln tower' } },
      { cap: { tr: '1 Nehir: su aynası ve asılı damlalar', en: '1 River: reflecting pool and hanging drops' } },
      { cap: { tr: '2 Toprak: katmanlı duvar ve dokunma masaları', en: '2 Earth: layered wall and touch tables' } },
      { cap: { tr: '3 Çark: dilimlere ayrılmış dev kap', en: '3 Wheel: the giant sliced vessel' } },
      { cap: { tr: '4 Ateş: fırın kulesinin içi', en: '4 Fire: inside the kiln tower' } },
      { cap: { tr: '5 Kap: ışıklı raf duvarı', en: '5 Vessel: the illuminated shelf wall' } },
      { cap: { tr: 'Pişmiş toprak çubuklardan cephe', en: 'The façade of terracotta bars' } },
      { cap: { tr: 'Çatısı kaldırılmış müze', en: 'The museum with its roof removed' } },
      { cap: { tr: 'Cephe aracı: tarayıcıda çalışan tasarım aracı', en: 'The façade tool running in the browser' } },
      { cap: { tr: 'Unreal Engine blokaj sahnesi: Nehir', en: 'Unreal Engine blockout scene: River' } },
      { cap: { tr: 'Unreal Engine blokaj sahnesi: Çark', en: 'Unreal Engine blockout scene: Wheel' } },
      { cap: { tr: 'Kat planı ve önerilen ziyaretçi rotası', en: 'Floor plan and suggested visitor route' } },
    ],
    tags: ['kültür', 'sergi', 'konsept'],
  },
  {
    slug: 'uygulama', no: '13', group: 'work', year: '2026', office: 'Aktaş Mimarlık', accent: '#3A4A5C', mono: '▦',
    place: { tr: 'Aksaray', en: 'Aksaray, Türkiye' },
    title: { tr: 'Uygulama Projesi', en: 'Construction Drawing Set' },
    type: { tr: 'Konut / Ruhsat ve uygulama projesi', en: 'Residential / Permit and construction drawings' },
    summary: {
      tr: 'Bodrum, zemin ve normal katlarda 16 daireli, asansörlü bir konut yapısının belediyeye sunulan mimari uygulama projesi. Kat planları 1/50, kesitler ve görünüşler, duvar, çatı, merdiven ve asansör detayları 1/20 ile 1/5 ölçeklerinde tek bir pafta setinde.',
      en: 'Architectural construction drawings, submitted to the municipality, for a 16-flat residential block with a lift and a basement car park. Floor plans at 1:50, sections and elevations, and wall, roof, stair and lift details at 1:20 and 1:5 in one sheet set.',
    },
    quip: {
      tr: 'Belediyeye giden pafta seti: plandan 1/5 merdiven detayına kadar.',
      en: 'The set that went to the municipality: from floor plan down to a 1:5 stair detail.',
    },
    facts: [
      F(K.office, 'Aktaş Mimarlık'),
      F(K.role, { tr: 'Mimari uygulama projesinin çizimi: kat planları, kesitler, görünüşler, detaylar, alan hesapları ve antet düzeni', en: 'Drawing the architectural construction set: floor plans, sections, elevations, details, area schedules and title blocks' }),
      F(K.phase, { tr: 'Ruhsat / uygulama projesi', en: 'Permit / construction documentation' }),
      F({ tr: 'Yazılım', en: 'Software' }, 'AutoCAD'),
      F(K.year, '2026'),
    ],
    sections: [
      {
        h: { tr: 'Pafta seti', en: 'The sheet set' },
        p: {
          tr: 'Set; vaziyet ve aplikasyon planı, kalıp planı, bodrum, zemin ve normal kat planları, çatı planı, A-A ve B-B kesitleri, dört cephe görünüşü ve detay paftasından oluşuyor. Her pafta aynı antet, ölçek ve katman düzeniyle çizildi; mahal listesi ve daire başına net ve brüt alanlar planların üzerinde.',
          en: 'The set comprises the site and setting-out plan, the structural layout, basement, ground and typical floor plans, the roof plan, sections A-A and B-B, four elevations and a detail sheet. Every sheet follows the same title block, scale and layer system; room schedules and net and gross areas for each flat sit on the plans.',
        },
      },
      {
        h: { tr: 'Ölçekten ölçeğe', en: 'From scale to scale' },
        p: {
          tr: 'Kat planlarında akslar, ölçüler ve kotlar; kesitlerde döşeme, çatı ve temel katmanları; detay paftasında dış ve iç duvar kesitleri 1/20, merdiven basamakları 1/5, asansör kuyusu ve makine dairesi 1/20 ölçekte çözüldü. Yangın, su yalıtımı, akustik ve erişilebilirlik notları ilgili paftalara işlendi.',
          en: 'The floor plans carry grids, dimensions and levels; the sections resolve the floor, roof and foundation build-ups; the detail sheet resolves the external and internal wall sections at 1:20, the stair treads at 1:5 and the lift shaft and machine room at 1:20. Fire, waterproofing, acoustic and accessibility notes are placed on the relevant sheets.',
        },
      },
    ],
    gallery: [
      { cap: { tr: 'Zemin kat planı / Ölçek 1/50', en: 'Ground-floor plan / Scale 1:50' } },
      { cap: { tr: 'A-A ve B-B kesitleri, dış ve iç duvar detayları', en: 'Sections A-A and B-B, external and internal wall details' } },
      { cap: { tr: 'Batı, güney, doğu ve kuzey cepheleri', en: 'West, south, east and north elevations' } },
      { cap: { tr: 'Detay paftası: kapı-pencere, çatı, ıslak hacim, merdiven ve asansör', en: 'Detail sheet: doors and windows, roof, wet room, stair and lift' } },
      { cap: { tr: 'Merdiven nokta detayları / Ölçek 1/5', en: 'Stair details / Scale 1:5' } },
    ],
    tags: ['konut', 'uygulama'],
  },
  {
    slug: 'kultur-muzesi', no: '14', group: 'academic', year: '2022 – 2023', accent: '#9C4A2C', mono: 'K',
    title: { tr: 'Kültür Müzesi', en: 'Museum of Culture' },
    type: { tr: 'Akademik proje', en: 'Academic project' },
    summary: {
      tr: 'Sergi, atölye, konferans salonu ve fuayeyi bir araya getiren kültür yapısı. Mimari tasarım, modelleme ve teknik çizimler.',
      en: 'A cultural building that brings together exhibition spaces, workshops, a conference hall and a foyer. Architectural design, modelling and technical drawings.',
    },
    quip: { tr: 'Eğrisel bir örtünün altında sergi, atölye ve konferans salonu.', en: 'Exhibitions, workshops and a conference hall under one curved roof.' },
    facts: [F(K.type, { tr: 'Akademik proje', en: 'Academic project' }), F(K.role, { tr: 'Mimari tasarım, modelleme ve teknik çizimler', en: 'Architectural design, modelling and technical drawings' }), F(K.year, '2022 – 2023'), F(K.phase, { tr: 'Konsept → teknik çizim', en: 'Concept → technical drawings' })],
    sections: [],
    gallery: [
      { cap: VIS },
      { cap: { tr: 'Örtü ve dış çeper: kaynak modelin ayrıştırılmış görünüşü', en: 'Roof and outer envelope: exploded view of the source model' } },
      { cap: { tr: 'Zemin kat / Genel plan', en: 'Ground floor / General plan' } },
      { cap: { tr: '01 Konferans salonu ve sahne', en: '01 Conference hall and stage' } },
      { cap: { tr: '02 Kütüphane ve okuma alanı', en: '02 Library and reading area' } },
    ],
    tags: ['kültür', 'akademik'],
  },
  {
    slug: 'konut-rezidans', no: '15', group: 'academic', year: '2023 – 2024', accent: '#2F5D45', mono: 'K',
    title: { tr: 'Konut ve Rezidans', en: 'Housing & Residences' },
    type: { tr: 'Akademik proje', en: 'Academic project' },
    summary: {
      tr: 'Mimarlık eğitimi sırasında geliştirilen bu çalışma, dört konut tipini ortak açık alanlar çevresinde bir araya getiren 16 blokluk bir yerleşkeyi ele alır. Tasarım, modelleme ve çizimler bana aittir.',
      en: 'Developed during my architectural studies, this project is a 16-block settlement that gathers four housing types around shared open spaces. The design, modelling and drawings are my own.',
    },
    quip: { tr: '16 blok, 4 konut tipi, ortak açık alanlar. Tüm çizimler bana ait.', en: '16 blocks, 4 housing types, shared open spaces. All drawings are my own.' },
    facts: [F(K.type, { tr: 'Akademik proje', en: 'Academic project' }), F(K.role, { tr: 'Tasarım, modelleme ve çizimler', en: 'Design, modelling and drawings' }), F(K.year, '2023 – 2024'), F(K.phase, { tr: 'Konsept → teknik çizim', en: 'Concept → technical drawings' })],
    sections: [
      { h: { tr: 'Yerleşim ve açık alanlar', en: 'Layout & open spaces' }, p: { tr: 'Konut tipleri ortak açık alanlar çevresinde gruplandı: 1+1 (2 yapı), 2+1 (8 yapı), 3+1 (2 yapı), 4+1 (4 yapı). Çalışma, eğitim sürecindeki tasarım ve planlama yaklaşımımı yansıtır.', en: 'The housing types are grouped around shared open spaces: 1+1 (2 buildings), 2+1 (8), 3+1 (2) and 4+1 (4). The work reflects my approach to design and planning during my studies.' } },
    ],
    gallery: [
      { cap: VIS },
      { cap: { tr: 'Yerleşim modeli', en: 'Site model' } },
      { cap: { tr: 'Konut tipleri ve ortak açık alanlar / Vaziyet planı', en: 'Housing types and shared open spaces / Site plan' } },
      { cap: { tr: '3+1 / Ara kat: üst soldaki daire', en: '3+1 / Typical floor: upper-left apartment' } },
      { cap: { tr: '4+1 / Ara kat: daire ve çekirdek bağlantısı', en: '4+1 / Typical floor: apartment and core connection' } },
      { cap: { tr: '1+1 yapı tipi / A-A kesiti', en: '1+1 building type / Section A-A' }, ground: 0.784 },
    ],
    tags: ['konut', 'akademik'],
  },
  {
    slug: 'lojistik', no: '16', group: 'academic', year: '2023', accent: '#3E7C8C', mono: 'L',
    title: { tr: 'Lojistik Merkezi', en: 'Logistics Centre' },
    type: { tr: 'Akademik proje', en: 'Academic project' },
    summary: {
      tr: 'Tren garı, yolcu alanları ve peronlar. Mimari tasarım, modelleme, görselleştirme ve teknik çizimler.',
      en: 'A railway station with passenger areas and platforms. Architectural design, modelling, visualisation and technical drawings.',
    },
    quip: { tr: 'Tren garı, yolcu holü ve peronlar.', en: 'A station, its passenger hall and platforms.' },
    facts: [F(K.type, { tr: 'Akademik proje', en: 'Academic project' }), F(K.role, { tr: 'Mimari tasarım, modelleme, görselleştirme ve teknik çizimler', en: 'Architectural design, modelling, visualisation and technical drawings' }), F(K.year, '2023'), F(K.phase, { tr: 'Konsept → teknik çizim', en: 'Concept → technical drawings' })],
    sections: [],
    gallery: [
      { cap: VIS },
      { cap: VIS },
      { cap: { tr: 'Yolcu holü ve peronlar / Zemin kat genel planı', en: 'Passenger hall and platforms / Ground-floor plan' } },
      { cap: { tr: 'A-A kesiti', en: 'Section A-A' }, ground: 0.752 },
    ],
    tags: ['ulaşım', 'akademik'],
  },
];

const TOOL_NOTE = {
  tr: 'İhtiyaçları ve işleyişi ben belirledim; Codex desteğiyle geliştirdim. Geliştirme ortamında çalışıyor; henüz sahada kullanıma alınmadı.',
  en: 'I defined the requirements and the workflow and developed it with the help of Codex. It runs in a development environment and is not yet in use on site.',
};
const USER = { tr: 'Kullanıcı', en: 'User' };
const TOOL = { tr: 'Araç', en: 'Tool' };

export const TOOLS = [
  {
    slug: 'is-plani', no: 'A1', group: 'tool', accent: '#113F31', mono: '₺',
    title: { tr: 'İş Planı ve Maliyet', en: 'Work Plan & Cost' },
    type: { tr: 'Proje için geliştirdiğim araç', en: 'A tool I built for projects' },
    summary: {
      tr: 'Proje başlangıcında işin kapsamını tanımlamak, gerekli iş kalemlerini atlamamak ve metrajı takvimle ilişkilendirmek amacıyla geliştirdim. Araç, bu bilgileri birim fiyatlarla birleştirerek iş programı ve maliyet oluşturuyor.',
      en: 'I built it to define the scope at the start of a project, avoid missing work items and link quantities to the schedule. The tool combines this information with unit prices to produce a work programme and a cost estimate.',
    },
    quip: { tr: 'Metraj, iş programı ve maliyet tek araçta. Codex desteğiyle geliştirildi.', en: 'Quantities, schedule and cost in one tool, developed with Codex.' },
    steps: [
      { who: USER, h: { tr: 'İşin türünü seçer', en: 'Chooses the type of work' }, p: { tr: 'İnce tadilat ya da sıfırdan bina gibi işin kapsamı belirlenir.', en: 'The scope is set, e.g. a light renovation or a new building.' } },
      { who: TOOL, h: { tr: 'İlgili iş kalemlerini getirir', en: 'Brings up the relevant work items' }, p: { tr: 'Seçilen işe göre ihtiyaç duyulabilecek imalatları listeler.', en: 'Lists the works likely to be needed for the chosen job.' } },
      { who: USER, h: { tr: 'Metrajı ve varsa birim fiyatları girer', en: 'Enters quantities and any unit prices' }, p: { tr: 'Her iş kaleminin miktarı, liste üzerinden tek tek tamamlanır.', en: 'The quantity of each item is filled in one by one from the list.' } },
      { who: TOOL, h: { tr: 'İş programını ve maliyeti oluşturur', en: 'Builds the work programme and cost' }, p: { tr: 'Kalemleri takvime yerleştirir; fiyatı girilen imalatların toplamını hesaplar.', en: 'Places the items on a timeline and totals the cost of the priced works.' } },
    ],
    output: { tr: 'İş kalemi ve metraj listesi + iş programı. Birim fiyatlar girildiğinde maliyet toplamı.', en: 'Work items and quantity list + work programme. Total cost once unit prices are entered.' },
    note: TOOL_NOTE,
    facts: [], sections: [], gallery: [], tags: ['araç'],
  },
  {
    slug: 'arsa-video', no: 'A2', group: 'tool', accent: '#C34F2A', mono: '▶',
    title: { tr: 'Arsa Tanıtım Videosu', en: 'Plot Promo Video' },
    type: { tr: 'Proje için geliştirdiğim araç', en: 'A tool I built for projects' },
    summary: {
      tr: 'Arsa özelliklerini ve yakın çevre ilişkilerini tek bir videoda sunan bir tanıtım otomasyonu. Konum işaretleme, kuş uçumu mesafe bilgisi ve uydu görseli düzenini aynı akışta birleştiriyor.',
      en: 'A promo automation that presents a plot’s features and its surroundings in a single video, combining location markers, straight-line distances and a satellite-image layout in one flow.',
    },
    quip: { tr: 'Arsayı seç; çevre, mesafeler ve uydu görseli tek videoda.', en: 'Pick a plot; surroundings, distances and satellite view in one video.' },
    steps: [
      { who: USER, h: { tr: 'Arsayı seçer, özelliklerini girer', en: 'Selects the plot and enters its features' }, p: { tr: 'Konum ve tanıtımda kullanılacak arsa bilgileri belirlenir.', en: 'The location and the plot details for the promo are set.' } },
      { who: TOOL, h: { tr: 'Yakın çevredeki önemli noktaları bulur', en: 'Finds key places nearby' }, p: { tr: 'Bu noktaları, arsaya kuş uçumu mesafeleriyle birlikte belirler.', en: 'Identifies them along with their straight-line distances to the plot.' } },
      { who: TOOL, h: { tr: 'Uydu görseline işler', en: 'Maps them on the satellite image' }, p: { tr: 'Arsayı, çevredeki konumları ve mesafeleri görsel üzerinde düzenler.', en: 'Lays out the plot, the nearby places and the distances on the image.' } },
      { who: TOOL, h: { tr: 'Tanıtım videosunu oluşturur', en: 'Generates the promo video' }, p: { tr: 'İşaretlenmiş uydu görüntüsünü ve arsa özelliklerini videoda birleştirir.', en: 'Combines the marked satellite image and the plot features into a video.' } },
    ],
    output: { tr: 'İşaretlenmiş uydu görseli + tanıtım videosu.', en: 'Marked satellite image + promo video.' },
    note: TOOL_NOTE,
    facts: [], sections: [], gallery: [], tags: ['araç'],
  },
];

/** Tum kayitlar (projeler + araclar) tek listede, portfolyo sirasinda. */
export const ALL = [...PROJECTS, ...TOOLS];
const BY_SLUG = new Map(ALL.map((p) => [p.slug, p]));
export const getItem = (slug) => BY_SLUG.get(slug);
export const indexOf = (slug) => ALL.findIndex((p) => p.slug === slug);
export const neighbours = (slug) => {
  const i = indexOf(slug);
  return { prev: ALL[(i - 1 + ALL.length) % ALL.length], next: ALL[(i + 1) % ALL.length] };
};
/** Proje gorsel listesi: [{url, srcset, w, h, alpha, kind, cap, ground?, pins?, scale?}]. ground: kesitte ±0.00 cizgisinin yuksekligi (0-1). pins: cizim gezgini notlari (pins.js). */
export function galleryOf(slug) {
  const item = getItem(slug);
  const media = MEDIA[slug] || [];
  return media.map((m, i) => ({
    url: imgUrl(slug, i, m.hi ? 2400 : 1600), url800: imgUrl(slug, i, 800), srcset: imgSrcset(slug, i),
    w: m.w, h: m.h, alpha: m.alpha, kind: m.kind, cap: item?.gallery?.[i]?.cap, ground: item?.gallery?.[i]?.ground,
    pins: PINS[slug]?.[i]?.pins || null, scale: PINS[slug]?.[i]?.scale || null,
  }));
}
/** Kapak gorseli (yoksa null) */
export const coverOf = (slug) => galleryOf(slug)[0] || null;
