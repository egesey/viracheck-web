// Profil (sitedeki kişi simgesi buraya açılır): müşterinin yaklaşan ve geçmiş yat kiralamaları,
// organizasyonları, rezervasyon özetleri ve mesajları. Hizmet veren ve yönetici panellerine
// yalnızca sayfanın altındaki küçük bağlantılarla gidilir; profil kimseyi panele yönlendirmez.
import { adres, SITE, siteSayfa, bosalt, cagir, cikis, durumRozeti, girisKarti, h, kullanici, onayIste, tl, ustSerit, yukleniyor } from './uyg.js?v=d1f776d4bf';
import { iadeBilgisi, iptalEdilebilir, kabulBekliyor, kabulBilgisi } from './iade.js?v=d1f776d4bf';

const AYLAR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const AYLAR_UZUN = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const TZ = { timeZone: 'Europe/Istanbul' };
const bugun = () => new Date().toLocaleDateString('sv-SE', TZ); // YYYY-MM-DD
const basHarf = (ad) => String(ad || '?').split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toLocaleUpperCase('tr-TR');
const parcala = (s) => { const [y, a, g] = s.split('-').map(Number); return { y, a, g }; };
const uzunTarih = (s) => { const { y, a, g } = parcala(s); return `${g} ${AYLAR_UZUN[a - 1]} ${y}`; };
const gunTarih = (ms) => (ms ? new Date(ms).toLocaleDateString('tr-TR', { ...TZ, day: 'numeric', month: 'long', year: 'numeric' }) : '—');
const listeZamani = (ms) => (ms ? new Date(ms).toLocaleDateString('tr-TR', { ...TZ, day: 'numeric', month: 'short' }) : '');
const bitis = (t) => t.bitisTarih || t.tarih;
const IPTAL = new Set(['iptal', 'geri_cekildi', 'suresi_doldu']);

const DIL_ADI = { en: 'İngilizce', de: 'Almanca', ru: 'Rusça', ar: 'Arapça', fa: 'Farsça', fr: 'Fransızca', es: 'İspanyolca' };
const SVG = {
  yat: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M12 4l6 9h-6M3 16h18l-2.5 4h-13z"/></svg>',
  org: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.3 4.7 5.2.8-3.8 3.7.9 5.2L12 15l-4.6 2.4.9-5.2-3.8-3.7 5.2-.8z"/><path d="M5 21h14"/></svg>',
  belge: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
  sohbet: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9.5L4 20z"/><path d="M8 9h8M8 12h5"/></svg>',
  takvim: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  saat: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  kisi: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5M17.5 14a5 5 0 0 1 3 5"/></svg>',
  konum: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/></svg>',
  ok: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>',
  kilit: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  dil: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3"/></svg>',
  zil: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>',
};
function svg(ad) {
  const t = document.createElement('template');
  t.innerHTML = SVG[ad];
  return t.content.firstElementChild;
}

