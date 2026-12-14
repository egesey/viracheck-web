// Yat sayfasındaki sohbet kutusu (ana sitede, viracheck.com.tr/tanitim/yat-*.html).
// Kutu kendi gölge DOM'unda çizilir: ana sitenin stilleri buraya, buradakiler ana siteye karışmaz.
//
//   kur(el, { ortakId, hizmetId, yatAd, sahip:{ad,bas}, talep(): talep|null, talepDegisti(f), ref, dil:'tr'|'en'|'de'|… })
//
// dil:'en' (yacht-*.html) kutunun bütün yazılarını İngilizce yapar; de/ru/ar/fa/fr/es için sohbet-dil.js. Sözleşmenin kendisi (teklif-gorunum.js)
// hukuki metin olduğu için Türkçe kalır; bunu İngilizce kutu açıkça söyler.
//
// Hâller: giriş/ilk mesaj (talep + mesaj → s.baslat) · sohbet (mesajlar, teklif kartları, ödeme adımları)
// · sözleşme (teklifin tamamı ve onay; kutunun içinde tam görünüm, açılır pencere yok) · kendi ilanı.
import { adres, auth, bosalt, cagir, durumRozeti, googleGiris, h, hizmetZamani, kullanici, hesapIleGiris, onayIste, sessizOturum, telefonKarti, tl } from '../uyg.js';
import { onayKarti, teklifKartlari } from '../teklif-gorunum.js';
import { EK_ORG_YAZI, EK_YAZI } from './sohbet-dil.js';

