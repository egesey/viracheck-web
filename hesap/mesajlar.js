// Mesajlar: üç bölmeli gelen kutusu (sohbetler · yazışma · ayrıntılar). /mesajlar#id=<sohbet>
// Teklif hazırlama (hizmet veren) ve sözleşme onayı (müşteri) açılır pencere değil, yazışma
// bölmesinin içinde tam görünüm olarak açılır. Yeni mesajlar birkaç saniyede bir alınır.
import { adres, SITE, siteSayfa, bosalt, cagir, durumRozeti, girisKarti, h, hizmetZamani, kullanici, okunmamisYaz, onayIste, parametre, telefonKarti, tl, ustSerit, yukleniyor } from './uyg.js';
import { onayKarti, teklifKartlari } from './teklif-gorunum.js';
import { teklifFormu } from './teklif-formu.js';
import { iadeBilgisi, iadeDugmeleri } from './iade.js';

const ARALIK = 4000;
const LISTE_ARALIK = 15000;
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const DONEM = { gunduz: 'Gündüz', gun_batimi: 'Gün batımı', gece: 'Gece', sabah: 'Sabah', ogleden_sonra: 'Öğleden sonra', tam_gun: 'Tam gün' };
const TZ = { timeZone: 'Europe/Istanbul' };
const saat = (ms) => new Date(ms).toLocaleTimeString('tr-TR', { ...TZ, hour: '2-digit', minute: '2-digit' });
const gunAdi = (ms) => {
  const g = new Date(ms).toLocaleDateString('tr-TR', TZ);
  if (g === new Date().toLocaleDateString('tr-TR', TZ)) return 'Bugün';
  if (g === new Date(Date.now() - 864e5).toLocaleDateString('tr-TR', TZ)) return 'Dün';
  return new Date(ms).toLocaleDateString('tr-TR', { ...TZ, day: 'numeric', month: 'long' });
};
const listeZamani = (ms) => (!ms ? '' : gunAdi(ms) === 'Bugün' ? saat(ms) : gunAdi(ms) === 'Dün' ? 'Dün' : new Date(ms).toLocaleDateString('tr-TR', { ...TZ, day: 'numeric', month: 'short' }));
const kisaTarih = (s) => { const [y, a, g] = s.split('-').map(Number); return `${g} ${AYLAR[a - 1]} ${y}`; };
const basHarf = (ad) => String(ad || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toLocaleUpperCase('tr-TR');

const SVG = {
  gonder: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/></svg>',
  geri: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H6M11 6l-6 6 6 6"/></svg>',
  belge: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
  kilit: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>',
  sohbet: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9.5L4 20z"/><path d="M8 9h8M8 12h5"/></svg>',
  takvim: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  saat: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  kisi: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5M17.5 14a5 5 0 0 1 3 5"/></svg>',
  tik: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4.5 4.5L19 7"/></svg>',
  bilgi: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.01"/></svg>',
  odeme: '<svg class="ik" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h18M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18M12 3l9 5H3z"/></svg>',
};
function svg(ad) {
  const t = document.createElement('template');
  t.innerHTML = SVG[ad];
  return t.content.firstElementChild;
}
function talepSatirlari(t) {
  if (!t) return [];
  const s = [[svg('takvim'), t.bitisTarih ? `${kisaTarih(t.tarih)} → ${kisaTarih(t.bitisTarih)}` : kisaTarih(t.tarih)]];
  if (t.saat || t.sureSaat || t.donem) s.push([svg('saat'), [t.saat, t.donem && DONEM[t.donem], t.sureSaat && `${t.sureSaat} saat`].filter(Boolean).join(' · ')]);
  if (t.kisi) s.push([svg('kisi'), `${t.kisi} kişi`]);
  return s;
}

async function ana() {
  const k = await kullanici();
  const kap = document.getElementById('ana');
  if (!k) {
    ustSerit(null);
    kap.className = 'ic';
    bosalt(kap).append(
      h('section', { sinif: 'kart koyu' }, h('span', { sinif: 'etiket', metin: 'Mesajlar' }), h('h1', {}, 'Yazışmalarınız, ', h('em', { sinif: 'altin', metin: 'tek yerde.' })), h('p', { metin: 'Yat sahipleri ve organizatörlerle ViraCheck üzerinden yazışırsınız; teklif ve rezervasyon sözleşmesi de aynı sohbete gelir.' })),
      girisKarti('Mesajlarınızı görmek için giriş yapın.'),
    );
    return;
  }
  ustSerit(k, 0);

  // ------------------------------------------------------------ iskelet
  const listeEl = h('div', { sinif: 'gk-liste-ic' });
  const sekmeTum = h('button', { type: 'button', 'aria-pressed': 'true', metin: 'Tümü' });
  const sekmeYeni = h('button', { type: 'button', 'aria-pressed': 'false', metin: 'Okunmamış' });
  const sol = h('aside', { sinif: 'gk-sol', 'aria-label': 'Sohbetler' }, h('div', { sinif: 'gk-sol-bas' }, h('h1', { metin: 'Mesajlar' }), h('div', { sinif: 'gk-sekme' }, sekmeTum, sekmeYeni)), listeEl);
  const orta = h('section', { sinif: 'gk-orta' });
  const sag = h('aside', { sinif: 'gk-sag', 'aria-label': 'Ayrıntılar' });
  const izgara = h('div', { sinif: 'gk' }, sol, orta, sag);
  kap.className = 'gk-ana';
  bosalt(kap).append(izgara);

  let sohbetler = [];
  let yalnizYeni = false;
  let acik = null; // açık sohbet denetimi
  let benimCache = null;

  // ------------------------------------------------------------ liste
  function listeCiz() {
    bosalt(listeEl);
    const g = yalnizYeni ? sohbetler.filter((x) => x.okunmamis) : sohbetler;
    if (!g.length) {
      listeEl.append(
        h(
          'div',
          { sinif: 'gk-bos-liste' },
          svg('sohbet'),
          h('p', { metin: yalnizYeni ? 'Okunmamış mesaj yok.' : 'Henüz bir sohbetiniz yok. Bir yatın sayfasında tarih seçip yat sahibine yazabilirsiniz.' }),
          yalnizYeni ? null : h('a', { sinif: 'dug cizgi', href: siteSayfa('sahibinden-yat.html#tekneler'), metin: 'Yatlara göz at' }),
        ),
      );
      return;
    }
    for (const s of g) {
      const ad = s.rol === 'ortak' ? s.karsi : s.ortakAd;
      listeEl.append(
        h(
          'a',
          { sinif: `gk-satir${s.okunmamis ? ' yeni' : ''}${acik?.id === s.id ? ' secili' : ''}`, href: `#id=${encodeURIComponent(s.id)}` },
          h('span', { sinif: 'gk-avatar', 'aria-hidden': 'true', metin: basHarf(ad) }),
          h(
            'span',
            { sinif: 'gk-satir-ic' },
            h('span', { sinif: 'gk-satir-ust' }, h('b', { metin: ad }), h('time', { metin: listeZamani(s.sonMesajAt) })),
            h('span', { sinif: 'gk-satir-yat' }, s.rol === 'ortak' ? h('span', { sinif: 'gk-rol', metin: 'Müşteri' }) : null, s.hizmetAd),
            h('span', { sinif: 'gk-satir-alt' }, h('span', { metin: s.talepYazi }), s.okunmamis ? h('span', { sinif: 'gk-sayi', metin: String(s.okunmamis) }) : null),
          ),
        ),
      );
    }
  }
  async function listeYenile() {
    try {
      const x = await cagir('s.liste');
      sohbetler = x.sohbetler;
      okunmamisYaz(x.okunmamis);
      listeCiz();
    } catch { /* sonraki turda */ }
  }
  [sekmeTum, sekmeYeni].forEach((b) => b.addEventListener('click', () => {
    yalnizYeni = b === sekmeYeni;
    sekmeTum.setAttribute('aria-pressed', String(!yalnizYeni));
    sekmeYeni.setAttribute('aria-pressed', String(yalnizYeni));
    listeCiz();
  }));

  // ------------------------------------------------------------ boş orta
  function bosOrta() {
    acik?.durdur();
    acik = null;
    izgara.classList.remove('sohbette');
    bosalt(orta).append(h('div', { sinif: 'gk-bos' }, svg('sohbet'), h('b', { metin: 'Bir sohbet seçin' }), h('p', { metin: 'Yat sahibiyle ya da müşterinizle yazışmalarınız, teklifler ve sözleşmeler burada.' })));
    bosalt(sag);
  }

  // ------------------------------------------------------------ sohbet
  async function sohbetAc(id) {
    acik?.durdur();
    izgara.classList.add('sohbette');
    bosalt(orta).append(yukleniyor());
    bosalt(sag);
    let ilk;
    try {
      ilk = await cagir('s.getir', { id });
    } catch (e) {
      bosalt(orta).append(h('div', { sinif: 'gk-bos' }, h('b', { metin: 'Sohbet açılamadı' }), h('p', { metin: e.message })));
      return;
    }
    const s = ilk.sohbet;
    const rol = s.rol;
    const karsiAd = rol === 'ortak' ? s.karsi : s.ortakAd;
    let zamanlayici = null;
    const d = { id, durdur: () => { if (zamanlayici) clearInterval(zamanlayici); zamanlayici = null; } };
    acik = d;
    listeCiz();

    // orta: başlık + talep şeridi + akış + yazma
    const durumEl = h('span', { sinif: 'gk-durum' });
    const ayrintiDug = h('button', { sinif: 'gk-ayrinti-dug', type: 'button', 'aria-label': 'Ayrıntılar' }, svg('bilgi'));
    const bas = h(
      'header',
      { sinif: 'gk-bas' },
      h('a', { sinif: 'gk-geri', href: '#', 'aria-label': 'Sohbetler' }, svg('geri')),
      h('span', { sinif: 'gk-avatar buyuk', 'aria-hidden': 'true', metin: basHarf(karsiAd) }),
      h('div', { sinif: 'gk-bas-ad' }, h('b', { metin: karsiAd }), h('small', {}, `${s.hizmetAd} · `, durumEl)),
      ayrintiDug,
    );
    const talepSerit = h('div', { sinif: 'gk-talep' });
    const akis = h('div', { sinif: 'gk-akis', role: 'log', 'aria-live': 'polite' });
    const yazi = h('textarea', { rows: 1, maxlength: 1000, placeholder: 'Mesajınızı yazın…', 'aria-label': 'Mesaj' });
    const gonder = h('button', { sinif: 'gk-gonder', type: 'button', 'aria-label': 'Gönder' }, svg('gonder'));
    const hata = h('p', { sinif: 'gk-hata', hidden: true, role: 'alert' });
    const yaz = h('div', { sinif: 'gk-yaz' }, h('div', { sinif: 'gk-yaz-satir' }, yazi, gonder), hata, h('p', { sinif: 'gk-kural' }, svg('kilit'), 'Telefon, IBAN, e-posta ve bağlantı paylaşılamaz. Ödeme bilgisi yalnızca onaylanan sözleşmede yer alır.'));
    const sohbetGorunum = h('div', { sinif: 'gk-sohbet' }, talepSerit, akis, yaz);
    const panel = h('div', { sinif: 'gk-panel', hidden: true });
    bosalt(orta).append(bas, sohbetGorunum, panel);
    bas.querySelector('.gk-geri').addEventListener('click', (e) => { e.preventDefault(); history.replaceState(null, '', location.pathname); bosOrta(); });
    ayrintiDug.addEventListener('click', () => izgara.classList.toggle('ayrinti'));

    // sağ: ayrıntılar
    const sagTalep = h('ul', { sinif: 'gk-bilgi-liste' });
    const sagTeklif = h('div', { sinif: 'gk-teklifler' });
    const sagIslem = h('div', { sinif: 'gk-sag-islem' });
    bosalt(sag).append(
      h('div', { sinif: 'gk-sag-kart koyu' }, h('span', { sinif: 'etiket', metin: rol === 'ortak' ? 'Müşteri talebi' : 'Yat' }), h('h2', { metin: s.hizmetAd }), h('p', { metin: rol === 'ortak' ? `${s.karsi} · müşteri` : `${s.ortakAd} · ViraCheck iş ortağı` })),
      h('div', { sinif: 'gk-sag-kart' }, h('span', { sinif: 'etiket', metin: 'Talep' }), sagTalep),
      h('div', { sinif: 'gk-sag-kart' }, h('span', { sinif: 'etiket', metin: 'Teklifler' }), sagTeklif, sagIslem),
      h(
        'ul',
        { sinif: 'gk-guven' },
        h('li', {}, svg('kilit'), h('span', {}, h('b', { metin: 'Kayıtlı yazışma' }), 'Mesajlar şifreli saklanır; telefon ve IBAN paylaşılamaz.')),
        h('li', {}, svg('belge'), h('span', {}, h('b', { metin: 'Sözleşme' }), 'Teklif onaylanınca numaralı, değiştirilemez sözleşme oluşur.')),
        h('li', {}, svg('odeme'), h('span', {}, h('b', { metin: 'Ödeme' }), 'ViraCheck ödeme almaz; ödeme sözleşmedeki doğrulanmış hesaba yapılır.')),
      ),
    );
    if (rol === 'ortak') sagIslem.append(h('button', { sinif: 'dug altin tam', type: 'button', onclick: () => teklifHazirla() }, svg('belge'), 'Teklif hazırla'));

    const teklifler = {};
    const kartlar = new Map();
    const gorulen = new Set();
    let sonAt = 0;
    let sonGun = '';

    function adim(etiket, islem, tid, onay, sinif = '') {
      const b = h('button', { sinif: `dug ${sinif}`, type: 'button' }, etiket);
      b.addEventListener('click', async () => {
        if (!(await onayIste(b, onay))) return;
        b.disabled = true;
        try {
          await cagir(islem, { id: tid });
          await yenile();
        } catch (e) {
          hata.textContent = e.message;
          hata.hidden = false;
          b.disabled = false;
        }
      });
      return b;
    }
    function teklifDugmeleri(t, tid) {
      const dug = h('div', { sinif: 'gk-kart-dug' });
      if (rol === 'musteri' && t.durum === 'teklif') dug.append(h('button', { sinif: 'dug altin', type: 'button', onclick: () => sozlesme(tid) }, svg('belge'), 'Sözleşmeyi incele ve onayla'));
      const odemeAdimi = !t.iade;
      if (rol === 'musteri' && t.durum === 'onaylandi' && odemeAdimi) dug.append(adim('Ödemeyi yaptım', 'm.odemeBildir', tid, { soru: 'Ödemeyi yaptınız mı?', aciklama: 'Yalnızca sözleşmede yazan, doğrulanmış hesaba yapılan ödemeyi bildirin. Hizmet veren ödemenin geldiğini onaylar.', evet: 'Evet, ödedim' }));
      if (rol === 'ortak' && t.durum === 'teklif') dug.append(adim('Geri çek', 'o.geriCek', tid, { soru: 'Teklif geri çekilsin mi?', aciklama: 'Müşteri bu teklifi artık onaylayamaz. İsterseniz sonra yeni bir teklif hazırlayabilirsiniz.', evet: 'Evet, geri çek', tehlike: true }, 'cizgi'));
      if (rol === 'ortak' && (t.durum === 'onaylandi' || t.durum === 'odeme_bildirildi') && odemeAdimi) dug.append(adim('Ödeme geldi', 'o.odemeAlindi', tid, { soru: 'Ödeme hesabınıza geldi mi?', aciklama: 'Onaylayınca müşteriye ödemenin alındığı bildirilir.', evet: 'Evet, geldi' }));
      if (t.belgeVar) dug.append(h('a', { sinif: 'dug cizgi', href: adres(`/belge#id=${encodeURIComponent(tid)}`) }, svg('belge'), 'Sözleşmeyi aç'));
      dug.append(...iadeDugmeleri({ ...t, id: tid }, rol, { ac: panelAc, yenile: async (kapat) => { if (kapat) panelKapat(); await yenile(); }, hataKap: hata.parentElement }));
      return dug;
    }
    function teklifCiz(kart, tid) {
      const t = teklifler[tid];
      // Kartta açık bir onay satırı (Evet / Vazgeç) varsa periyodik yenileme onu silmesin; karar verilince yenilenir.
      if (kart.querySelector('.onay-satir')) return;
      bosalt(kart);
      if (!t) return kart.append(h('p', { sinif: 'soluk kucuk', metin: 'Bu teklif artık geçerli değil.' }));
      const tk = t.teklif;
      kart.append(
        h('div', { sinif: 'gk-teklif-bas' }, h('span', { sinif: 'etiket', metin: 'Rezervasyon teklifi' }), durumRozeti(t)),
        h('h3', { metin: tk.baslik }),
        h('p', { sinif: 'gk-teklif-zaman', metin: `${hizmetZamani(tk)} · ${tk.kisi} kişi · ${tk.iskele}` }),
        h('div', { sinif: 'gk-teklif-tutar' }, h('div', {}, h('small', { metin: 'Toplam' }), h('b', { metin: tl(tk.fiyat) })), tk.kapora ? h('div', {}, h('small', { metin: 'Kapora' }), h('b', { metin: tl(tk.kapora) })) : null, rol === 'ortak' && tk.komisyon != null ? h('div', {}, h('small', { metin: 'Komisyon' }), h('b', { metin: tl(tk.komisyon) })) : null),
        ...(t.ortakTelefon ? [telefonKarti(t.ortakTelefon)] : []),
        ...(t.iade ? [iadeBilgisi({ ...t, id: tid }, rol)] : []),
        teklifDugmeleri(t, tid),
      );
    }
    function sagGuncelle(sohbet) {
      bosalt(sagTalep).append(...talepSatirlari(sohbet.talep).map(([i, m]) => h('li', {}, i, m)));
      bosalt(talepSerit).append(h('span', { sinif: 'gk-talep-ad', metin: 'Talep' }), ...talepSatirlari(sohbet.talep).map(([i, m]) => h('span', { sinif: 'gk-cip' }, i, m)));
      const liste = Object.entries(teklifler).sort((a, b) => (b[1].olusturma ?? 0) - (a[1].olusturma ?? 0));
      durumEl.textContent = liste.length ? liste[0][1].durumYazi : 'Sohbet açık';
      if (sagTeklif.querySelector('.onay-satir')) return;
      bosalt(sagTeklif);
      if (!liste.length) sagTeklif.append(h('p', { sinif: 'soluk kucuk', metin: rol === 'ortak' ? 'Anlaştığınızda teklifi buradan hazırlayın; sohbete kart olarak düşer.' : 'Yat sahibi teklif gönderdiğinde burada ve sohbette görünür.' }));
      for (const [tid, t] of liste) {
        sagTeklif.append(h('div', { sinif: 'gk-teklif-ozet' }, h('div', {}, h('b', { metin: tl(t.teklif.fiyat) }), h('small', { metin: hizmetZamani(t.teklif) })), durumRozeti(t), teklifDugmeleri(t, tid)));
      }
    }

    function ekle(m) {
      if (gorulen.has(m.id)) return;
      gorulen.add(m.id);
      sonAt = Math.max(sonAt, m.atMs);
      const g = gunAdi(m.atMs);
      if (g !== sonGun) {
        sonGun = g;
        akis.append(h('div', { sinif: 'gk-gun' }, h('span', { metin: g })));
      }
      const ben = m.kimden === rol;
      if (m.tur === 'teklif') {
        const kart = h('div', { sinif: 'gk-teklif' });
        if (!kartlar.has(m.teklifId)) kartlar.set(m.teklifId, []);
        kartlar.get(m.teklifId).push(kart);
        teklifCiz(kart, m.teklifId);
        akis.append(h('div', { sinif: `gk-s ${ben ? 'ben' : 'karsi'}` }, ben ? null : h('span', { sinif: 'gk-avatar kucuk', 'aria-hidden': 'true', metin: basHarf(karsiAd) }), kart));
      } else if (m.kimden === 'sistem') {
        akis.append(h('div', { sinif: 'gk-sistem' }, h('span', { metin: m.metin })));
      } else {
        akis.append(h('div', { sinif: `gk-s ${ben ? 'ben' : 'karsi'}` }, ben ? null : h('span', { sinif: 'gk-avatar kucuk', 'aria-hidden': 'true', metin: basHarf(karsiAd) }), h('div', { sinif: `gk-balon ${ben ? 'ben' : 'karsi'}` }, m.metin, h('time', { metin: saat(m.atMs) }))));
      }
    }
    const altta = () => akis.scrollHeight - akis.scrollTop - akis.clientHeight < 90;
    const asagi = () => { akis.scrollTop = akis.scrollHeight; };

    function isle(x, ilkMi) {
      const indir = ilkMi || altta();
      for (const [tid, t] of Object.entries(x.teklifler ?? {})) {
        teklifler[tid] = t;
        for (const kart of kartlar.get(tid) ?? []) teklifCiz(kart, tid);
      }
      const once = gorulen.size;
      x.mesajlar.forEach(ekle);
      sagGuncelle(x.sohbet);
      if (indir || gorulen.size !== once) asagi();
    }
    isle(ilk, true);
    let yeniliyor = false;
    async function yenile() {
      if (yeniliyor || acik !== d) return;
      yeniliyor = true;
      try {
        isle(await cagir('s.getir', { id, sonra: sonAt }), false);
      } catch { /* ağ kesintisi */ } finally {
        yeniliyor = false;
      }
    }
    zamanlayici = setInterval(() => { if (document.visibilityState === 'visible') yenile(); }, ARALIK);
    listeYenile();

    async function gonderF() {
      const metin = yazi.value.trim();
      if (!metin) return;
      hata.hidden = true;
      gonder.disabled = true;
      try {
        await cagir('s.gonder', { id, metin });
        yazi.value = '';
        boyutla();
        await yenile();
        asagi();
      } catch (e) {
        hata.textContent = e.message;
        hata.hidden = false;
      } finally {
        gonder.disabled = false;
        yazi.focus();
      }
    }
    function boyutla() {
      yazi.style.height = 'auto';
      yazi.style.height = `${Math.min(yazi.scrollHeight + 2, 160)}px`;
    }
    gonder.addEventListener('click', gonderF);
    yazi.addEventListener('input', boyutla);
    yazi.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) {
        e.preventDefault();
        gonderF();
      }
    });

    // ---------------------------------------------------------- tam görünüm paneller (pencere yok)
    function panelAc(baslik) {
      const ic = h('div', { sinif: 'gk-panel-ic' }, yukleniyor());
      bosalt(panel).append(h('div', { sinif: 'gk-panel-bas' }, h('button', { sinif: 'gk-panel-geri', type: 'button', onclick: panelKapat }, svg('geri'), 'Sohbete dön'), h('span', { metin: baslik })), ic);
      sohbetGorunum.hidden = true;
      panel.hidden = false;
      panel.scrollTop = 0;
      izgara.classList.remove('ayrinti');
      return ic;
    }
    function panelKapat() {
      panel.hidden = true;
      bosalt(panel);
      sohbetGorunum.hidden = false;
      asagi();
    }
    async function sozlesme(tid) {
      const ic = panelAc('Rezervasyon sözleşmesi');
      try {
        const t = await cagir('s.teklif', { sohbetId: id, teklifId: tid });
        bosalt(ic).append(teklifKartlari(t));
        if (t.durum === 'teklif') ic.append(onayKarti(t, k, (ad) => cagir('s.onayla', { sohbetId: id, teklifId: tid, kosullar: true, ad }), async () => { panelKapat(); await yenile(); }));
      } catch (e) {
        bosalt(ic).append(h('p', { sinif: 'bildirim hata', metin: e.message }));
      }
    }
    async function teklifHazirla() {
      const ic = panelAc('Teklif hazırla');
      try {
        benimCache ??= await cagir('o.benim');
        const v = benimCache;
        const hz = v.hizmetler.find((x) => x.id === s.hizmetId);
        bosalt(ic);
        if (!hz) return ic.append(h('p', { sinif: 'bildirim uyari', metin: 'Bu tekne ya da hizmet şu an pasif. ViraCheck ile iletişime geçin.' }));
        const form = teklifFormu(v.ortak, v.hizmetler, {
          sohbetId: id,
          hizmetId: hz.id,
          talep: s.talep,
          async olustu() {
            benimCache = null;
            panelKapat();
            await yenile();
            asagi();
          },
        });
        ic.append(
          h('section', { sinif: 'kart koyu' }, h('span', { sinif: 'etiket', metin: `${s.karsi} için` }), h('h2', { metin: 'Rezervasyon teklifi' }), h('p', { metin: 'Müşteriyle anlaştığınız bilgileri girin. Teklif sohbete kart olarak düşer; müşteri sözleşmeyi okuyup onaylayınca rezervasyon kesinleşir ve ViraCheck komisyonu bu rezervasyon için yazılır. Teklifi göndermeniz, sözleşmedeki bilgileri onayladığınız anlamına gelir.' })),
          h('section', { sinif: 'kart' }, form.el),
        );
      } catch (e) {
        bosalt(ic).append(h('p', { sinif: 'bildirim hata', metin: e.message }));
      }
    }
  }

  // ------------------------------------------------------------ yönlendirme
  async function rota() {
    const id = parametre('id');
    if (id) await sohbetAc(id);
    else bosOrta();
  }
  addEventListener('hashchange', rota);
  // Sohbet seçmek geçmişe eklenmez: Geri tuşu sohbetler arasında dolaşmaz, geldiğiniz sayfaya döner.
  listeEl.addEventListener('click', (e) => {
    const a = e.target.closest('a.gk-satir');
    if (!a || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    history.replaceState(null, '', a.getAttribute('href'));
    rota();
  });
  setInterval(() => { if (document.visibilityState === 'visible') listeYenile(); }, LISTE_ARALIK);
  await listeYenile();
  await rota();
}

ana().catch((e) => {
  const kap = document.getElementById('ana');
  kap.className = 'ic';
  bosalt(kap).append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
