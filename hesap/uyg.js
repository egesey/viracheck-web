// ViraCheck Rezervasyon — bütün sayfaların ortak modülü.
// Giriş: Google ya da Apple (Firebase Authentication). Şifre yok, kullanıcıdan başka bilgi istenmez.
// Sunucu: tek callable fonksiyon `rezervasyon` (europe-west1). Veritabanına tarayıcıdan erişim yok.
// Güvenlik: sayfaya hiçbir zaman innerHTML ile kullanıcı ya da sunucu metni basılmaz; her şey `h()` ile.
import { DIL, DILLER, DIL_ADI, EN, dilDegistir } from './ceviri.js?v=d1f776d4bf'; // önce: sayfa metinleri seçili dile çevrilir
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  GoogleAuthProvider,
  OAuthProvider,
  browserLocalPersistence,
  connectAuthEmulator,
  getAuth,
  getRedirectResult,
  onAuthStateChanged,
  setPersistence,
  signInWithCredential,
  signInWithCustomToken,
  signInWithPopup,
  signInWithRedirect,
  signOut,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { connectFunctionsEmulator, getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';

// Yerel test: bu bilgisayar ya da aynı ağdaki telefon (özel IP). Canlı alan adında hiçbir zaman doğru olmaz.
const YEREL = ['localhost', '127.0.0.1'].includes(location.hostname) || /^(192\.168|10)\.\d+\.\d+(\.\d+)?$/.test(location.hostname);
const EMU = ['localhost', '127.0.0.1'].includes(location.hostname) ? '127.0.0.1' : location.hostname;
// Apple ile giriş: Apple Developer'da Services ID ve anahtar tanımlanıp Firebase'de açılınca true yapılır.
const APPLE_ACIK = false;
// Herkese açık web yapılandırması (gizli değil). Sabit yazılı: bu modül ana sitedeki yat sayfalarından
// da yüklenir (gomulu/sohbet-kutu.js); orada /__/firebase/init.json yoktur.
const ayar = {
  apiKey: 'AIzaSyD-ufWfDy1O3IyyaVW9tYassfoaV7BKqeg',
  authDomain: 'viracheck-app.firebaseapp.com',
  projectId: 'viracheck-app',
  appId: '1:297684587560:web:f244004efb8ec10c48511d',
};
const app = initializeApp(ayar);
/** Rezervasyon sitesindeki bir sayfanın tam adresi (modül başka bir siteden yüklense de doğru köke gider). */
// Baştaki "/" hesap sitesinin kökü demektir (yayında viracheck.com.tr/hesap/, yerelde de /hesap/).
export const adres = (yol) => new URL(String(yol).replace(/^\/+/, '') || './', import.meta.url).href;
/** Hesap sitesinin kök yolu (ör. "/hesap/"). */
export const KOK_YOL = new URL('./', import.meta.url).pathname;
/** Tanıtım sitesi: viracheck.com.tr/tanitim (yerelde de aynı yapı: önizleme sunucusu 8765). */
export const SITE = '/tanitim'; // hesap sitesi ana siteyle aynı alan adında (viracheck.com.tr/hesap/)
// Ana sitedeki sayfanın seçili dildeki karşılığı: İngilizcede EN sayfalar, ek dillerde onların karşılığı
// (index-en → index-de; diğerleri X.html → X-de.html; bkz. scripts/site-dil/diller.py).
const EN_SAYFA = { '': 'index-en.html', 'tekne-kirala.html': 'yacht-charter.html', 'istanbul-organizasyon.html': 'boat-events-istanbul.html', 'sahibinden-yat.html': 'private-yachts-istanbul.html', 'hava.html': 'weather.html', 'koylar.html': 'coves.html', 'kvkk-tr.html': 'privacy-en.html', 'rezervasyon-kosullari.html': 'booking-terms-en.html' };
const ekDilSayfa = (en) => (en.endsWith('-en.html') ? en.slice(0, -8) : en.slice(0, -5)) + `-${DIL}.html`;
export const siteSayfa = (dosya = '') => {
  const [ad, isaret] = dosya.split('#');
  const en = EN_SAYFA[ad];
  const hedef = !EN || !en ? ad : DIL === 'en' ? en : ekDilSayfa(en);
  // ?dil= ana sitenin dil seçimini de bu dile çeker (yoksa daha önce seçilen dile yönlenebilir).
  return `${SITE}/${hedef}?dil=${DIL}${isaret ? `#${isaret}` : ''}`;
};
/** Üst şeritteki dil seçici (ana sitedeki gibi açılır liste; dil adları çevrilmez). */
function dilSecici() {
  const sec = h('details', { sinif: 'ust-dil-sec', 'data-ceviri': 'yok' },
    h('summary', { 'aria-label': 'Dil / Language' }, DIL.toUpperCase()),
    h('div', { sinif: 'ust-dil-panel' }, ...DILLER.map((d) => h('a', {
      href: '#', hreflang: d, lang: d, ...(d === DIL ? { 'aria-current': 'true' } : {}),
      onclick: (e) => { e.preventDefault(); if (d !== DIL) dilDegistir(d); },
    }, DIL_ADI[d]))));
  // Dışarı tıklayınca kapanır.
  document.addEventListener('click', (e) => { if (sec.open && !sec.contains(e.target)) sec.open = false; });
  return sec;
}
export const auth = getAuth(app);
const fonksiyonlar = getFunctions(app, 'europe-west1');
if (YEREL) {
  connectAuthEmulator(auth, `http://${EMU}:9099`, { disableWarnings: true });
  connectFunctionsEmulator(fonksiyonlar, EMU, 5001);
  // Yalnız yerel test ortamında: sahte Google kimliğiyle giriş (otomatik testler için).
  window.__testGiris = (eposta, ad) =>
    signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: eposta, email: eposta, email_verified: true, name: ad })));
}
await setPersistence(auth, browserLocalPersistence);
const rezervasyon = httpsCallable(fonksiyonlar, 'rezervasyon');

