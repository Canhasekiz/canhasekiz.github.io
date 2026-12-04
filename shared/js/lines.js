// Maskot replikleri (TR/EN). Taslak OmniRoute'ta yazildi, elle duzeltildi.
// {title} yer tutucusu: fill(line, { title }) ile doldurulur.
// Temalar bunlari kullanir; ihtiyaca gore kendi dosyalarinda ek satir yazabilir.
import { t } from './i18n.js';

export const fill = (line, vars = {}) => t(line).replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? t(vars[k]) : ''));
export const pick = (arr, i = null) => arr[i == null ? Math.floor(Math.random() * arr.length) : i % arr.length];

export const LINES = {
  kubo: {
    name: { tr: 'Kübo', en: 'Kubo' },
    intro: [
      { tr: 'Merhaba, ben Kübo! Bodrum’un beyaz küp evlerinden biriyim.', en: 'Hi, I’m Kubo! One of Bodrum’s little white cube houses.' },
      { tr: 'Bu atölyede Ahmet Can’ın projeleri raflarda: pafta ruloları ve maketler.', en: 'In this studio, Ahmet Can’s projects sit on the shelves: drawing rolls and models.' },
      { tr: 'Birine tıkla ya da ok tuşlarıyla seçip Enter’a bas. Çizim masasına geçelim!', en: 'Click one, or pick with the arrow keys and press Enter. Off to the drawing table!' },
    ],
    idle: [
      { tr: 'Bir ruloya tıkla, masada açalım.', en: 'Click a roll and we’ll open it on the table.' },
      { tr: 'Sesi açarsan proje bir şarkıyla açılıyor. Söylemedi deme!', en: 'Turn the sound on and each project opens with a song. Just saying!' },
      { tr: 'Pencerelerimden deniz görünüyor. Ama raflar daha ilginç.', en: 'I can see the sea from my windows. The shelves are more fun, though.' },
      { tr: 'Hazır mısın? Bir proje seç, kâğıt kendini çizsin.', en: 'Ready? Pick a project and let the paper draw itself.' },
    ],
    hover: { tr: '{title}. Tıkla, masaya serelim.', en: '{title}. Click and we’ll spread it on the table.' },
    opening: [
      { tr: '{title} açılıyor… Müzik!', en: 'Opening {title}… Music!' },
      { tr: 'Kâğıt kendini çiziyor: {title}.', en: 'The paper is drawing itself: {title}.' },
      { tr: 'Rulo masada. {title}, buyurun!', en: 'Roll’s on the table. Here’s {title}!' },
    ],
    back: [
      { tr: 'Tekrar hoş geldin! Raflarda daha çok proje var.', en: 'Welcome back! There’s more on the shelves.' },
      { tr: 'Başka bir ruloya bakalım mı?', en: 'Shall we look at another roll?' },
      { tr: 'Masa temizlendi, sıradaki gelsin.', en: 'Table’s clear. Next one, please.' },
    ],
    about: { tr: 'Ahmet Can’ı tanıyalım.', en: 'Let’s meet Ahmet Can.' },
    contact: { tr: 'İletişim bilgileri burada. Bir mesaj uzağında!', en: 'Here’s how to reach him. Just a message away!' },
    muted: { tr: 'Ses kapalı. Şarkılı geçiş için sağ üstten sesi açabilirsin.', en: 'Sound is off. Turn it on (top right) for the song transition.' },
  },
  piko: {
    name: { tr: 'Piko', en: 'Piko' },
    intro: [
      { tr: 'Bip bop! Ben Piko, bu odanın konsoluyum.', en: 'Beep boop! I’m Piko, the console of this room.' },
      { tr: 'Her kartuşta Ahmet Can’ın bir projesi var. Televizyon da hazır.', en: 'Every cartridge holds one of Ahmet Can’s projects. The TV is ready too.' },
      { tr: 'Bir kartuşa tıkla ya da ok tuşlarıyla seçip Enter’a bas. Gerisi bende!', en: 'Click a cartridge, or pick with the arrow keys and press Enter. I’ll do the rest!' },
    ],
    idle: [
      { tr: 'Kartuşu ver, televizyonu ben açarım.', en: 'Hand me a cartridge, I’ll switch on the TV.' },
      { tr: 'Ses kapalıysa 8-bit müziği kaçırıyorsun!', en: 'If the sound is off, you’re missing the 8-bit tunes!' },
      { tr: 'Ok tuşları da çalışıyor. Dene bakalım.', en: 'Arrow keys work too. Give it a go.' },
      { tr: 'Oyuncu 1 hazır mı? Bir kartuş seç.', en: 'Player 1 ready? Pick a cartridge.' },
    ],
    hover: { tr: '{title}. Tıkla, takalım!', en: '{title}. Click to plug it in!' },
    opening: [
      { tr: '{title} yükleniyor… bip bip!', en: 'Loading {title}… beep beep!' },
      { tr: 'Televizyon ısınıyor: {title}.', en: 'TV warming up: {title}.' },
      { tr: 'Kartuş yerinde. {title}, başla!', en: 'Cartridge in. {title}, start!' },
    ],
    back: [
      { tr: 'Ana menüye döndük. Kartuşlar seni bekliyor.', en: 'Back to the main menu. The cartridges are waiting.' },
      { tr: 'Bir kartuş daha dener misin?', en: 'Want to try another cartridge?' },
      { tr: 'Kayıt alındı. Yeni tura hazırım.', en: 'Progress saved. Ready for the next round.' },
    ],
    about: { tr: 'Oyuncu profili yükleniyor: Ahmet Can.', en: 'Loading player profile: Ahmet Can.' },
    contact: { tr: 'İletişim ekranı açılıyor. Bağlantı kur!', en: 'Opening the contact screen. Connect!' },
    muted: { tr: 'Ses kapalı. Chiptune için sağ üstten sesi aç.', en: 'Sound is off. Turn it on (top right) for the chiptune.' },
  },
  mini: {
    name: { tr: 'Mini', en: 'Mini' },
    intro: [
      { tr: 'Merhaba, ben Mini. 1/100 ölçekli bir maket figürüyüm.', en: 'Hi, I’m Mini, a 1:100 scale model figure.' },
      { tr: 'Masadaki her maket Ahmet Can’ın bir projesi. Benim için hepsi gökdelen!', en: 'Every model on this table is one of Ahmet Can’s projects. To me they’re all skyscrapers!' },
      { tr: 'Bir makete tıkla ya da ok tuşlarıyla seçip Enter’a bas. İçine gireceğiz.', en: 'Click a model, or pick with the arrow keys and press Enter. We’ll go inside.' },
    ],
    idle: [
      { tr: 'Bir makete tıkla, birlikte içine girelim.', en: 'Click a model and we’ll step inside together.' },
      { tr: 'Masayı sürükleyerek çevirebilirsin.', en: 'Drag to turn the table.' },
      { tr: 'Ok tuşları da çalışıyor. Ben burada bekliyorum.', en: 'Arrow keys work too. I’ll wait right here.' },
      { tr: 'Bu ölçekte her kapı bir dev gibi. Hangisine girelim?', en: 'At this scale every door is a giant. Which one shall we enter?' },
    ],
    hover: { tr: '{title}. Tıkla, içine girelim.', en: '{title}. Click and we’ll go in.' },
    opening: [
      { tr: '1/100’den 1/1’e: {title}.', en: 'From 1:100 to 1:1: {title}.' },
      { tr: '{title} büyüyor… Kemerleri bağla!', en: '{title} is growing… Buckle up!' },
      { tr: 'Küçük kapıdan giriyoruz: {title}.', en: 'In through the tiny door: {title}.' },
    ],
    back: [
      { tr: 'Masaya döndük. Maketler yerinde.', en: 'Back at the table. The models are all here.' },
      { tr: 'Başka bir makete bakalım mı?', en: 'Shall we look at another model?' },
      { tr: 'Bacaklarım yoruldu ama bir tur daha atarım.', en: 'My legs are tired, but I’m up for one more.' },
    ],
    about: { tr: 'Bu projelerin mimarını tanıyalım.', en: 'Let’s meet the architect behind these projects.' },
    contact: { tr: 'İletişim bilgileri burada. Ölçeğe gerek yok!', en: 'Here’s how to reach him. No scale needed!' },
    muted: { tr: 'Ses kapalı. Ortam sesleri için sağ üstten açabilirsin.', en: 'Sound is off. Turn it on (top right) for ambient sound.' },
  },
};