const ARALIK = 4000;
const YAZI = {
  tr: {
    yerel: 'tr-TR',
    aylar: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
    donem: { gunduz: 'Gündüz', gun_batimi: 'Gün batımı', gece: 'Gece', sabah: 'Sabah', ogleden_sonra: 'Öğleden sonra', tam_gun: 'Tam gün' },
    bugun: 'Bugün', dun: 'Dün', saat: (n) => `${n} saat`, kisi: (n) => `${n} kişi`,
    tum: 'Tüm mesajlarım', yazin: 'Yat sahibine yazın', mesajiniz: 'Mesajınız',
    ilkYer: (yat) => `Merhaba, ${yat} için müsait misiniz? Rota, ikram ve kalkış saati hakkında bilgi almak istiyorum.`,
    gonderDug: 'Talebi ve mesajı gönder', googleDug: 'Google ile devam et ve gönder',
    tarihYok: ['Henüz tarih seçmediniz. ', 'Tarih ve saati seçin', ' — talebiniz mesajla birlikte gider.'],
    hesapVar: 'Daha önce yazdınız mı? ', hesapDevam: 'Hesabınızla devam edin',
    talepYer: (zaman, kisi, yat) => `Merhaba, ${zaman} için ${kisi} kişiyiz. ${yat} müsait mi? Rota ve ikram seçeneklerinizi de öğrenmek isterim.`,
    aralik: (a, b) => `${a} – ${b} arası`, saatte: (t, s) => `${t} saat ${s}`,
    onceTarih: 'Önce tarih seçin; yat sahibi uygunluğu buna göre yanıtlar.', gonderiliyor: 'Gönderiliyor…',
    karsilama: (yat) => `Merhaba! ${yat} hakkında merak ettiğiniz her şeyi buradan sorabilirsiniz. Tarih ve kişi sayınızı seçip yazın; uygunluğu ve kesin fiyatı size teklif olarak göndereyim.`,
    yatSahibi: 'Yat sahibi', talebiniz: 'Talebiniz',
    kuralGirisli: 'Yat sahibine yalnızca adınız görünür. Telefon, IBAN, e-posta ve bağlantı paylaşılamaz.',
    kuralGirissiz: 'Google ile tek dokunuşla giriş; şifre yok. Yat sahibine yalnızca adınız görünür, telefon ve e-postanız paylaşılmaz.',
    yazYer: 'Mesajınızı yazın…', mesaj: 'Mesaj', gonder: 'Gönder',
    kuralSohbet: 'Telefon, IBAN, e-posta ve bağlantı paylaşılamaz. Ödeme bilgisi yalnızca onayladığınız sözleşmede yer alır.',
    talep: 'Talep', gecersiz: 'Bu teklif artık geçerli değil.', incele: 'Sözleşmeyi incele ve onayla',
    odedim: 'Ödemeyi yaptım', odediniz: { soru: 'Ödemeyi yaptınız mı?', aciklama: 'Yalnızca sözleşmede yazan, doğrulanmış hesaba yapılan ödemeyi bildirin.', evet: 'Evet, ödedim' }, sozlesmeAc: 'Sözleşmeyi aç',
    teklif: 'Rezervasyon teklifi', toplam: 'Toplam', kapora: 'Kapora', acik: 'Sohbet açık',
    hazirlaniyor: 'Sözleşme hazırlanıyor…', don: 'Sohbete dön', sozlesme: 'Rezervasyon sözleşmesi', sozlesmeDil: '',
    tel: {},
    iptalIade: 'İptal / iade', iadeAyrinti: 'İptal ve iade ayrıntıları',
    sizin: 'Sizin ilanınız', buSizin: 'Bu ilan sizin',
    buSizinM: 'Müşterilerinizin bu yat için yazdığı mesajları ve tekliflerinizi Mesajlar sayfasında görürsünüz.', git: 'Mesajlara git',
    durum: {},
    hata: {},
  },
  en: {
    yerel: 'en-GB',
    aylar: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    donem: { gunduz: 'Daytime', gun_batimi: 'Sunset', gece: 'Evening', sabah: 'Morning', ogleden_sonra: 'Afternoon', tam_gun: 'Full day' },
    bugun: 'Today', dun: 'Yesterday', saat: (n) => `${n} ${n === 1 ? 'hour' : 'hours'}`, kisi: (n) => `${n} ${n === 1 ? 'guest' : 'guests'}`,
    tum: 'All my messages', yazin: 'Message the owner', mesajiniz: 'Your message',
    ilkYer: (yat) => `Hello, is ${yat} available? I would like to know more about the route, refreshments and departure time.`,
    gonderDug: 'Send request and message', googleDug: 'Continue with Google and send',
    tarihYok: ['You have not chosen a date yet. ', 'Choose a date and time', ' — your request is sent with your message.'],
    hesapVar: 'Written before? ', hesapDevam: 'Continue with your account',
    talepYer: (zaman, kisi, yat) => `Hello, we are ${kisi} ${kisi === 1 ? 'guest' : 'guests'} for ${zaman}. Is ${yat} available? I would also like to hear about your route and refreshment options.`,
    aralik: (a, b) => `${a} – ${b}`, saatte: (t, s) => `${t} at ${s}`,
    onceTarih: 'Choose a date first; the owner replies with availability for that date.', gonderiliyor: 'Sending…',
    karsilama: (yat) => `Hello! Ask me anything about ${yat} here. Choose your date and number of guests and write to me; I will send you availability and the final price as an offer.`,
    yatSahibi: 'Yacht owner', talebiniz: 'Your request',
    kuralGirisli: 'The owner sees only your name. Phone numbers, IBANs, email addresses and links cannot be shared.',
    kuralGirissiz: 'Sign in with Google in one tap; no password. The owner sees only your name; your phone number and email are not shared.',
    yazYer: 'Write your message…', mesaj: 'Message', gonder: 'Send',
    kuralSohbet: 'Phone numbers, IBANs, email addresses and links cannot be shared. Payment details appear only in the contract you confirm.',
    talep: 'Request', gecersiz: 'This offer is no longer valid.', incele: 'Review and confirm the contract',
    odedim: 'I have paid', odediniz: { soru: 'Have you paid?', aciklama: 'Report only a payment made into the verified account written in the contract.', evet: 'Yes, I have paid', vazgec: 'Cancel' }, sozlesmeAc: 'Open the contract',
    teklif: 'Booking offer', toplam: 'Total', kapora: 'Deposit', acik: 'Chat open',
    hazirlaniyor: 'Preparing the contract…', don: 'Back to chat', sozlesme: 'Booking contract',
    sozlesmeDil: 'The contract is a legal document in Turkish, under Turkish law. Please read it carefully, using a translation tool if needed, before you confirm.',
    tel: { baslik: 'Owner’s phone', not: 'The number in your contract. Call about the meeting point, route or weather.', ara: 'Call' },
    iadeDurum: { talep: 'Refund requested', onaylandi: 'Cancelled · refund due', yapildi: 'Owner sent the refund', tamamlandi: 'Cancelled · refunded', iadesiz: 'Cancelled · no refund', uyusmazlik: 'Under review by ViraCheck', kapandi: 'Cancelled · closed by ViraCheck' },
    iptalIade: 'Cancel / refund', iadeAyrinti: 'Cancellation and refund details',
    sizin: 'Your listing', buSizin: 'This listing is yours',
    buSizinM: 'You will find your guests’ messages and your offers for this yacht on the Messages page.', git: 'Go to messages',
    durum: {
      teklif: 'Awaiting confirmation', onaylandi: 'Confirmed · awaiting payment', odeme_bildirildi: 'Guest reported payment',
      odeme_alindi: 'Payment received', tamamlandi: 'Completed', iptal: 'Cancelled', geri_cekildi: 'Offer withdrawn', suresi_doldu: 'Offer expired',
    },
    // Sunucunun Türkçe hata yazıları; bilinmeyen bir yazı olduğu gibi gösterilir.
    hata: {
      'Bu hizmet veren şu an mesaj kabul etmiyor.': 'This provider is not accepting messages right now.',
      'Boş mesaj gönderilemez.': 'You cannot send an empty message.',
      'Bu ilan şu an mesaj kabul etmiyor.': 'This listing is not accepting messages right now.',
      'Bu tekne ya da hizmet şu an mesaj kabul etmiyor.': 'This yacht is not accepting messages right now.',
      'Teklif bulunamadı.': 'Offer not found.',
      'Kendi teknenize mesaj gönderemezsiniz.': 'You cannot message your own yacht.',
      'Teklifi yalnızca müşteri onaylayabilir.': 'Only the guest can confirm the offer.',
      'Bugün çok sayıda yeni sohbet başlattınız; yarın yeniden deneyin.': 'You have started many new chats today; please try again tomorrow.',
      'Çok hızlı mesaj gönderiyorsunuz; biraz bekleyin.': 'You are sending messages too quickly; please wait a moment.',
      'Tarih seçin.': 'Choose a date.',
      'Geçmiş bir tarih seçilemez.': 'You cannot choose a past date.',
      'Çıkış tarihi girişten sonra olmalı.': 'The leaving day must be after the boarding day.',
      'Saat geçersiz.': 'Invalid time.',
      'Süre 1 ile 24 saat arasında olmalı.': 'Duration must be between 1 and 24 hours.',
      'Kişi sayısı geçersiz.': 'Invalid number of guests.',
    },
    engel: 'For your safety, phone numbers, IBANs, card numbers, email addresses and links cannot be shared in messages. Payment details appear only in the confirmed booking document.',
  },
};
// Organizasyon sayfalarında (karsi: 'organizator') karşı taraf yat sahibi değil, organizatördür.
const ORG_YAZI = {
  tr: {
    yazin: 'Organizatöre yazın', yatSahibi: 'Organizatör',
    ilkYer: (ad) => `Merhaba, ${ad} için müsait misiniz? Tema, süsleme ve ekstralar hakkında bilgi almak istiyorum.`,
    talepYer: (zaman, kisi, ad) => `Merhaba, ${zaman} için ${kisi} kişiyiz. ${ad} organizasyonu için müsait misiniz? Tema ve ekstraları da konuşmak isterim.`,
    karsilama: (ad) => `Merhaba! ${ad} hakkında merak ettiğiniz her şeyi buradan sorabilirsiniz. Tarih ve kişi sayınızı seçip yazın; uygunluğu ve kesin fiyatı size teklif olarak göndereyim.`,
    kuralGirisli: 'Organizatöre yalnızca adınız görünür. Telefon, IBAN, e-posta ve bağlantı paylaşılamaz.',
    kuralGirissiz: 'Google ile tek dokunuşla giriş; şifre yok. Organizatöre yalnızca adınız görünür, telefon ve e-postanız paylaşılmaz.',
    tel: { baslik: 'Organizatörün telefonu', not: 'Sözleşmedeki numara. Kurulum, tema ve saat için arayabilirsiniz.' },
    buSizinM: 'Müşterilerinizin bu organizasyon için yazdığı mesajları ve tekliflerinizi Mesajlar sayfasında görürsünüz.',
  },
  en: {
    yazin: 'Message the organiser', yatSahibi: 'Organiser',
    ilkYer: (ad) => `Hello, are you available for ${ad}? I would like to know more about the theme, decorations and extras.`,
    talepYer: (zaman, kisi, ad) => `Hello, we are ${kisi} ${kisi === 1 ? 'guest' : 'guests'} for ${zaman}. Are you available for ${ad}? I would also like to discuss the theme and extras.`,
    karsilama: (ad) => `Hello! Ask me anything about ${ad} here. Choose your date and number of guests and write to me; I will send you availability and the final price as an offer.`,
    kuralGirisli: 'The organiser sees only your name. Phone numbers, IBANs, email addresses and links cannot be shared.',
    kuralGirissiz: 'Sign in with Google in one tap; no password. The organiser sees only your name; your phone number and email are not shared.',
    tel: { baslik: 'Organiser’s phone', not: 'The number in your contract. Call about the set-up, theme or timing.', ara: 'Call' },
    buSizinM: 'You will find your guests’ messages and your offers for this event on the Messages page.',
  },
};
// Ek diller: İngilizcenin üstüne (eksik anahtar İngilizce görünür).
for (const [d, y] of Object.entries(EK_YAZI)) YAZI[d] = { ...YAZI.en, ...y, odediniz: { ...YAZI.en.odediniz, ...y.odediniz } };
for (const [d, y] of Object.entries(EK_ORG_YAZI)) ORG_YAZI[d] = y;
let L = YAZI.tr;
let DIL = 'tr';
/** Rezervasyon sitesine bağlantı: kutunun diliyle açılır (?dil=). */
const git = (yol) => { const u = new URL(adres(yol)); u.searchParams.set('dil', DIL); return u.href; };
const hataYazi = (e) => {
  const m = String(e?.message ?? e ?? '');
  if (L.yerel === 'tr-TR') return m;
  if (m.startsWith('Güvenliğiniz için mesajlarda')) return L.engel;
  return L.hata[m] ?? m;
};
const tutar = (kurus) => (L.yerel === 'tr-TR' ? tl(kurus) : `₺${((kurus ?? 0) / 100).toLocaleString(L.yerel, { maximumFractionDigits: 2, numberingSystem: 'latn' })}`);
const saat = (ms) => new Date(ms).toLocaleTimeString(L.yerel, { timeZone: 'Europe/Istanbul', hour: '2-digit', minute: '2-digit' });
const gunAdi = (ms) => {
  const d = new Date(ms), b = new Date();
  const g = d.toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' });
  if (g === b.toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' })) return L.bugun;
  if (g === new Date(Date.now() - 864e5).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' })) return L.dun;
  return d.toLocaleDateString(L.yerel, { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long' });
};
const kisaTarih = (s) => { const [y, a, g] = s.split('-').map(Number); return `${g} ${L.aylar[a - 1]} ${y}`; };
const zaman = (tk) => (L.yerel === 'tr-TR' ? hizmetZamani(tk) : tk.bitisTarih ? `${kisaTarih(tk.tarih)} – ${kisaTarih(tk.bitisTarih)} · ${tk.saat}` : `${kisaTarih(tk.tarih)} · ${tk.saat} · ${L.saat(tk.sureSaat)}`);

const SVG = {
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>',
  gonder: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/></svg>',
  takvim: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  saat: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  kisi: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5M17.5 14a5 5 0 0 1 3 5"/></svg>',
  kilit: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  belge: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
  geri: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>',
  ok: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  dis: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>',
  sohbet: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9.5L4 20z"/><path d="M8 9h8M8 12h5"/></svg>',
  tik: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>',
};
/** Sabit, güvenilir SVG (kullanıcı verisi değil). */
function svg(ad) {
  const t = document.createElement('template');
  t.innerHTML = SVG[ad];
  return t.content.firstElementChild;
}

function talepCipleri(t) {
  if (!t) return [];
  const c = [];
  c.push(h('span', { sinif: 'cip' }, svg('takvim'), t.bitisTarih ? `${kisaTarih(t.tarih)} → ${kisaTarih(t.bitisTarih)}` : kisaTarih(t.tarih)));
  if (t.saat || t.sureSaat) c.push(h('span', { sinif: 'cip' }, svg('saat'), [t.saat, t.donem && L.donem[t.donem], t.sureSaat && L.saat(t.sureSaat)].filter(Boolean).join(' · ')));
  if (t.kisi) c.push(h('span', { sinif: 'cip' }, svg('kisi'), L.kisi(t.kisi)));
  return c;
}

export async function kur(el, s) {
  const dil = YAZI[s.dil] ? s.dil : 'tr';
  DIL = dil;
  L = s.karsi === 'organizator' ? { ...YAZI[dil], ...ORG_YAZI[dil] } : YAZI[dil];
  const kok = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
  bosalt(kok);
  kok.append(h('link', { rel: 'stylesheet', href: git('/stil.css') }), h('link', { rel: 'stylesheet', href: git('/gomulu/kutu.css') }));
  const cerceve = h('div', { sinif: 'kutu' });
  kok.append(cerceve);
  el.querySelector('.yd-kutu-yukleniyor')?.remove();

  // Hesabım'da oturum varsa (aynı alan adında) kutu doğrudan o hesapla açılır; yoksa giriş düğmesi.
  let k = await kullanici();
  k = await sessizOturum();
  let sohbetId = null;
  let zamanlayici = null;
  const api = { odaklan() {} };

  // ------------------------------------------------------------ üst şerit
  const durumYazi = h('span', { sinif: 'durum' });
  const sagUst = h('div', { sinif: 'bas-sag' });
  const bas = h(
    'header',
    { sinif: 'bas' },
    h('span', { sinif: 'avatar', 'aria-hidden': 'true', metin: s.sahip.bas }),
    h('div', { sinif: 'bas-ad' }, h('b', { metin: s.sahip.ad }), h('small', {}, `${s.yatAd} · `, durumYazi)),
    sagUst,
  );
  const govde = h('div', { sinif: 'govde' });
  cerceve.append(bas, govde);

  function ustYaz() {
    bosalt(sagUst);
    if (!k) return;
    sagUst.append(
      h('a', { sinif: 'ust-link', href: git('/mesajlar') }, L.tum, svg('ok')),
    );
  }
  const durdur = () => { if (zamanlayici) clearInterval(zamanlayici); zamanlayici = null; };

  // ------------------------------------------------------------ 1) ilk mesaj (giriş gerekirse burada)
  function ilkMesaj() {
    durumYazi.textContent = L.yazin;
    ustYaz();
    const ciplerKap = h('div', { sinif: 'cipler' });
    const talepUyari = h('p', { sinif: 'talep-uyari' });
    const yazi = h('textarea', { rows: 5, maxlength: 1000, 'aria-label': L.mesajiniz, placeholder: L.ilkYer(s.yatAd) });
    const hata = h('p', { sinif: 'hata', hidden: true, role: 'alert' });
    const dug = h('button', { sinif: 'gonder-dug', type: 'button' });
    const dugYaz = () => {
      bosalt(dug);
      if (k) dug.append(svg('gonder'), L.gonderDug);
      else { const g = svg('google'); g.classList.add('g'); dug.append(g, L.googleDug); }
    };
    const talepYaz = (t) => {
      bosalt(ciplerKap).append(...talepCipleri(t));
      talepUyari.hidden = !!t;
      if (!t) {
        bosalt(talepUyari).append(L.tarihYok[0], h('a', { href: '#rezervasyon', onclick: (e) => { e.preventDefault(); document.getElementById('rezervasyon')?.scrollIntoView({ behavior: 'smooth' }); } }, L.tarihYok[1]), L.tarihYok[2]);
      }
      if (t && !yazi.value) {
        yazi.placeholder = L.talepYer(t.bitisTarih ? L.aralik(kisaTarih(t.tarih), kisaTarih(t.bitisTarih)) : t.saat ? L.saatte(kisaTarih(t.tarih), t.saat) : kisaTarih(t.tarih), t.kisi, s.yatAd);
      }
    };
    s.talepDegisti?.(talepYaz);
    talepYaz(s.talep());
    dugYaz();

    dug.addEventListener('click', async () => {
      hata.hidden = true;
      const t = s.talep();
      if (!t) {
        hata.textContent = L.onceTarih;
        hata.hidden = false;
        document.getElementById('rezervasyon')?.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      const mesaj = yazi.value.trim() || yazi.placeholder;
      dug.disabled = true;
      try {
        if (!k) {
          // Hesabım'da (rezervasyon sitesi) oturum varsa Google'a yeniden girmeden aynı hesapla devam edilir.
          k = await hesapIleGiris();
          if (!k) { dug.disabled = false; dugYaz(); return; }
          ustYaz();
          const b = await cagir('s.bul', { ortakId: s.ortakId, hizmetId: s.hizmetId });
          if (b.benimIlanim) return kendiIlani();
        }
        bosalt(dug).append(L.gonderiliyor);
        const r = await cagir('s.baslat', { ortakId: s.ortakId, hizmetId: s.hizmetId, talep: t, mesaj, ref: s.ref ?? undefined });
        sohbetId = r.id;
        await sohbet();
      } catch (e) {
        hata.textContent = hataYazi(e);
        hata.hidden = false;
        dug.disabled = false;
        dugYaz();
      }
    });

    bosalt(govde).append(
      h(
        'div',
        { sinif: 'ilk' },
        h(
          'div',
          { sinif: 'karsilama' },
          h('span', { sinif: 'avatar kucuk', 'aria-hidden': 'true', metin: s.sahip.bas }),
          h('div', { sinif: 'balon karsi' }, L.karsilama(s.yatAd), h('time', { metin: L.yatSahibi })),
        ),
        h('div', { sinif: 'talep-kart' }, h('span', { sinif: 'etiket', metin: L.talebiniz }), ciplerKap, talepUyari),
        h('label', { sinif: 'yazi-alan' }, h('span', { metin: L.mesajiniz }), yazi),
        hata,
        dug,
        h('p', { sinif: 'kural' }, svg('kilit'), k ? L.kuralGirisli : L.kuralGirissiz),
        k
          ? null
          : h('p', { sinif: 'kural' }, L.hesapVar, h('a', { href: '#', onclick: async (e) => { e.preventDefault(); try { k = await hesapIleGiris(); if (k) await basla(); } catch (h2) { hata.textContent = h2.message; hata.hidden = false; } } }, L.hesapDevam)),
      ),
    );
    api.odaklan = () => yazi.focus({ preventScroll: true });
  }

  // ------------------------------------------------------------ 2) sohbet
  async function sohbet() {
    durdur();
    ustYaz();
    const akis = h('div', { sinif: 'akis', role: 'log', 'aria-live': 'polite' });
    const yazi = h('textarea', { rows: 1, maxlength: 1000, placeholder: L.yazYer, 'aria-label': L.mesaj });
    const gonder = h('button', { sinif: 'gonder-yuvarlak', type: 'button', 'aria-label': L.gonder }, svg('gonder'));
    const hata = h('p', { sinif: 'hata', hidden: true, role: 'alert' });
    const ciplerKap = h('div', { sinif: 'cipler kucuk' });
    const yazmaAlani = h('div', { sinif: 'yaz' }, h('div', { sinif: 'yaz-satir' }, yazi, gonder), hata, h('p', { sinif: 'kural' }, svg('kilit'), L.kuralSohbet));
    const gorunum = h('div', { sinif: 'sohbet' }, h('div', { sinif: 'talep-serit' }, h('span', { metin: L.talep }), ciplerKap), akis, yazmaAlani);
    bosalt(govde).append(gorunum);

    const teklifler = {};
    const kartlar = new Map();
    const gorulen = new Set();
    let sonAt = 0;
    let sonGun = '';

    function teklifCiz(kart, tid) {
      const t = teklifler[tid];
      // Kartta açık bir onay satırı (Evet / Vazgeç) varsa periyodik yenileme onu silmesin; karar verilince yenilenir.
      if (kart.querySelector('.onay-satir')) return;
      bosalt(kart);
      if (!t) return kart.append(h('p', { sinif: 'soluk', metin: L.gecersiz }));
      const tk = t.teklif;
      const dug = h('div', { sinif: 'kart-dug' });
      if (t.durum === 'teklif') dug.append(h('button', { sinif: 'altin-dug', type: 'button', onclick: () => sozlesme(tid) }, svg('belge'), L.incele));
      if (t.durum === 'onaylandi' && !t.iade) dug.append(adim(L.odedim, 'm.odemeBildir', tid, L.odediniz));
      // İptal / iade adımları sözleşme sayfasında (rezervasyon sitesi) yürür; kutu durumu gösterir ve oraya götürür.
      if (t.iade || (['onaylandi', 'odeme_bildirildi', 'odeme_alindi'].includes(t.durum) && t.belgeVar)) {
        dug.append(h('a', { sinif: 'cizgi-dug', href: git(`/belge#id=${encodeURIComponent(tid)}`) }, t.iade ? L.iadeAyrinti : L.iptalIade));
      }
      if (t.belgeVar) dug.append(h('a', { sinif: 'cizgi-dug', href: git(`/belge#id=${encodeURIComponent(tid)}`) }, svg('belge'), L.sozlesmeAc));
      kart.append(
        h('div', { sinif: 'teklif-bas' }, h('span', { sinif: 'etiket', metin: L.teklif }), durumRozeti({ durum: t.durum, iade: t.iade }, t.iade ? L.iadeDurum?.[t.iade.durum] ?? t.durumYazi : L.durum[t.durum] ?? t.durumYazi)),
        h('h3', { metin: tk.baslik }),
        h('p', { sinif: 'teklif-zaman', metin: `${zaman(tk)} · ${L.kisi(tk.kisi)} · ${tk.iskele}` }),
        h(
          'div',
          { sinif: 'teklif-tutar' },
          h('div', {}, h('small', { metin: L.toplam }), h('b', { metin: tutar(tk.fiyat) })),
          tk.kapora ? h('div', {}, h('small', { metin: L.kapora }), h('b', { metin: tutar(tk.kapora) })) : null,
        ),
        ...(t.ortakTelefon ? [telefonKarti(t.ortakTelefon, L.tel)] : []),
        dug,
      );
    }
    function adim(etiket, islem, tid, soru) {
      const d = h('button', { sinif: 'koyu-dug', type: 'button' }, svg('tik'), etiket);
      d.addEventListener('click', async () => {
        if (!(await onayIste(d, soru))) return;
        d.disabled = true;
        try {
          await cagir(islem, { id: tid });
          await yenile();
        } catch (e) {
          hata.textContent = hataYazi(e);
          hata.hidden = false;
          d.disabled = false;
        }
      });
      return d;
    }

    function ekle(m) {
      if (gorulen.has(m.id)) return;
      gorulen.add(m.id);
      sonAt = Math.max(sonAt, m.atMs);
      const g = gunAdi(m.atMs);
      if (g !== sonGun) {
        sonGun = g;
        akis.append(h('div', { sinif: 'gun' }, h('span', { metin: g })));
      }
      if (m.tur === 'teklif') {
        const kart = h('div', { sinif: 'teklif-kart' });
        if (!kartlar.has(m.teklifId)) kartlar.set(m.teklifId, []);
        kartlar.get(m.teklifId).push(kart);
        teklifCiz(kart, m.teklifId);
        akis.append(h('div', { sinif: 'satir karsi' }, h('span', { sinif: 'avatar kucuk', 'aria-hidden': 'true', metin: s.sahip.bas }), kart));
      } else if (m.kimden === 'sistem') {
        akis.append(h('div', { sinif: 'sistem' }, h('span', { metin: m.metin })));
      } else {
        const ben = m.kimden === 'musteri';
        akis.append(
          h(
            'div',
            { sinif: `satir ${ben ? 'ben' : 'karsi'}` },
            ben ? null : h('span', { sinif: 'avatar kucuk', 'aria-hidden': 'true', metin: s.sahip.bas }),
            h('div', { sinif: `balon ${ben ? 'ben' : 'karsi'}` }, m.metin, h('time', { metin: saat(m.atMs) })),
          ),
        );
      }
    }
    const altta = () => akis.scrollHeight - akis.scrollTop - akis.clientHeight < 90;
    const asagi = () => { akis.scrollTop = akis.scrollHeight; };

    let ilk = true;
    let yeniliyor = false;
    async function yenile() {
      if (yeniliyor) return;
      yeniliyor = true;
      try {
        const x = await cagir('s.getir', ilk ? { id: sohbetId } : { id: sohbetId, sonra: sonAt });
        const indir = ilk || altta();
        for (const [tid, t] of Object.entries(x.teklifler ?? {})) {
          teklifler[tid] = t;
          for (const kart of kartlar.get(tid) ?? []) teklifCiz(kart, tid);
        }
        const once = gorulen.size;
        x.mesajlar.forEach(ekle);
        bosalt(ciplerKap).append(...talepCipleri(x.sohbet.talep));
        const son = Object.values(teklifler).sort((a, b) => (b.olusturma ?? 0) - (a.olusturma ?? 0))[0];
        durumYazi.textContent = son ? (son.iade ? L.iadeDurum?.[son.iade.durum] ?? son.durumYazi : L.durum[son.durum] ?? son.durumYazi) : L.acik;
        if (indir || gorulen.size !== once) asagi();
        ilk = false;
      } catch {
        /* ağ kesintisi: sonraki turda yeniden denenir */
      } finally {
        yeniliyor = false;
      }
    }
    await yenile();
    zamanlayici = setInterval(() => { if (document.visibilityState === 'visible' && el.isConnected) yenile(); }, ARALIK);

    async function gonderF() {
      const metin = yazi.value.trim();
      if (!metin) return;
      hata.hidden = true;
      gonder.disabled = true;
      try {
        await cagir('s.gonder', { id: sohbetId, metin });
        yazi.value = '';
        boyutla();
        await yenile();
        asagi();
      } catch (e) {
        hata.textContent = hataYazi(e);
        hata.hidden = false;
      } finally {
        gonder.disabled = false;
        yazi.focus({ preventScroll: true });
      }
    }
    function boyutla() {
      yazi.style.height = 'auto';
      yazi.style.height = `${Math.min(yazi.scrollHeight + 2, 150)}px`;
    }
    gonder.addEventListener('click', gonderF);
    yazi.addEventListener('input', boyutla);
    yazi.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) {
        e.preventDefault();
        gonderF();
      }
    });
    api.odaklan = () => yazi.focus({ preventScroll: true });

    // ---------------------------------------------------------- 3) sözleşme (kutunun içinde tam görünüm)
    async function sozlesme(tid) {
      const ic = h('div', { sinif: 'sozlesme-ic' }, h('p', { sinif: 'yukleniyor', metin: L.hazirlaniyor }));
      const geri = h('button', { sinif: 'geri', type: 'button', onclick: () => { gorunum.hidden = false; sz.remove(); asagi(); } }, svg('geri'), L.don);
      const sz = h('div', { sinif: 'sozlesme' }, h('div', { sinif: 'sozlesme-bas' }, geri, h('span', { metin: L.sozlesme })), ic);
      gorunum.hidden = true;
      govde.append(sz);
      sz.scrollTop = 0;
      try {
        const t = await cagir('s.teklif', { sohbetId, teklifId: tid });
        bosalt(ic).append(...(L.sozlesmeDil ? [h('p', { sinif: 'bildirim', metin: L.sozlesmeDil })] : []), teklifKartlari(t));
        if (t.durum === 'teklif') {
          ic.append(
            onayKarti(t, k, (ad) => cagir('s.onayla', { sohbetId, teklifId: tid, kosullar: true, ad }), async () => {
              sz.remove();
              gorunum.hidden = false;
              await yenile();
              asagi();
            }),
          );
        }
      } catch (e) {
        bosalt(ic).append(h('p', { sinif: 'bildirim hata', metin: hataYazi(e) }));
      }
    }
  }

  // ------------------------------------------------------------ kendi ilanı
  function kendiIlani() {
    durumYazi.textContent = L.sizin;
    ustYaz();
    bosalt(govde).append(
      h(
        'div',
        { sinif: 'bilgi-ekran' },
        svg('sohbet'),
        h('b', { metin: L.buSizin }),
        h('p', { metin: L.buSizinM }),
        h('a', { sinif: 'altin-dug', href: git('/mesajlar') }, L.git, svg('ok')),
      ),
    );
  }

  async function basla() {
    if (!k) return ilkMesaj();
    try {
      const b = await cagir('s.bul', { ortakId: s.ortakId, hizmetId: s.hizmetId });
      if (b.benimIlanim) return kendiIlani();
      if (b.id) {
        sohbetId = b.id;
        return sohbet();
      }
    } catch {
      /* ilan kapalıysa ya da ağ hatasıysa ilk mesaj ekranı hatayı gösterir */
    }
    return ilkMesaj();
  }
  await basla();
  return api;
}