/** Sunucu işlemi. Hata mesajları sunucudan Türkçe gelir. */
export async function cagir(islem, veri = {}) {
  try {
    return (await rezervasyon({ islem, veri })).data;
  } catch (e) {
    throw new Error(e?.message && !/^internal$/i.test(e.message) ? e.message : 'Bir hata oluştu. Lütfen yeniden deneyin.');
  }
}

/** İlk oturum durumu belli olunca kullanıcıyı (ya da null) verir. */
export const kullanici = () =>
  new Promise((coz) => {
    const bitir = onAuthStateChanged(auth, (k) => {
      bitir();
      coz(k);
    });
  });

getRedirectResult(auth).catch(() => {});

// Site ölçümü (izleme.js): ziyaretçi ölçüme izin verdiyse, tarayıcıdaki ziyaretçi kaydı girişli hesaba bağlanır.
// Oturum başına bir kez; izin yoksa hiçbir şey gönderilmez.
function ziyaretciBagla(k) {
  try {
    if (!k || localStorage.getItem('vc.izin') !== 'evet') return;
    const z = localStorage.getItem('vc.z');
    const isaret = `vc.bag.${k.uid}`;
    if (!z || sessionStorage.getItem(isaret) === z) return;
    cagir('ziyaretBagla', { z }).then(() => sessionStorage.setItem(isaret, z), () => {});
  } catch { /* özel pencere */ }
}
onAuthStateChanged(auth, ziyaretciBagla);
addEventListener('vc-ziyaretci', () => ziyaretciBagla(auth.currentUser));

