// Hizmet veren paneli: onay bekleyen kiralamalar, kazançlar (iyzico'da bekleyen / aktarılan), mesajlar, rezervasyonlar.
// Müşteri ilandaki fiyatla doğrudan kiralar ve öder; hizmet veren 24 saat içinde onaylar ya da reddeder.
// Ödemeler iyzico'dan alınır; komisyon aktarımda otomatik düşülür, hizmet verenin ayrıca ödeyeceği bir şey yoktur.
import { adres, bosalt, cagir, durumRozeti, girisKarti, h, hizmetZamani, kullanici, tl, ustSerit, yukleniyor, zaman } from './uyg.js';
import { iadeBilgisi, iadeDugmeleri, kabulBekliyor, kabulBilgisi } from './iade.js';


async function ana() {
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  if (!k) return kap.append(girisKarti('Hizmet veren paneline girmek için giriş yapın.'));
  const yer = yukleniyor();
  kap.append(yer);
  const ben = await cagir('ben');
  if (!ben.ortakId) {
    yer.remove();
    return kap.append(h('section', { sinif: 'kart' }, h('h2', { metin: 'Bu hesap bir iş ortağına bağlı değil' }), h('p', { metin: 'İş ortağı olmak için bu hesabın e-posta adresini ViraCheck’e iletin; hesabınız panelden bağlanır ve ilanlarınız burada görünür.' })));
  }
  const v = await cagir('o.benim');
  yer.remove();
  const o = v.ortak;

  // Özet
  kap.append(
    h(
      'section',
      { sinif: 'kart koyu' },
      h('span', { sinif: 'etiket', metin: 'Hizmet veren' }),
      h('h1', { metin: o.ad }),
      h(
        'div',
        { sinif: 'izgara-3' },
        h('div', {}, h('span', { sinif: 'etiket', metin: 'iyzico’da bekleyen' }), h('p', { sinif: 'tutar', id: 'kazanc-bekleyen', metin: tl(v.kazancToplam?.bekleyen ?? 0) })),
        h('div', {}, h('span', { sinif: 'etiket', metin: 'Hesabınıza aktarılan' }), h('p', { sinif: 'tutar', id: 'kazanc-aktarilan', metin: tl(v.kazancToplam?.aktarilan ?? 0) })),
        h('div', {}, h('span', { sinif: 'etiket', metin: 'Ödeme hesabı' }), h('p', { sinif: 'tutar', metin: o.odemeHesabi ? `iyzico · ••••${o.ibanSon4 ?? ''}` : 'Tanımlı değil' })),
      ),
      h('p', { sinif: 'kucuk', metin: `Müşteri ilandaki fiyatı kiralarken kartla, iyzico üzerinden öder. Para hizmet tamamlanana kadar iyzico’da güvencede bekler; hizmetten 24 saat sonra %${(o.komisyonBp / 100).toLocaleString('tr-TR')} ViraCheck komisyonu düşülerek hesabınıza aktarılır. Ayrıca komisyon ödemezsiniz.` }),
    ),
  );
  if (!o.odemeHesabi) kap.append(h('p', { sinif: 'bildirim uyari', metin: 'Ödeme hesabınız (iyzico alt üye işyeri) henüz tanımlanmadı; tanımlanana kadar ilanlarınız kiralanamaz. Bilgilerinizi ViraCheck’e iletin; hesabınız panelden açılır.' }));
  if (!o.dogrulandi) kap.append(h('p', { sinif: 'bildirim uyari', metin: 'Hesabınız henüz doğrulanmadı. Doğrulama tamamlanınca ilanlarınız kiralanabilir.' }));
  if (!o.aktif) kap.append(h('p', { sinif: 'bildirim uyari', metin: 'İlanınız şu an pasif; kiralanamaz.' }));
  if (!v.hizmetler.length) kap.append(h('p', { sinif: 'bildirim uyari', metin: 'Henüz tanımlı bir tekneniz ya da hizmetiniz yok. ViraCheck ruhsat bilgilerini görüp ekleyince ilanınız yayına alınır.' }));

  // ---------------------------------------------------------- mesajlar
  kap.append(
    h(
      'section',
      { sinif: 'kart' },
      h('span', { sinif: 'etiket', metin: 'Müşteri mesajları' }),
      h('p', { metin: 'Müşteriler ilanınızdaki soruları size site üzerinden yazar. Kiralama ilandaki fiyatla yapılır; yeni bir kiralama geldiğinde 24 saat içinde onaylamanız gerekir.' }),
      h('div', { sinif: 'dugmeler' }, h('a', { sinif: 'dug altin', href: adres('/mesajlar'), metin: 'Mesajlara git' })),
    ),
  );

  // ---------------------------------------------------------- liste ve hareketler
  const onayKap = h('div');
  const listeKap = h('section', { sinif: 'kart' });
  const hareketKap = h('section', { sinif: 'kart' });
  kap.append(onayKap, listeKap, hareketKap);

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
}

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