// ------------------------------------------------------------------ kartlar
function rezKart(r, gecmis) {
  const t = r.teklif;
  const { g, a } = parcala(t.tarih);
  const org = t.tur === 'organizasyon';
  const zaman = t.bitisTarih ? `${uzunTarih(t.tarih)} → ${uzunTarih(t.bitisTarih)}` : `${uzunTarih(t.tarih)} · ${t.saat} · ${t.sureSaat} saat`;
  return h(
    'article',
    { sinif: `pf-rez${gecmis ? ' gecmis' : ''}${IPTAL.has(r.durum) ? ' iptal' : ''}` },
    h('div', { sinif: 'pf-tarih', 'aria-hidden': 'true' }, h('b', { metin: String(g) }), h('span', { metin: AYLAR[a - 1] })),
    h(
      'div',
      { sinif: 'pf-rez-ic' },
      h('div', { sinif: 'pf-rez-ust' }, h('span', { sinif: 'pf-tur' }, svg(org ? 'org' : 'yat'), org ? 'Organizasyon' : 'Yat kiralama'), durumRozeti(r)),
      h('h3', { metin: t.baslik }),
      h('p', { sinif: 'pf-rez-kim', metin: r.rol === 'ortak' ? `Müşteri: ${r.musteriAd || '—'}` : r.ortakAd }),
      h(
        'ul',
        { sinif: 'pf-rez-bilgi' },
        h('li', {}, svg('takvim'), zaman),
        h('li', {}, svg('kisi'), `${t.kisi} kişi`),
        t.iskele ? h('li', {}, svg('konum'), t.iskele) : null,
        r.rol === 'ortak' && r.musteriDili && r.musteriDili !== 'tr' ? h('li', {}, svg('dil'), h('span', {}, h('span', { metin: 'Müşterinin dili' }), ': ', h('b', { metin: DIL_ADI[r.musteriDili] ?? r.musteriDili }))) : null,
      ),
      kabulBekliyor(r) ? kabulBilgisi(r, r.rol) : null,
      r.iade || r.odeme?.inceleme ? iadeBilgisi(r, r.rol) : null,
      r.rol !== 'ortak' && r.odeme?.siradaki?.kisim === 'kalan' && !r.iade ? h('p', { sinif: 'bildirim uyari', metin: `Kalan ödeme ${tl(r.odeme.siradaki.tutar)} · son gün ${uzunTarih(r.odeme.kalanSonGun)}` }) : null,
      h(
        'div',
        { sinif: 'pf-rez-alt' },
        h('div', { sinif: 'pf-tutar' }, h('small', { metin: 'Toplam' }), h('b', { metin: tl(t.fiyat) })),
        r.rol === 'ortak' && t.komisyon != null ? h('div', { sinif: 'pf-tutar soluk' }, h('small', { metin: 'Komisyon' }), h('b', { metin: tl(t.komisyon) })) : null,
        h(
          'div',
          { sinif: 'pf-rez-dug' },
          r.sohbetId ? h('a', { sinif: 'dug cizgi', href: adres(`/mesajlar#id=${encodeURIComponent(r.sohbetId)}`) }, svg('sohbet'), 'Mesajlar') : null,
          r.rol === 'ortak' && kabulBekliyor(r) ? h('a', { sinif: 'dug altin', href: adres('/ortak') }, 'Onayla / reddet') : null,
          r.belgeKodu ? h('a', { sinif: 'dug altin', href: adres(`/belge#id=${encodeURIComponent(r.id)}`) }, svg('belge'), 'Özet') : null,
          // Kalan ödeme, iptal ve iade özet sayfasında yürür (iade iyzico üzerinden otomatik).
          r.rol !== 'ortak' && r.odeme?.siradaki?.kisim === 'kalan' && !r.iade ? h('a', { sinif: 'dug altin', href: adres(`/belge#id=${encodeURIComponent(r.id)}`) }, `Kalanı öde · ${tl(r.odeme.siradaki.tutar)}`) : null,
          r.rol !== 'ortak' && iptalEdilebilir(r) ? h('a', { sinif: 'dug cizgi', href: adres(`/belge#id=${encodeURIComponent(r.id)}`) }, 'İptal et') : null,
        ),
      ),
    ),
  );
}

function sozlesmeSatiri(r) {
  const t = r.teklif;
  return h(
    'a',
    { sinif: 'pf-sozlesme', href: adres(`/belge#id=${encodeURIComponent(r.id)}`) },
    h('span', { sinif: 'pf-sozlesme-ik' }, svg('belge')),
    h('span', { sinif: 'pf-sozlesme-ic' }, h('b', { metin: t.baslik }), h('small', { metin: `${r.rol === 'ortak' ? `Müşteri: ${r.musteriAd || '—'}` : r.ortakAd} · ${uzunTarih(t.tarih)} · ödeme ${gunTarih(r.onay)}` })),
    h('code', { metin: r.belgeKodu }),
    h('span', { sinif: 'pf-sozlesme-ok' }, svg('ok')),
  );
}

function sohbetSatiri(s) {
  return h(
    'a',
    { sinif: `pf-sohbet${s.okunmamis ? ' yeni' : ''}`, href: adres(`/mesajlar#id=${encodeURIComponent(s.id)}`) },
    h('span', { sinif: 'pf-avatar kucuk', 'aria-hidden': 'true', metin: basHarf(s.rol === 'ortak' ? s.karsi : s.ortakAd) }),
    h('span', { sinif: 'pf-sohbet-ic' }, h('b', { metin: s.rol === 'ortak' ? s.karsi : s.hizmetAd }), h('small', { metin: `${s.rol === 'ortak' ? `Müşteri · ${s.hizmetAd}` : s.ortakAd} · ${s.talepYazi}` })),
    h('span', { sinif: 'pf-sohbet-sag' }, h('time', { metin: listeZamani(s.sonMesajAt) }), s.okunmamis ? h('span', { sinif: 'gk-sayi', metin: String(s.okunmamis) }) : null),
  );
}

function bos(ikon, baslik, metin, dug) {
  return h('div', { sinif: 'pf-bos' }, svg(ikon), h('b', { metin: baslik }), h('p', { metin: metin }), dug ?? null);
}