async function saglayiciIleGiris(saglayici, yenile = true) {
  try {
    await signInWithPopup(auth, saglayici);
    if (yenile) location.reload();
  } catch (e) {
    if (e?.code === 'auth/popup-blocked' || e?.code === 'auth/operation-not-supported-in-this-environment') return signInWithRedirect(auth, saglayici);
    if (e?.code === 'auth/popup-closed-by-user' || e?.code === 'auth/cancelled-popup-request') return;
    throw new Error('Giriş yapılamadı. Lütfen yeniden deneyin.');
  }
}
export function googleGiris(yenile = true) {
  const p = new GoogleAuthProvider();
  p.setCustomParameters({ prompt: 'select_account' });
  return saglayiciIleGiris(p, yenile);
}
/**
 * Ana sitedeki sohbet kutusu (başka köken) için giriş: rezervasyon sitesinin /devir sayfası küçük bir
 * pencerede açılır; orada oturum varsa hemen, yoksa Google ile giriş sonrası tek kullanımlık bir kod
 * yalnızca bu kökene gönderilir ve aynı kullanıcıyla giriş yapılır. Pencere açılamazsa doğrudan Google.
 */
export const DEVIR_KOKENLERI = ['https://viracheck.com.tr', 'https://www.viracheck.com.tr', ...(YEREL ? ['http://localhost:8765', 'http://127.0.0.1:8765'] : [])];
export function hesapIleGiris() {
  const hedef = new URL(adres('/devir'));
  // Hesap sitesiyle aynı alan adındaysak (viracheck.com.tr/hesap/) oturum zaten ortak: doğrudan Google ile giriş.
  if (hedef.origin === location.origin) return googleGiris(false).then(() => auth.currentUser);
  hedef.searchParams.set('koken', location.origin);
  const g = 480, y = 620;
  const pencere = window.open(hedef.href, 'vc-devir', `popup=yes,width=${g},height=${y},left=${Math.max(0, (screen.width - g) / 2)},top=${Math.max(0, (screen.height - y) / 2)}`);
  if (!pencere) return googleGiris(false).then(() => auth.currentUser);
  return new Promise((coz, red) => {
    let bitti = false;
    const kapat = (sonuc, hata) => {
      if (bitti) return;
      bitti = true;
      removeEventListener('message', dinle);
      clearInterval(izle);
      hata ? red(hata) : coz(sonuc);
    };
    async function dinle(e) {
      if (e.origin !== hedef.origin || e.source !== pencere || e.data?.tur !== 'vc-devir' || typeof e.data.kod !== 'string') return;
      try {
        const { jeton } = await cagir('girisDevriAl', { kod: e.data.kod });
        await signInWithCustomToken(auth, jeton);
        isaretYaz(auth.currentUser?.uid);
        kapat(auth.currentUser);
      } catch (h) {
        kapat(null, h);
      }
    }
    addEventListener('message', dinle);
    const izle = setInterval(() => { if (pencere.closed) setTimeout(() => kapat(auth.currentUser), 400); }, 500);
  });
}

