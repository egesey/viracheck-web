// Hizmet veren paneli: (eski kayıtlarda) onay bekleyen kiralamalar, kazançlar (iyzico'da bekleyen / aktarılan), mesajlar, rezervasyonlar.
// Müşteri ilandaki fiyatla doğrudan kiralar ve öder; ödeme alınınca rezervasyon kesinleşir (onay sorulmaz).
// Ödemeler iyzico'dan alınır; komisyon aktarımda otomatik düşülür, hizmet verenin ayrıca ödeyeceği bir şey yoktur.
import { adres, bosalt, cagir, durumRozeti, girisKarti, h, hizmetZamani, kullanici, tl, ustSerit, yukleniyor, zaman } from './uyg.js?v=9de552b0aa';
import { iadeBilgisi, iadeDugmeleri, kabulBekliyor, kabulBilgisi } from './iade.js?v=9de552b0aa';
import { ilanlarimKur } from './ortak-ilan.js?v=9de552b0aa';


const SEKMELER = [['genel', 'Genel bakış'], ['performans', 'Performans'], ['ilanlar', 'İlanlarım'], ['rezervasyonlar', 'Rezervasyonlar'], ['kazanclar', 'Kazançlar']];

async function ana() {
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  if (!k) return kap.append(girisKarti('İş ortağı paneline girmek için giriş yapın.'));
  const yer = yukleniyor();
  kap.append(yer);
  const ben = await cagir('ben');
  if (!ben.ortakId) {
    yer.remove();
    return kap.append(h('section', { sinif: 'kart' }, h('span', { sinif: 'etiket', metin: 'İş ortağı paneli' }), h('h2', { metin: 'Bu hesap bir iş ortağına bağlı değil' }), h('p', { metin: 'Yat sahibi ya da organizatör olarak ViraCheck’te ilan vermek için bize yazın. Ruhsat ve sözleşme bilgileriniz kontrol edildikten sonra hesabınız bağlanır; ilanlarınızı, kazançlarınızı ve ilan performansınızı buradan yönetirsiniz.' }), h('div', { sinif: 'dugmeler' }, h('a', { sinif: 'dug altin', href: 'mailto:seymen@viracheck.com.tr?subject=ViraCheck%20i%C5%9F%20ortakl%C4%B1%C4%9F%C4%B1', metin: 'Bize yazın' }))));
  }
  const v = await cagir('o.benim');
  yer.remove();
  const o = v.ortak;
  const oran = `%${(o.komisyonBp / 100).toLocaleString('tr-TR')}`;

  // ---------------------------------------------------------- başlık
  const durum = (tamam, evet, hayir) => h('span', { sinif: `op-durum${tamam ? ' tamam' : ''}`, metin: tamam ? evet : hayir });
  kap.append(
    h(
      'section',
      { sinif: 'kart koyu op-bas' },
      h('div', { sinif: 'op-bas-ust' },
        h('div', {}, h('span', { sinif: 'etiket', metin: 'İş ortağı paneli' }), h('h1', { metin: o.ad })),
        h('div', { sinif: 'op-durumlar' },
          durum(!!o.dogrulandi, 'Doğrulandı', 'Doğrulama bekliyor'),
          durum(o.odemeHesabi, `iyzico · ••••${o.ibanSon4 ?? ''}`, 'Ödeme hesabı yok'),
          durum(o.aktif, 'Aktif', 'Pasif'))),
      h(
        'div',
        { sinif: 'izgara-3 op-tutarlar' },
        h('div', {}, h('span', { sinif: 'etiket', metin: 'iyzico’da bekleyen' }), h('p', { sinif: 'tutar', id: 'kazanc-bekleyen', metin: tl(v.kazancToplam?.bekleyen ?? 0) }), h('small', { metin: 'Hizmetten 24 saat sonra aktarılır' })),
        h('div', {}, h('span', { sinif: 'etiket', metin: 'Hesabınıza aktarılan' }), h('p', { sinif: 'tutar', id: 'kazanc-aktarilan', metin: tl(v.kazancToplam?.aktarilan ?? 0) }), h('small', { metin: 'Bugüne kadar toplam' })),
        h('div', {}, h('span', { sinif: 'etiket', metin: 'ViraCheck komisyonu' }), h('p', { sinif: 'tutar', metin: oran }), h('small', { metin: 'Aktarımda otomatik düşülür' })),
      ),
    ),
  );
  if (!o.aktif) kap.append(h('p', { sinif: 'bildirim uyari', metin: 'Hesabınız şu an pasif: ilanlarınız mesaj ve kiralama kabul etmiyor. Sorunun ne olduğunu öğrenmek için ViraCheck’e yazın.' }));

  // ---------------------------------------------------------- sekmeler
  const bolmeler = {};
  const kurulan = new Set();
  const nav = h('nav', { sinif: 'op-sekmeler', role: 'tablist', 'aria-label': 'Panel bölümleri' });
  for (const [id, ad] of SEKMELER) {
    nav.append(h('button', { type: 'button', role: 'tab', id: `sekme-${id}`, 'aria-controls': `bolme-${id}`, 'data-sekme': id, metin: ad, onclick: () => sekmeAc(id, true) }));
    bolmeler[id] = h('div', { sinif: 'op-bolme', role: 'tabpanel', id: `bolme-${id}`, 'aria-labelledby': `sekme-${id}`, hidden: true });
  }
  nav.append(h('a', { sinif: 'op-sekme-bag', href: adres('/mesajlar'), metin: 'Mesajlar ↗' }));
  nav.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const sira = SEKMELER.map((x) => x[0]);
    const i = sira.indexOf(e.target.dataset?.sekme);
    if (i < 0) return;
    const yeni = sira[(i + (e.key === 'ArrowRight' ? 1 : sira.length - 1)) % sira.length];
    sekmeAc(yeni, true);
    nav.querySelector(`[data-sekme="${yeni}"]`).focus();
  });
  kap.append(nav, ...Object.values(bolmeler));

  const perfKap = h('section', { sinif: 'kart perf', id: 'performans' });
  const ilanKap = h('section', { sinif: 'kart', id: 'ilanlarim' });
  const onayKap = h('div');
  const listeKap = h('section', { sinif: 'kart' });
  const hareketKap = h('section', { sinif: 'kart' });
  const genelIc = h('div');
  bolmeler.genel.append(onayKap, genelIc);
  bolmeler.performans.append(perfKap);
  bolmeler.ilanlar.append(ilanKap);
  bolmeler.rezervasyonlar.append(listeKap);
  bolmeler.kazanclar.append(hareketKap);
  let ilanApi = null;

  function sekmeAc(id, kullanici) {
    if (!bolmeler[id]) id = 'genel';
    for (const [x] of SEKMELER) {
      bolmeler[x].hidden = x !== id;
      const d = nav.querySelector(`[data-sekme="${x}"]`);
      d.setAttribute('aria-selected', String(x === id));
      d.tabIndex = x === id ? 0 : -1;
    }
    if (!kurulan.has(id)) {
      kurulan.add(id);
      if (id === 'performans') performansKur(perfKap);
      if (id === 'ilanlar') ilanApi = ilanlarimKur(ilanKap);
    }
    if (kullanici) {
      history.replaceState(null, '', id === 'genel' ? location.pathname + location.search : `#${id}`);
      nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
  addEventListener('hashchange', () => sekmeAc(location.hash.slice(1)));

  // ---------------------------------------------------------- genel bakış
  genelKur(genelIc, o, v, { sekmeAc, yeniIlan: () => { sekmeAc('ilanlar', true); setTimeout(() => ilanApi?.yeniIlan(), 0); } });
  // İşlem görünümleri (red, iptal) ilgili kartın altında açılır.
  function acici(yer) {
    return (baslik) => {
      const ic = h('div', {}, yukleniyor());
      bosalt(yer).append(h('div', { sinif: 'iade-alan-bas' }, h('b', { metin: baslik }), h('button', { sinif: 'dug cizgi', type: 'button', metin: 'Kapat', onclick: () => bosalt(yer) })), ic);
      yer.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return ic;
    };
  }

  function onayCiz(veri) {
    bosalt(onayKap);
    const bekleyen = veri.rezervasyonlar.filter(kabulBekliyor);
    if (!bekleyen.length) return;
    const kart = h('section', { sinif: 'kart onay-kart' }, h('span', { sinif: 'etiket', metin: `Onayınızı bekleyen kiralamalar (${bekleyen.length})` }), h('p', { sinif: 'soluk', metin: 'Müşteri ödemeyi yaptı. Süre içinde onaylamazsanız ödemenin tamamı müşteriye otomatik iade edilir.' }));
    for (const r of bekleyen) {
      const alan = h('div', { sinif: 'iade-alan' });
      const t = r.teklif;
      kart.append(
        h(
          'div',
          { sinif: 'onay-bekleyen' },
          h('b', { metin: t.baslik }),
          h('p', { sinif: 'soluk kucuk', metin: `${hizmetZamani(t)}${t.kisi ? ` · ${t.kisi} kişi` : ''} · ${tl(t.fiyat)}` }),
          kabulBilgisi(r, 'ortak'),
          h('div', { sinif: 'dugmeler' }, ...iadeDugmeleri(r, 'ortak', { ac: acici(alan), yenile: listeYenile, hataKap: alan }), r.sohbetId ? h('a', { sinif: 'dug cizgi', href: adres(`/mesajlar#id=${encodeURIComponent(r.sohbetId)}`), metin: 'Müşteriye yaz' }) : null, h('a', { href: adres(`/belge#id=${encodeURIComponent(r.id)}`), metin: 'Rezervasyon özeti' })),
          alan,
        ),
      );
    }
    onayKap.append(kart);
  }

  function listeCiz(veri) {
    onayCiz(veri);
    bosalt(listeKap).append(h('span', { sinif: 'etiket', metin: 'Rezervasyonlar' }));
    if (!veri.rezervasyonlar.length) return listeKap.append(h('p', { sinif: 'soluk', metin: 'Henüz rezervasyon yok.' }));
    const alan = h('div', { sinif: 'iade-alan' });
    const govde = h('tbody');
    for (const r of veri.rezervasyonlar) {
      const islem = h('td', { sinif: 'sag' });
      if (r.durum === 'teklif') continue;
      if (r.belgeKodu || r.odeme?.odenen) islem.append(h('a', { href: adres(`/belge#id=${encodeURIComponent(r.id)}`), metin: 'Özet' }));
      if (!kabulBekliyor(r)) islem.append(' ', ...iadeDugmeleri(r, 'ortak', { ac: acici(alan), yenile: listeYenile, hataKap: alan }));
      govde.append(
        h(
          'tr',
          {},
          h('td', {}, h('b', { metin: r.teklif.baslik }), h('br'), h('span', { sinif: 'soluk kucuk', metin: hizmetZamani(r.teklif) })),
          h('td', {}, durumRozeti(r), r.iade ? iadeBilgisi(r, 'ortak') : ''),
          h('td', { sinif: 'sag', metin: tl(r.teklif.fiyat) }),
          h('td', { sinif: 'sag', metin: r.odeme?.odenen ? tl(r.odeme.odenen) : '—' }),
          islem,
        ),
      );
    }
    listeKap.append(h('div', { sinif: 'tablo-sar' }, h('table', { sinif: 'tablo' }, h('thead', {}, h('tr', {}, h('th', { metin: 'Hizmet' }), h('th', { metin: 'Durum' }), h('th', { sinif: 'sag', metin: 'Fiyat' }), h('th', { sinif: 'sag', metin: 'Ödenen' }), h('th'))), govde)), alan);
  }
  function hareketCiz(veri) {
    bosalt(hareketKap).append(h('span', { sinif: 'etiket', metin: 'Kazançlar' }));
    const liste = veri.kazanclar ?? [];
    if (!liste.length) return hareketKap.append(h('p', { sinif: 'soluk', metin: 'Henüz ödemesi alınmış rezervasyon yok.' }));
    const govde = h('tbody');
    for (const x of liste) {
      const durum = x.durum === 'iptal' && !x.pay ? 'İptal · tamamı müşteriye iade' : x.aktarildi ? (x.durum === 'iptal' ? 'İptal · kalan size aktarıldı' : 'Aktarıldı') : x.durum === 'iptal' ? 'İptal · iade' : x.aktarim ? `iyzico’da · ${zaman(x.aktarim)} aktarılır` : 'iyzico’da bekliyor';
      govde.append(h('tr', {}, h('td', { metin: x.baslik }), h('td', { metin: x.tarih ?? '' }), h('td', { sinif: 'sag', metin: tl(x.odenen) }), h('td', { sinif: 'sag', metin: tl(x.komisyon) }), h('td', { sinif: 'sag' }, h('b', { metin: tl(x.pay) })), h('td', { metin: durum })));
    }
    hareketKap.append(
      h('div', { sinif: 'tablo-sar' }, h('table', { sinif: 'tablo' }, h('thead', {}, h('tr', {}, h('th', { metin: 'Rezervasyon' }), h('th', { metin: 'Tarih' }), h('th', { sinif: 'sag', metin: 'Ödenen' }), h('th', { sinif: 'sag', metin: 'Komisyon' }), h('th', { sinif: 'sag', metin: 'Size' }), h('th', { metin: 'Durum' }))), govde)),
    );
  }
  async function listeYenile() {
    const y = await cagir('o.benim');
    document.getElementById('kazanc-bekleyen').textContent = tl(y.kazancToplam?.bekleyen ?? 0);
    document.getElementById('kazanc-aktarilan').textContent = tl(y.kazancToplam?.aktarilan ?? 0);
    listeCiz(y);
    hareketCiz(y);
  }
  listeCiz(v);
  hareketCiz(v);
  sekmeAc(location.hash.slice(1));
}

// ---------------------------------------------------------- genel bakış
// Hesabın eksikleri (kontrol listesi), son 30 günün özeti, mesajlar ve ödeme akışının kısa anlatımı.
function genelKur(kap, o, v, { sekmeAc, yeniIlan }) {
  const yer = yukleniyor();
  kap.append(yer);
  Promise.all([cagir('o.performans', { gun: 30 }).catch(() => null), cagir('o.ilanlarim').catch(() => null)]).then(([p, il]) => {
    yer.remove();
    const ilanlar = il?.ilanlar ?? [];
    const yayinda = ilanlar.some((i) => i.durum === 'yayinda');
    const inceleniyor = (il?.talepler ?? []).some((t) => t.durum === 'bekliyor');
    const kiralik = ilanlar.some((i) => i.durum === 'yayinda' && i.tur !== 'satis');
    const adimlar = [
      { tamam: true, ad: 'Hesabınız bağlandı', yazi: 'Google hesabınızla giriş yapıyorsunuz; şifre gerekmez.' },
      { tamam: !!o.dogrulandi, ad: 'Kimlik ve ruhsat doğrulaması', yazi: 'Kimlik, ticari ruhsat ve sigorta belgelerinizi e-postayla ViraCheck’e iletin. Belgeler sistemde saklanmaz; yalnızca kontrol edilir.', dug: ['Belgeleri gönder', 'mailto:seymen@viracheck.com.tr?subject=Do%C4%9Frulama%20belgeleri'] },
      { tamam: !!o.odemeHesabi, ad: 'Ödeme hesabı (iyzico)', yazi: 'Kazançlarınız iyzico üzerinden IBAN’ınıza aktarılır. Hesabınızın açılması için vergi ve IBAN bilgilerinizi ViraCheck’e iletin.', dug: ['Bilgileri ilet', 'mailto:seymen@viracheck.com.tr?subject=%C3%96deme%20hesab%C4%B1'] },
      { tamam: yayinda, bekliyor: !yayinda && inceleniyor, ad: 'İlk ilanınız yayında', yazi: inceleniyor && !yayinda ? 'İlanınız ViraCheck’te inceleniyor; diğer dillerdeki metinler hazırlanıp yayına alınacak.' : 'Yatınızı ya da organizasyonunuzu fotoğraflarıyla gönderin; ViraCheck inceleyip yayına alır.', fn: ['İlan gönder', yeniIlan] },
      ...(kiralik ? [{ tamam: ilanlar.some((i) => (i.kapali ?? []).length), istege: true, ad: 'Kapalı günlerinizi işaretleyin', yazi: 'Çalışmadığınız ya da başka yerden dolu olduğunuz günleri kapatın; müşteriler o günleri dolu görür.', fn: ['Takvimi aç', () => sekmeAc('ilanlar', true)] }] : []),
    ];
    const zorunlu = adimlar.filter((a) => !a.istege);
    const biten = zorunlu.filter((a) => a.tamam).length;
    if (biten < zorunlu.length) {
      kap.append(
        h(
          'section',
          { sinif: 'kart op-liste' },
          h('div', { sinif: 'perf-bas' }, h('span', { sinif: 'etiket', metin: 'Hesabınızı tamamlayın' }), h('span', { sinif: 'soluk kucuk', metin: `${biten}/${zorunlu.length} adım tamam` })),
          h('div', { sinif: 'op-ilerleme', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(zorunlu.length), 'aria-valuenow': String(biten), 'aria-label': 'Hesap kurulumu' }, h('span', { sinif: `op-ilerleme-dolu op-ilerleme-${Math.round((biten / zorunlu.length) * 4)}` })),
          h('ol', { sinif: 'op-adimlar' }, ...adimlar.map((a) => h(
            'li',
            { sinif: a.tamam ? 'tamam' : a.bekliyor ? 'bekliyor' : '' },
            h('span', { sinif: 'op-adim-im', 'aria-hidden': 'true', metin: a.tamam ? '✓' : '' }),
            h('div', {},
              h('b', { metin: a.ad }), a.istege ? h('span', { sinif: 'soluk kucuk', metin: ' · isteğe bağlı' }) : null,
              h('p', { sinif: 'soluk kucuk', metin: a.tamam ? 'Tamamlandı.' : a.yazi })),
            !a.tamam && !a.bekliyor && a.dug ? h('a', { sinif: 'dug cizgi kucuk-dug', href: a.dug[1], metin: a.dug[0] }) : null,
            !a.tamam && !a.bekliyor && a.fn ? h('button', { sinif: 'dug cizgi kucuk-dug', type: 'button', metin: a.fn[0], onclick: a.fn[1] }) : null,
          ))),
        ),
      );
    }

    // Son 30 gün (ilanı olmayan yeni ortakta boş sayılar gösterilmez)
    if (p && ilanlar.length) {
      const t = p.toplam;
      const kutu = (ad, deger, alt) => h('div', { sinif: 'perf-kutu' }, h('span', { sinif: 'perf-kutu-ad', metin: ad }), h('p', { sinif: 'perf-deger', metin: deger }), h('p', { sinif: 'soluk kucuk', metin: alt }));
      const say = (n) => Number(n ?? 0).toLocaleString('tr-TR');
      kap.append(
        h(
          'section',
          { sinif: 'kart' },
          h('div', { sinif: 'perf-bas' }, h('span', { sinif: 'etiket', metin: 'Son 30 gün' }), h('button', { sinif: 'bag-dug', type: 'button', metin: 'Ayrıntılı performans →', onclick: () => sekmeAc('performans', true) })),
          h('div', { sinif: 'perf-izgara op-ozet' },
            kutu('İlan görüntülenmesi', say(t.goruntulenme), '8 dildeki ilan sayfalarınız'),
            kutu('Mesaj', say(t.mesaj), t.yanitOrani == null ? 'Bu dönemde mesaj yok' : `%${t.yanitOrani} yanıtlandı`),
            kutu('Kiralama', say(t.kiralama.gelen), `${say(t.kiralama.onaylanan)} kesinleşti${t.kiralama.bekleyen ? ` · ${say(t.kiralama.bekleyen)} onay bekliyor` : ''}${t.kiralama.iptal ? ` · ${say(t.kiralama.iptal)} iptal` : ''}`),
            kutu('Size kalan', tl(t.net), `Komisyon düşülmüş`)),
        ),
      );
    }

    kap.append(
      h(
        'section',
        { sinif: 'kart' },
        h('span', { sinif: 'etiket', metin: 'Müşteri mesajları' }),
        h('p', { metin: 'Müşteriler ilanınızdaki soruları size site üzerinden yazar. Hızlı yanıt, kiralamaya dönüşmenin en güçlü etkenidir; ilk 1 saat içinde yanıt vermeye çalışın.' }),
        h('div', { sinif: 'dugmeler' }, h('a', { sinif: 'dug altin', href: adres('/mesajlar'), metin: 'Mesajlara git' })),
      ),
      h(
        'section',
        { sinif: 'kart op-nasil' },
        h('span', { sinif: 'etiket', metin: 'Kiralama ve ödeme nasıl işler' }),
        h('ol', {},
          h('li', {}, h('b', { metin: 'Müşteri öder' }), h('p', { metin: 'İlandaki fiyatla tarih seçip kartla öder. Ödeme iyzico güvencesinde bekler.' })),
          h('li', {}, h('b', { metin: 'Rezervasyon anında kesinleşir' }), h('p', { metin: 'Onay vermeniz gerekmez; yeni kiralama e-postayla bildirilir. Müsait olmadığınız günleri İlanlarım’dan kapatın, o günler kiralanamaz.' })),
          h('li', {}, h('b', { metin: 'Hizmeti verirsiniz' }), h('p', { metin: 'Buluşma bilgileri ve telefonunuz müşteriye ödemeyle birlikte gider. Sunamazsanız (hava, arıza) rezervasyonu iptal edersiniz; ödeme müşteriye iade edilir.' })),
          h('li', {}, h('b', { metin: 'Para hesabınıza geçer' }), h('p', { metin: `Hizmetten 24 saat sonra %${(o.komisyonBp / 100).toLocaleString('tr-TR')} komisyon düşülerek IBAN’ınıza aktarılır. Ayrıca bir ödeme yapmazsınız.` }))),
      ),
    );
  });
}

// ---------------------------------------------------------- performans
// İlanların son 7/30/90 gündeki görüntülenmesi (çerezsiz, kimliksiz günlük sayım), mesajlar, kiralamalar ve kazanç.
const sayi = (n) => Number(n ?? 0).toLocaleString('tr-TR');
const TUR_YAZI = { yat: 'Yat', organizasyon: 'Organizasyon', satis: 'Satılık' };
function sureYazi(dk) {
  if (dk == null) return '—';
  if (dk < 60) return `${dk} dk`;
  if (dk < 48 * 60) return `${Math.round(dk / 60)} sa`;
  return `${Math.round(dk / 1440)} gün`;
}
const gunAdi = (g, uzun) => new Date(`${g}T12:00:00Z`).toLocaleDateString('tr-TR', uzun ? { day: 'numeric', month: 'long', weekday: 'short' } : { day: 'numeric', month: 'short' });

function performansKur(kap) {
  let secili = 30;
  const icerik = h('div');
  const secim = h('div', { sinif: 'perf-secim', role: 'group', 'aria-label': 'Dönem' });
  const dugmeler = [7, 30, 90].map((g) => h('button', { type: 'button', 'aria-pressed': String(g === secili), metin: `${g} gün`, onclick: () => yukle(g) }));
  secim.append(...dugmeler);
  kap.append(h('div', { sinif: 'perf-bas' }, h('span', { sinif: 'etiket', metin: 'Performans' }), secim), icerik);

  async function yukle(g) {
    secili = g;
    dugmeler.forEach((d, i) => d.setAttribute('aria-pressed', String([7, 30, 90][i] === g)));
    bosalt(icerik).append(yukleniyor());
    try {
      ciz(await cagir('o.performans', { gun: g }));
    } catch (e) {
      bosalt(icerik).append(h('p', { sinif: 'bildirim hata', metin: e.message }));
    }
  }

  function kutu(etiket, deger, alt) {
    return h('div', { sinif: 'perf-kutu' }, h('span', { sinif: 'perf-kutu-ad', metin: etiket }), h('p', { sinif: 'perf-deger', metin: deger }), alt ? h('p', { sinif: 'soluk kucuk', metin: alt }) : null);
  }

  let son = null;
  let genislik = 0;
  window.addEventListener('resize', () => {
    if (!son || Math.abs(icerik.clientWidth - genislik) < 40) return;
    const eski = icerik.querySelector('.perf-grafik-kap');
    if (eski) eski.replaceWith(grafik(son));
  });

  function ciz(v) {
    son = v;
    genislik = icerik.clientWidth;
    const t = v.toplam;
    const k = t.kiralama;
    bosalt(icerik).append(
      h(
        'div',
        { sinif: 'perf-izgara' },
        kutu('İlan görüntülenmesi', sayi(t.goruntulenme), t.tekil ? `${sayi(t.tekil)} tekil kişi` : 'Tekil kişi sayımı yeni başladı'),
        kutu('Mesaj', sayi(t.mesaj), t.yanitOrani == null ? 'Bu dönemde mesaj yok' : `%${t.yanitOrani} yanıtlandı · ortanca ${sureYazi(t.yanitSureDk)}`),
        kutu('Kiralama', sayi(k.gelen), k.gelen ? `${sayi(k.onaylanan)} kesinleşti${k.bekleyen ? ` · ${sayi(k.bekleyen)} onay bekliyor` : ''} · ${sayi(k.iptal)} iptal` : 'Bu dönemde kiralama yok'),
        kutu('Dönüşüm', t.donusum == null ? '—' : `%${t.donusum.toLocaleString('tr-TR')}`, 'Görüntülenmeden kiralamaya'),
        kutu('Size kalan', tl(t.net), `Ödenen ${tl(t.brut)} · komisyon ${tl(t.komisyon)}`),
        ...(t.talep || v.ilanlar.some((i) => i.tur === 'satis') ? [kutu('Satış talebi', sayi(t.talep), 'Satılık ilanlarınıza gelen bilgi talebi')] : []),
      ),
      grafik(v),
      ilanTablosu(v),
      h('p', { sinif: 'soluk kucuk perf-not', metin: 'Görüntülenme, ilan sayfanızın 8 dildeki açılışlarının toplamıdır. Sayım çerezsiz ve kimliksizdir: ziyaretçi kimliği ya da IP adresi saklanmaz, yalnızca günlük toplamlar tutulur. Tekil kişi, aynı gün aynı sayfayı birden çok açan kişiyi bir kez sayar. Kazanç, dönem içinde gelen kiralamalardandır; iptal ve iadeler düşülmüştür.' }),
    );
  }

  function grafik(v) {
    const G = Math.max(300, Math.round(icerik.clientWidth) || 640), Y = G < 500 ? 150 : 180, ust = 14, alt = 26, sol = 34, sag = 18;
    const enCok = Math.max(...v.gunluk, 0);
    const tavan = enCok <= 4 ? 4 : Math.ceil(enCok / 4) * 4;
    const n = v.gunluk.length;
    const adim = (G - sol - sag) / n;
    const en = Math.max(2, Math.min(18, adim - 2));
    const yk = (x) => ust + (Y - ust - alt) * (1 - x / tavan);
    const NS = 'http://www.w3.org/2000/svg';
    const s = (ad, oz = {}, ...c) => { const el = document.createElementNS(NS, ad); for (const [a, b] of Object.entries(oz)) el.setAttribute(a, b); el.append(...c); return el; };
    const svg = s('svg', { viewBox: `0 0 ${G} ${Y}`, class: 'perf-grafik', role: 'img', 'aria-label': `Son ${v.gun} günde günlük ilan görüntülenmesi; en çok ${enCok}` });
    for (const x of [0, tavan / 2, tavan]) {
      svg.append(s('line', { x1: sol, x2: G - sag, y1: yk(x), y2: yk(x), class: x === 0 ? 'eksen' : 'izgara' }));
      svg.append(s('text', { x: sol - 8, y: yk(x) + 4, 'text-anchor': 'end', class: 'yazi' }, sayi(x)));
    }
    const ipucu = h('div', { sinif: 'perf-ipucu', hidden: true });
    const etiketAdim = n <= 7 ? (G < 500 ? 2 : 1) : n <= 30 ? 7 : G < 500 ? 30 : 15;
    v.gunluk.forEach((d, i) => {
      const x = sol + i * adim + (adim - en) / 2;
      const yy = yk(d);
      const yuk = Math.max(0, yk(0) - yy);
      const r = Math.min(4, en / 2, yuk);
      if (d > 0) svg.append(s('path', { class: 'cubuk', d: `M${x},${yk(0)} V${yy + r} Q${x},${yy} ${x + r},${yy} H${x + en - r} Q${x + en},${yy} ${x + en},${yy + r} V${yk(0)} Z` }));
      const alan = s('rect', { x: sol + i * adim, y: ust, width: adim, height: Y - ust - alt + 4, class: 'isabet', tabindex: '0', 'aria-label': `${gunAdi(v.gunler[i], true)}: ${d} görüntülenme` });
      const goster = () => {
        ipucu.hidden = false;
        ipucu.replaceChildren(h('b', { metin: sayi(d) }), ` görüntülenme · ${gunAdi(v.gunler[i], true)}`);
        ipucu.style.left = `${((x + en / 2) / G) * 100}%`;
      };
      alan.addEventListener('mouseenter', goster);
      alan.addEventListener('focus', goster);
      alan.addEventListener('mouseleave', () => { ipucu.hidden = true; });
      alan.addEventListener('blur', () => { ipucu.hidden = true; });
      svg.append(alan);
      if ((n - 1 - i) % etiketAdim === 0) svg.append(s('text', { x: x + en / 2, y: Y - 8, 'text-anchor': 'middle', class: 'yazi' }, gunAdi(v.gunler[i])));
    });
    return h('div', { sinif: 'perf-grafik-kap' }, h('p', { sinif: 'perf-grafik-ad', metin: 'Günlük görüntülenme' }), h('div', { sinif: 'perf-grafik-ic' }, svg, ipucu));
  }

  function ilanTablosu(v) {
    if (!v.ilanlar.length) return h('p', { sinif: 'soluk', metin: 'Henüz yayında ilanınız yok. İlanınız yayına alındığında görüntülenmesi burada görünür.' });
    const satisVar = v.ilanlar.some((i) => i.tur === 'satis');
    const govde = h('tbody');
    for (const i of v.ilanlar) {
      govde.append(
        h(
          'tr',
          {},
          h('td', {}, h('b', { metin: i.ad }), h('br'), h('span', { sinif: 'soluk kucuk', metin: `${TUR_YAZI[i.tur] ?? i.tur}${i.durum === 'kaldirildi' ? ' · yayından kaldırıldı' : ''}` })),
          h('td', { sinif: 'sag', metin: sayi(i.goruntulenme) }),
          h('td', { sinif: 'sag', metin: sayi(i.tekil) }),
          h('td', { sinif: 'sag', metin: i.tur === 'satis' ? '—' : sayi(i.mesaj) }),
          h('td', { sinif: 'sag', metin: i.tur === 'satis' ? '—' : sayi(i.kiralama) }),
          satisVar ? h('td', { sinif: 'sag', metin: i.tur === 'satis' ? sayi(i.talep) : '—' }) : null,
        ),
      );
    }
    return h(
      'div',
      { sinif: 'tablo-sar' },
      h('table', { sinif: 'tablo' }, h('thead', {}, h('tr', {}, h('th', { metin: 'İlan' }), h('th', { sinif: 'sag', metin: 'Görüntülenme' }), h('th', { sinif: 'sag', metin: 'Tekil kişi' }), h('th', { sinif: 'sag', metin: 'Mesaj' }), h('th', { sinif: 'sag', metin: 'Kiralama' }), satisVar ? h('th', { sinif: 'sag', metin: 'Talep' }) : null)), govde),
    );
  }

  yukle(secili);
}

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