// ------------------------------------------------------------------ sayfa
async function ana() {
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  if (!k) {
    kap.append(
      h('section', { sinif: 'kart koyu pf-giris' }, h('span', { sinif: 'etiket', metin: 'Hesabım' }), h('h1', {}, 'Kiralamalarınız, ', h('em', { sinif: 'altin', metin: 'tek yerde.' })), h('p', { metin: 'Yaklaşan ve geçmiş yat kiralamalarınız, organizasyonlarınız, rezervasyon özetleriniz ve yat sahipleriyle mesajlarınız burada. Şifre oluşturmanız gerekmez.' })),
      girisKarti('Profilinizi görmek için giriş yapın.'),
    );
    return;
  }

  const yer = yukleniyor();
  kap.append(yer);
  const [ben, p] = await Promise.all([cagir('ben'), cagir('m.profil')]);
  yer.remove();

  const ad = k.displayName || (k.email ?? '').split('@')[0] || 'Hesabım';
  const uyelik = k.metadata?.creationTime ? new Date(k.metadata.creationTime) : null;
  const alan = h('div');
  kap.append(alan);

  // Hesap bir yat sahibine bağlıysa iki taraf var: kiralayan olarak ve yat sahibi olarak.
  const TARAF = {
    musteri: { rezervasyonlar: p.rezervasyonlar.map((x) => ({ ...x, rol: 'musteri' })), sohbetler: p.sohbetler },
    ortak: p.ortak ? { rezervasyonlar: p.ortak.rezervasyonlar.map((x) => ({ ...x, rol: 'ortak' })), sohbetler: p.ortak.sohbetler, onayBekleyen: p.ortak.onayBekleyen ?? 0 } : null,
  };
  const ROL_ANAHTARI = 'vc.profil.rol';
  let rol = 'musteri';
  if (TARAF.ortak) {
    let kayitli = '';
    try { kayitli = localStorage.getItem(ROL_ANAHTARI) ?? ''; } catch { /* özel pencere */ }
    const musteriBos = !TARAF.musteri.rezervasyonlar.length && !TARAF.musteri.sohbetler.length;
    rol = kayitli === 'musteri' || kayitli === 'ortak' ? kayitli : musteriBos ? 'ortak' : 'musteri';
  }
  function ciz() {
    bosalt(alan);
    const v = TARAF[rol];
    const ortakMi = rol === 'ortak';
    ciziTaraf(v, ortakMi);
  }
  function ciziTaraf(p, ortakMi) {
  const kap = alan;
  const gun = bugun();
  const gecerli = p.rezervasyonlar.filter((r) => !IPTAL.has(r.durum));
  const yaklasan = gecerli.filter((r) => bitis(r.teklif) >= gun).sort((a, b) => a.teklif.tarih.localeCompare(b.teklif.tarih));
  const gecmis = p.rezervasyonlar.filter((r) => IPTAL.has(r.durum) || bitis(r.teklif) < gun).sort((a, b) => b.teklif.tarih.localeCompare(a.teklif.tarih));
  const gecmisYat = gecmis.filter((r) => r.teklif.tur !== 'organizasyon');
  const organizasyonlar = p.rezervasyonlar.filter((r) => r.teklif.tur === 'organizasyon').sort((a, b) => b.teklif.tarih.localeCompare(a.teklif.tarih));
  const sozlesmeler = p.rezervasyonlar.filter((r) => r.belgeKodu);
  const okunmamis = p.sohbetler.reduce((t, s) => t + s.okunmamis, 0);

  // Kahraman: kişi kartı ve sayılar
  const sayi = (n, etiket, sekme) => h('a', { sinif: 'pf-sayi', href: `#${sekme}` }, h('b', { metin: String(n) }), h('span', { metin: etiket }));
  kap.append(
    h(
      'section',
      { sinif: 'pf-kahraman' },
      h(
        'div',
        { sinif: 'pf-kim' },
        h('span', { sinif: 'pf-avatar', 'aria-hidden': 'true', metin: basHarf(ad) }),
        h(
          'div',
          {},
          h('span', { sinif: 'etiket', metin: ortakMi ? 'Yat sahibi olarak' : 'Hesabım' }),
          h('h1', { metin: ad }),
          h('p', {}, k.email ?? '', uyelik ? h('span', { metin: ` · ${AYLAR_UZUN[uyelik.getMonth()]} ${uyelik.getFullYear()}’den beri üye` }) : null),
        ),
      ),
      // İş ortağı hesabıysa kartın sağ üstünde panele geçiş (ilanlar, performans, kazanç, kapalı günler).
      TARAF.ortak ? h('a', { sinif: 'pf-ortak-dug', href: adres('/ortak') }, 'İş ortağı paneli', svg('ok')) : null,
      h(
        'div',
        { sinif: 'pf-sayilar' },
        sayi(yaklasan.length, 'Yaklaşan', 'yaklasan'),
        sayi(gecmisYat.length, ortakMi ? 'Geçmiş kiralama' : 'Geçmiş kiralama', 'kiralamalar'),
        sayi(organizasyonlar.length, 'Organizasyon', 'organizasyonlar'),
        sayi(sozlesmeler.length, 'Belge', 'sozlesmeler'),
      ),
    ),
  );

  // Onayınızı bekleyen kiralamalar (yat sahibi tarafı, varsa en üstte)
  if (ortakMi && p.onayBekleyen) {
    kap.append(h('p', { sinif: 'pf-not' }, svg('zil'), `${p.onayBekleyen} kiralama onayınızı bekliyor. Süre içinde onaylamazsanız ödeme müşteriye iade edilir. `, h('a', { href: adres('/ortak'), metin: 'Onayla / reddet' })));
  }

  // Sekmeler
  const SEKMELER = [
    ['yaklasan', 'Yaklaşan', yaklasan.length],
    ['kiralamalar', 'Geçmiş kiralamalar', gecmisYat.length],
    ['organizasyonlar', 'Organizasyonlar', organizasyonlar.length],
    ['sozlesmeler', 'Belgeler', sozlesmeler.length],
    ['mesajlar', 'Mesajlar', okunmamis],
  ];
  const sekmeEl = h('nav', { sinif: 'pf-sekmeler', role: 'tablist' }, ...SEKMELER.map(([id, yazi, n]) => h('a', { href: `#${id}`, role: 'tab', 'data-sekme': id }, yazi, n ? h('span', { sinif: id === 'mesajlar' ? 'gk-sayi' : 'pf-sekme-sayi', metin: String(n) }) : null)));
  const govde = h('section', { sinif: 'pf-govde', role: 'tabpanel' });
  kap.append(sekmeEl, govde);

  const yatlaraGit = ortakMi
    ? null
    : h('a', { sinif: 'dug altin', href: siteSayfa('sahibinden-yat.html#tekneler') }, 'Yatlara göz at', svg('ok'));
  const B = ortakMi
    ? {
        yaklasan: ['Yaklaşan rezervasyonunuz yok', 'Müşteri ilanınızdan kiralayıp ödediğinde rezervasyon burada görünür.'],
        kiralamalar: ['Henüz geçmiş kiralama yok', 'Gerçekleşen kiralamalarınız özetleriyle birlikte burada saklanır.'],
        organizasyonlar: ['Henüz organizasyon yok', 'Onaylanan organizasyon rezervasyonlarınız burada listelenir.'],
        sozlesmeler: ['Henüz belge yok', 'Ödenen her rezervasyonun numaralı özeti burada saklanır; istediğiniz zaman açıp yazdırabilirsiniz.'],
        mesajlar: ['Henüz mesaj yok', 'Müşteriler yatınızın sayfasından yazdığında mesajlar burada görünür.'],
      }
    : {
        yaklasan: ['Yaklaşan rezervasyonunuz yok', 'Bir yat seçin, tarihinizi ve saatinizi belirleyip kiralayın; rezervasyonunuz burada görünür.'],
        kiralamalar: ['Henüz geçmiş kiralamanız yok', 'Tamamlanan yat kiralamalarınız özetleriyle birlikte burada saklanır.'],
        organizasyonlar: ['Henüz organizasyonunuz yok', 'Yatta doğum günü, evlilik teklifi gibi organizasyonlarınız burada listelenir.'],
        sozlesmeler: ['Henüz belgeniz yok', 'Kiraladığınız her rezervasyonun numaralı özeti burada saklanır; istediğiniz zaman açıp yazdırabilirsiniz.'],
        mesajlar: ['Henüz mesajınız yok', 'Bir yatın sayfasında tarih seçip yat sahibine yazabilirsiniz.'],
      };
  const izgara = (liste, gecmisMi) => h('div', { sinif: 'pf-izgara' }, ...liste.map((r) => rezKart(r, gecmisMi)));
  const ICERIK = {
    yaklasan: () => (yaklasan.length ? izgara(yaklasan, false) : bos('takvim', ...B.yaklasan, yatlaraGit)),
    kiralamalar: () => (gecmisYat.length ? izgara(gecmisYat, true) : bos('yat', ...B.kiralamalar)),
    organizasyonlar: () => (organizasyonlar.length ? izgara(organizasyonlar, false) : bos('org', ...B.organizasyonlar, ortakMi ? null : h('a', { sinif: 'dug cizgi', href: siteSayfa('istanbul-organizasyon.html#paketler') }, 'Organizasyonlara bak', svg('ok')))),
    sozlesmeler: () => (sozlesmeler.length
      ? h('div', { sinif: 'pf-liste' }, h('p', { sinif: 'pf-not' }, svg('kilit'), ortakMi ? 'Rezervasyon özetleri numaralıdır ve değiştirilemez.' : 'Rezervasyon özetleri numaralıdır ve değiştirilemez. Ödeme yalnızca site üzerinden, iyzico ile yapılır; başka bir hesaba para göndermeyin.'), ...sozlesmeler.map(sozlesmeSatiri))
      : bos('belge', ...B.sozlesmeler)),
    mesajlar: () => (p.sohbetler.length
      ? h('div', { sinif: 'pf-liste' }, ...p.sohbetler.map(sohbetSatiri), h('a', { sinif: 'dug cizgi pf-tum', href: adres('/mesajlar') }, 'Bütün mesajlar', svg('ok')))
      : bos('sohbet', ...B.mesajlar, ortakMi ? null : yatlaraGit)),
  };
  sekmeAc = function () {
    const id = Object.hasOwn(ICERIK, location.hash.slice(1)) ? location.hash.slice(1) : 'yaklasan';
    sekmeEl.querySelectorAll('a').forEach((a) => a.setAttribute('aria-selected', String(a.dataset.sekme === id)));
    bosalt(govde).append(ICERIK[id]());
  };
  sekmeAc();
  }
  let sekmeAc = () => {};
  addEventListener('hashchange', () => sekmeAc());
  // Sekmeler geçmişe eklenmez: tarayıcının Geri tuşu sekmeler arasında dolaşmaz, geldiğiniz sayfaya döner.
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || !kap.contains(a)) return;
    e.preventDefault();
    history.replaceState(null, '', a.getAttribute('href'));
    sekmeAc();
  });
  const TARAF_AD = p.ortak?.ad ?? '';

  // İki taraf varsa üstte geçiş: kiralayan olarak / yat sahibi olarak.
  if (TARAF.ortak) {
    const dugme = (r, yazi) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(rol === r), metin: yazi });
      b.addEventListener('click', () => {
        if (rol === r) return;
        rol = r;
        try { localStorage.setItem(ROL_ANAHTARI, r); } catch { /* özel pencere */ }
        gecis.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        ciz();
      });
      return b;
    };
    const gecis = h('div', { sinif: 'pf-rol', role: 'group', 'aria-label': 'Hangi taraf' }, dugme('musteri', 'Kiralayan olarak'), dugme('ortak', `Yat sahibi olarak · ${TARAF_AD}`));
    alan.before(gecis);
  }
  ciz();

  // Hesap: çıkış ve bilgiler. Paneller yalnızca küçük bağlantı (rolü olanlar için).
  const paneller = [];
  if (ben.ortakId) paneller.push(h('a', { href: adres('/ortak'), metin: 'İş ortağı paneli' }));
  if (ben.yonetici) paneller.push(h('a', { href: 'https://viracheck-app.web.app/#rezervasyon', metin: 'Yönetim paneli' }));
  kap.append(
    h(
      'footer',
      { sinif: 'pf-hesap' },
      h('div', {}, h('b', { metin: 'Hesap' }), h('p', { metin: 'Google hesabınızla giriş yapıyorsunuz. Yat sahiplerine yalnızca adınız görünür; e-postanız yalnızca kiraladığınız rezervasyonun özetinde yer alır.' })),
      h(
        'div',
        { sinif: 'pf-hesap-dug' },
        h('a', { href: siteSayfa('kvkk-tr.html'), metin: 'Kişisel veriler' }),
        ...paneller,
        h('button', { sinif: 'dug cizgi', type: 'button', metin: 'Çıkış yap', onclick: async (e) => {
          if (await onayIste(e.currentTarget, { soru: 'Hesabınızdan çıkış yapılsın mı?', aciklama: 'Hesabım ve yat sayfalarındaki sohbetler bu cihazda kapanır. Mesajlarınız ve rezervasyonlarınız silinmez; yeniden giriş yapınca hepsi yerinde olur.', evet: 'Evet, çıkış yap' })) {
            await cikis();
            location.reload();
          }
        } }),
      ),
    ),
  );
}

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