// Sessiz eşleme: sohbet kutusu sayfa açılırken Hesabım'daki oturumu görünmez bir çerçeveyle sorar.
// Tarayıcılar yalnız aynı alan adındaki (ör. viracheck.com.tr ↔ rezervasyon.viracheck.com.tr) çerçevelere
// oturum verir; değilse yanıt "oturum yok" gelir ve kutu bugünkü gibi giriş düğmesi gösterir.
// Çıkış yalnızca Hesabım'dan yapılır (kullanıcı kendisi basar); oturum Hesabım'dan geldiyse (işaret) orada
// çıkış yapılınca ana sitedeki kutu da bir sonraki açılışta oturumsuz gelir.
const DEVIR_ISARET = 'vc.devir.uid';
function isaretYaz(uid) {
  try {
    uid ? localStorage.setItem(DEVIR_ISARET, uid) : localStorage.removeItem(DEVIR_ISARET);
  } catch { /* özel pencere */ }
}
const isaretOku = () => { try { return localStorage.getItem(DEVIR_ISARET); } catch { return null; } };
export function sessizOturum(bekle = 5000) {
  const hedef = new URL(adres('/devir'));
  if (hedef.origin === location.origin) return Promise.resolve(auth.currentUser);
  hedef.searchParams.set('sessiz', '1');
  hedef.searchParams.set('koken', location.origin);
  return new Promise((coz) => {
    const f = h('iframe', { src: hedef.href, title: 'ViraCheck hesap', 'aria-hidden': 'true', tabindex: '-1', hidden: true });
    let bitti = false;
    const bitir = () => { if (!bitti) { bitti = true; clearTimeout(zaman); coz(auth.currentUser); } };
    const zaman = setTimeout(bitir, bekle);
    addEventListener('message', async (e) => {
      if (e.origin !== hedef.origin || e.source !== f.contentWindow || e.data?.tur !== 'vc-devir') return;
      const v = e.data;
      try {
        if (v.oturum && typeof v.kod === 'string') {
          if (auth.currentUser?.uid !== v.uid) {
            const { jeton } = await cagir('girisDevriAl', { kod: v.kod });
            await signInWithCustomToken(auth, jeton);
          }
          isaretYaz(auth.currentUser?.uid);
        } else if (!v.oturum && auth.currentUser && isaretOku() === auth.currentUser.uid) {
          await signOut(auth);
          isaretYaz(null);
        }
      } catch { /* eşleme olmazsa kutu giriş düğmesini gösterir */ }
      bitir();
    });
    document.body.append(f);
  });
}
export const APPLE = APPLE_ACIK;
export function appleGiris(yenile = true) {
  const p = new OAuthProvider('apple.com');
  p.addScope('email');
  p.addScope('name');
  p.setCustomParameters({ locale: 'tr' });
  return saglayiciIleGiris(p, yenile);
}
export const cikis = () => signOut(auth);

// ------------------------------------------------------------------ DOM
/** Güvenli öğe üretici: metinler her zaman textContent olarak girer. */
export function h(etiket, ozellik = {}, ...cocuklar) {
  const el = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik ?? {})) {
    if (v == null || v === false) continue;
    if (k === 'sinif') el.className = v;
    else if (k === 'metin') el.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of cocuklar.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
export const bosalt = (el) => {
  el.replaceChildren();
  return el;
};

const IKON = {
  google:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z"/></svg>',
  apple:
    '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9a4.8 4.8 0 0 0-3.8-2c-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9a5 5 0 0 0-4.2 2.6c-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.6 1.3-.1 1.7-.8 3.3-.8 1.5 0 1.9.8 3.3.8 1.4 0 2.2-1.3 3-2.5a10 10 0 0 0 1.4-2.8 4.3 4.3 0 0 1-2.3-4.2zM13.9 5c.7-.9 1.2-2 1.1-3.2-1 .1-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3-1.5z"/></svg>',
};
/** Sabit, güvenilir SVG simgesi (kullanıcı verisi değil). */
function ikon(ad) {
  const t = document.createElement('template');
  t.innerHTML = IKON[ad];
  return t.content.firstElementChild;
}

/** Google / Apple giriş kartı. */
export function girisKarti(aciklama = 'Devam etmek için giriş yapın. Şifre oluşturmanız gerekmez.') {
  const durum = h('p', { sinif: 'bildirim hata', hidden: true });
  const tikla = (f) => async () => {
    durum.hidden = true;
    try {
      await f();
    } catch (e) {
      durum.textContent = e.message;
      durum.hidden = false;
    }
  };
  return h(
    'section',
    { sinif: 'kart' },
    h('span', { sinif: 'etiket', metin: 'Giriş' }),
    h('h2', { metin: 'Tek dokunuşla giriş' }),
    h('p', { sinif: 'soluk', metin: aciklama }),
    durum,
    h('button', { sinif: 'giris-dug', type: 'button', onclick: tikla(googleGiris) }, ikon('google'), 'Google ile devam et'),
    APPLE_ACIK ? h('button', { sinif: 'giris-dug apple', type: 'button', onclick: tikla(appleGiris) }, ikon('apple'), 'Apple ile devam et') : null,
    h('p', { sinif: 'soluk kucuk' }, 'Girişle yalnızca adınız ve e-postanız alınır; kart ya da şifre bilgisi istenmez. ', h('a', { href: siteSayfa('kvkk-tr.html'), target: '_blank', rel: 'noopener', metin: 'KVKK aydınlatma metni' })),
  );
}

/** Üst şerit: marka + oturum. `okunmamis` verilmezse okunmamış mesaj sayısı sunucudan alınır. */
// Ana sitenin menüsü (scripts/site-en/menu.py ile aynı öğeler): hesap sayfalarında da kaybolmasın.
const SITE_MENU = [
  ['tekne-kirala.html', 'Kirala & Tur'],
  ['istanbul-organizasyon.html', 'Organizasyon'],
  ['sahibinden-yat.html#tekneler', 'Sahibinden yatlar'], // doğrudan yatların listelendiği yerden açılır
  ['hava.html', 'Hava'],
  ['koylar.html', 'Koylar'],
];
export function ustSerit(k, okunmamis) {
  // Hesap sitesinin köküne göre yol (yayında /hesap/mesajlar → /mesajlar).
  const yol = ('/' + location.pathname.slice(KOK_YOL.length)).replace(/\.html$/, '').replace(/\/+$/, '') || '/';
  const simdi = (href) => (href === yol ? { 'aria-current': 'page' } : {});
  const sag = h('div', { sinif: 'ust-sag' });
  const rozet = () => h('b', { sinif: 'sayi', hidden: true, 'data-okunmamis': '' });
  if (k) {
    sag.append(
      h('a', { sinif: 'ust-hesap-link', href: adres('/mesajlar'), ...simdi('/mesajlar') }, 'Mesajlar', rozet()),
      h('a', { sinif: 'ust-hesap-link rez', href: adres('/'), title: k.email || '', ...simdi('/') }, 'Hesabım'),
      dilSecici(),
      h('button', { type: 'button', metin: 'Çıkış', onclick: async (e) => {
        const d = e.currentTarget;
        if (await onayIste(d, { soru: 'Hesabınızdan çıkış yapılsın mı?', aciklama: 'Hesabım ve yat sayfalarındaki sohbetler bu cihazda kapanır. Mesajlarınız ve rezervasyonlarınız silinmez; yeniden giriş yapınca hepsi yerinde olur.', evet: 'Evet, çıkış yap' })) {
          await cikis();
          location.href = siteSayfa();
        }
      } }),
    );
  } else {
    sag.append(h('a', { sinif: 'ust-hesap-link', href: adres('/'), ...simdi('/') }, 'Giriş yap'), dilSecici());
  }
  const menu = h('nav', { sinif: 'ust-menu', 'aria-label': 'Site' }, ...SITE_MENU.map(([href, yazi]) => h('a', { href: siteSayfa(href), metin: yazi })));
  // Telefonda: ana sitedeki gibi açılır menü.
  const tel = h(
    'details',
    { sinif: 'ust-mmenu' },
    h('summary', { 'aria-label': 'Menü' }, h('span')),
    h(
      'div',
      { sinif: 'ust-mmenu-panel' },
      ...SITE_MENU.map(([href, yazi]) => h('a', { href: siteSayfa(href), metin: yazi })),
      k ? h('a', { sinif: 'hesap', href: adres('/mesajlar') }, 'Mesajlar', rozet()) : null,
      h('a', { sinif: 'hesap', href: adres('/'), metin: k ? 'Hesabım' : 'Giriş yap' }),
      h('div', { sinif: 'ust-mmenu-dil', 'data-ceviri': 'yok' }, ...DILLER.map((d) => h('a', {
        href: '#', hreflang: d, lang: d, ...(d === DIL ? { 'aria-current': 'true' } : {}),
        onclick: (e) => { e.preventDefault(); if (d !== DIL) dilDegistir(d); },
      }, d.toUpperCase()))),
      h('a', { sinif: 'site', href: siteSayfa(), metin: '← ViraCheck ana sayfa' }),
    ),
  );
  const el = document.getElementById('ust');
  bosalt(el).append(
    h(
      'div',
      { sinif: 'ic' },
      h('a', { sinif: 'marka', href: siteSayfa(), title: 'ViraCheck ana sayfa' }, h('img', { src: adres('/ikon.png'), alt: '' }), 'ViraCheck'),
      menu,
      sag,
      tel,
    ),
  );
  addEventListener('keydown', (e) => { if (e.key === 'Escape') tel.open = false; });
  // İş ortağına (hesabı bir yat sahibine / organizatöre bağlı) üst şeritte panel bağlantısı; sonuç oturumda saklanır.
  if (k) ortakMi(k.uid).then((evet) => {
    if (!evet) return;
    sag.prepend(h('a', { sinif: 'ust-hesap-link', href: adres('/ortak'), ...simdi('/ortak') }, 'İş ortağı paneli'));
    tel.querySelector('.hesap')?.before(h('a', { sinif: 'hesap', href: adres('/ortak'), metin: 'İş ortağı paneli' }));
  });
  if (k && okunmamis == null) cagir('s.liste').then((x) => okunmamisYaz(x.okunmamis)).catch(() => {});
  else okunmamisYaz(okunmamis);
}
async function ortakMi(uid) {
  const anahtar = `vc.ortak.${uid}`;
  try {
    const kayit = sessionStorage.getItem(anahtar);
    if (kayit) return kayit === '1';
  } catch { /* özel pencere */ }
  try {
    const evet = !!(await cagir('ben')).ortakId;
    try { sessionStorage.setItem(anahtar, evet ? '1' : '0'); } catch { /* özel pencere */ }
    return evet;
  } catch {
    return false;
  }
}
export function okunmamisYaz(n) {
  for (const el of document.querySelectorAll('[data-okunmamis]')) {
    el.textContent = n > 99 ? '99+' : String(n ?? 0);
    el.hidden = !n;
  }
}

// ------------------------------------------------------------------ biçim
export function tl(kurus) {
  const k = Math.abs(Math.trunc(kurus ?? 0));
  const tam = String(Math.floor(k / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const ond = k % 100;
  return `${kurus < 0 ? '−' : ''}${tam}${ond ? ',' + String(ond).padStart(2, '0') : ''} ₺`;
}
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export function tarih(s) {
  if (!s) return '—';
  const [y, a, g] = s.split('-').map(Number);
  return `${g} ${AYLAR[a - 1]} ${y}`;
}
/** Yalnızca gün: 27.11.2026 */
export const gun = (ms) => (ms ? new Date(ms).toLocaleDateString('tr-TR', { timeZone: 'Europe/Istanbul' }) : '—');
export const zaman = (ms) => (ms ? new Date(ms).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', dateStyle: 'medium', timeStyle: 'short' }) : '—');
export function hizmetZamani(t) {
  // Eksik alan "undefined" olarak yazılmasın (eski/eksik kayıtlar).
  const parca = t.bitisTarih ? [`${tarih(t.tarih)} – ${tarih(t.bitisTarih)}`, t.saat] : [tarih(t.tarih), t.saat, t.sureSaat ? `${t.sureSaat} saat` : null];
  return parca.filter(Boolean).join(' · ');
}
const ROZET = { teklif: 'sari', onaylandi: 'sari', odeme_bildirildi: 'sari', odeme_alindi: 'yesil', tamamlandi: 'yesil', iptal: 'kirmizi', geri_cekildi: 'gri', suresi_doldu: 'gri' };
const IADE_ROZET = { isleniyor: 'sari', tamamlandi: 'gri', hata: 'kirmizi' };
/** Durum rozeti. İkinci biçim: durumRozeti(rezervasyonÖzeti) — iptal/iade varsa rengi iade durumundan alır. */
export const durumRozeti = (durum, yazi) => {
  if (durum && typeof durum === 'object') {
    const r = durum;
    return h('span', { sinif: `rozet ${r.iade ? IADE_ROZET[r.iade.durum] ?? 'gri' : ROZET[r.durum] ?? 'gri'}`, metin: yazi ?? r.durumYazi });
  }
  return h('span', { sinif: `rozet ${ROZET[durum] ?? 'gri'}`, metin: yazi });
};

/** URL'nin # kısmındaki parametre (sunucuya gitmez, sunucu kayıtlarına düşmez). */
export const parametre = (ad) => new URLSearchParams(location.hash.slice(1)).get(ad);

export function bildirim(kap, mesaj, tur = '') {
  const el = h('p', { sinif: `bildirim ${tur}`, metin: mesaj, role: tur === 'hata' ? 'alert' : 'status' });
  kap.prepend(el);
  return el;
}
export const yukleniyor = (metin = 'Yükleniyor…') => h('p', { sinif: 'yukleniyor', metin });

/** Rezervasyon kesinleştikten sonra müşteriye gösterilen hizmet veren telefonu (tıklayınca arar). */
export function telefonKarti(tel, { baslik = 'Yat sahibinin telefonu', not = 'Rezervasyonunuz için kayıtlı numara. Buluşma, rota ve hava durumu için arayabilirsiniz.', ara = 'Ara' } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  const ik = document.createElementNS(ns, 'svg');
  ik.setAttribute('viewBox', '0 0 24 24');
  ik.setAttribute('aria-hidden', 'true');
  const yol = document.createElementNS(ns, 'path');
  yol.setAttribute('d', 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2');
  ik.append(yol);
  const sade = tel.replace(/[^\d+]/g, '');
  return h(
    'div',
    { sinif: 'tel-kart' },
    h('span', { sinif: 'tel-ik' }, ik),
    h('div', { sinif: 'tel-yazi' }, h('small', { metin: baslik }), h('a', { href: `tel:${sade}`, metin: tel }), h('span', { metin: not })),
    h('a', { sinif: 'tel-ara', href: `tel:${sade}`, metin: ara }),
  );
}

/**
 * Tarayıcının onay penceresi (confirm) yerine: düğmenin yerinde açılan onay satırı.
 * Sayfayı kapatan bir pencere açılmaz; Vazgeç ya da Esc eski düğmeyi geri getirir.
 * @returns Promise<boolean>
 */
export function onayIste(dug, { soru, aciklama = '', evet = 'Evet', vazgec = 'Vazgeç', tehlike = false } = {}) {
  return new Promise((coz) => {
    const hayir = h('button', { sinif: 'dug cizgi', type: 'button', metin: vazgec });
    const tamam = h('button', { sinif: `dug ${tehlike ? 'tehlike-dolu' : 'koyu'}`, type: 'button', metin: evet });
    const satir = h(
      'div',
      { sinif: `onay-satir${tehlike ? ' tehlike' : ''}`, role: 'alertdialog', 'aria-label': soru },
      h('div', { sinif: 'onay-satir-yazi' }, h('b', { metin: soru }), aciklama ? h('small', { metin: aciklama }) : null),
      h('div', { sinif: 'onay-satir-dug' }, hayir, tamam),
    );
    const eski = dug.hidden;
    dug.hidden = true;
    dug.after(satir);
    tamam.focus({ preventScroll: true });
    satir.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    const bitir = (v) => {
      satir.remove();
      dug.hidden = eski;
      if (!v) dug.focus({ preventScroll: true });
      coz(v);
    };
    hayir.addEventListener('click', () => bitir(false));
    tamam.addEventListener('click', () => bitir(true));
    satir.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); bitir(false); } });
  });
}

/** Düğmeye basılınca işlem bitene kadar kilitler; hata olursa mesajı gösterir. */
export function islemDugmesi(etiket, sinif, f, hataKap) {
  const d = h('button', { sinif: `dug ${sinif}`, type: 'button', metin: etiket });
  d.addEventListener('click', async () => {
    d.disabled = true;
    try {
      await f(d);
    } catch (e) {
      if (hataKap) bildirim(hataKap, e.message, 'hata');
      else {
        const not = h('p', { sinif: 'bildirim hata', role: 'alert', metin: e.message });
        d.after(not);
        setTimeout(() => not.remove(), 8000);
      }
    } finally {
      d.disabled = false;
    }
  });
  return d;
}
