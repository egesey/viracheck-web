// Rezervasyon belgesi: yalnızca müşteri, hizmet veren ve yönetici açabilir. Yazdır = PDF.
// İlandan kiralamada (b.ozet) sözleşme maddeleri yoktur: rezervasyon özeti (kalemler, iptal kuralı, onay) gösterilir.
import { adres, bosalt, cagir, durumRozeti, girisKarti, h, hizmetZamani, kullanici, parametre, siteSayfa, tarih, telefonKarti, tl, ustSerit, yukleniyor, zaman } from './uyg.js?v=9de552b0aa';
import { kalanKarti, kalemAdi } from './teklif-gorunum.js?v=9de552b0aa';
import { iadeBilgisi, iadeDugmeleri, kabulBilgisi } from './iade.js?v=9de552b0aa';
import { EN } from './ceviri.js?v=9de552b0aa';

async function ana() {
  const id = parametre('id');
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  if (!id) return kap.append(h('p', { sinif: 'bildirim hata', metin: 'Belge numarası eksik.' }));
  if (!k) return kap.append(girisKarti('Belgeyi görmek için giriş yapın.'));
  const yer = yukleniyor('Belge hazırlanıyor…');
  kap.append(yer);
  const b = await cagir('belge', { id });
  yer.remove();

  // İşlemler (çıktıda görünmez)
  const islemler = h('div', { sinif: 'dugmeler yazdirma' });
  islemler.append(h('button', { sinif: 'dug', type: 'button', metin: 'PDF olarak kaydet / yazdır', onclick: () => window.print() }));
  const yenile = () => location.reload();
  // İptal, iade ve sorun: görünümler sayfanın içinde, işlemlerin altında açılır.
  const rez = { id, durum: b.durum, teklif: { tur: b.icerik.hizmet.tur, baslik: b.icerik.hizmet.baslik, tarih: b.icerik.hizmet.tarih, saat: b.icerik.hizmet.saat, fiyat: b.icerik.bedel.fiyat }, ortakAd: b.icerik.hizmetVeren.ad, iade: b.iade, odeme: b.odeme };
  const iadeAlan = h('div', { sinif: 'yazdirma iade-alan' });
  const ac = (baslik) => {
    const ic = h('div', {}, yukleniyor());
    bosalt(iadeAlan).append(h('div', { sinif: 'iade-alan-bas' }, h('b', { metin: baslik }), h('button', { sinif: 'dug cizgi', type: 'button', metin: 'Kapat', onclick: () => bosalt(iadeAlan) })), ic);
    iadeAlan.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return ic;
  };
  if (b.rol !== 'yonetici') islemler.append(...iadeDugmeleri(rez, b.rol, { ac, yenile, hataKap: kap }));
  kap.append(h('div', { sinif: 'yazdirma' }, h('a', { href: adres('/'), metin: '← Rezervasyonlarım' })), islemler);
  // Ödeme durumu
  const o = b.odeme;
  if (o) {
    const satir = (a, v) => [h('dt', { metin: a }), h('dd', { metin: v })];
    kap.append(
      h(
        'section',
        { sinif: 'kart yazdirma odeme-durum' },
        h('span', { sinif: 'etiket', metin: 'Ödeme' }),
        h(
          'dl',
          { sinif: 'bilgi' },
          satir('Ödenen', `${tl(o.odenen)} / ${tl(b.icerik.bedel.fiyat)}`),
          o.iadeEdilen ? satir('İade edilen', tl(o.iadeEdilen)) : null,
          o.siradaki?.kisim === 'kalan' ? satir('Kalan', `${tl(o.siradaki.tutar)} · son gün ${tarih(o.kalanSonGun)}`) : null,
          satir('Durum', o.odenen && o.iadeEdilen >= o.odenen ? (b.rol === 'ortak' ? 'Tamamı müşteriye iade edildi' : 'Tamamı kartınıza iade edildi') : o.aktarildi ? (o.iadeEdilen ? 'İade sonrası kalan hizmet verene aktarıldı' : 'Hizmet verene aktarıldı') : o.odenen ? `iyzico güvencesinde${o.aktarim ? ` · aktarım ${zaman(o.aktarim)}` : ''}` : '—'),
        ),
      ),
    );
    if (b.rol === 'musteri' && o.siradaki?.kisim === 'kalan') kap.append(h('div', { sinif: 'yazdirma' }, kalanKarti({ odeme: o }, k, (v) => cagir('m.ode', { id, ...v }))));
  }
  if (b.iade || b.odeme?.inceleme) kap.append(h('div', { sinif: 'yazdirma' }, iadeBilgisi(rez, b.rol)));
  const kabul = kabulBilgisi(rez, b.rol);
  if (kabul) kap.append(h('div', { sinif: 'yazdirma' }, kabul));
  kap.append(iadeAlan);

  if (b.ozet) return kap.append(ozetBelgesi(b));
  if (EN) kap.append(h('p', { sinif: 'bildirim yazdirma', metin: 'Belge koşulları Türkçe hukuki metindir; onaylamadan önce dikkatle okuyun.' }));
  // Belge
  const belge = h('article', { sinif: 'belge' });
  belge.append(
    h(
      'header',
      { sinif: 'belge-bas' },
      h('div', {}, h('div', { sinif: 'marka' }, h('img', { src: adres('/ikon.png'), alt: '' }), 'ViraCheck'), h('h1', { metin: 'Rezervasyon Belgesi' }), durumRozeti({ durum: b.durum, iade: b.iade, durumYazi: b.durumYazi })),
      h('div', { sinif: 'belge-no' }, 'Belge no', h('b', { metin: b.icerik.belgeNo }), 'Doğrulama kodu', h('b', { metin: b.kod })),
    ),
  );
  b.maddeler.forEach((m, i) => belge.append(h('section', { sinif: 'madde' }, h('b', { sinif: 'no', metin: String(i + 1) }), h('div', {}, h('h3', { metin: m.baslik }), h('p', { metin: m.metin })))));
  if (b.sablonDurumu === 'taslak') belge.append(h('p', { sinif: 'taslak', metin: 'Belge şablonu hukuki inceleme aşamasındadır (taslak sürüm).' }));
  belge.append(
    h(
      'footer',
      { sinif: 'belge-alt' },
      h('p', { metin: `Bu belgenin değiştirilmediği, belge numarası ve doğrulama koduyla ${adres('/dogrula')} adresinden kontrol edilebilir.` }),
      h('p', { metin: `Parmak izi (SHA-256): ${b.parmakIzi}` }),
      h('p', { metin: 'ViraCheck, tarafları buluşturan aracı hizmet sağlayıcıdır; bu sözleşmenin tarafı değildir. Ödemeler iyzico aracılığıyla alınır ve hizmet tamamlanana kadar güvence altında tutulur.' }),
      h('p', {}, h('a', { href: siteSayfa('rezervasyon-kosullari.html'), metin: 'Rezervasyon Koşulları' })),
    ),
  );
  kap.append(belge);
}

/** İlandan kiralamanın rezervasyon özeti (yazdırılabilir). */
function ozetBelgesi(b) {
  const c = b.icerik;
  const hz = c.hizmet;
  const yat = hz.tur === 'yat';
  const bolum = (baslik, ...ic) => h('section', { sinif: 'ozet-bolum' }, h('h3', { metin: baslik }), ...ic);
  const satir = (a, v) => (v ? [h('dt', { metin: a }), h('dd', { metin: v })] : null);
  const belge = h(
    'article',
    { sinif: 'belge' },
    h(
      'header',
      { sinif: 'belge-bas' },
      h('div', {}, h('div', { sinif: 'marka' }, h('img', { src: adres('/ikon.png'), alt: '' }), 'ViraCheck'), h('h1', { metin: 'Rezervasyon Özeti' }), durumRozeti({ durum: b.durum, iade: b.iade, durumYazi: b.durumYazi })),
      h('div', { sinif: 'belge-no' }, 'Belge no', h('b', { metin: c.belgeNo }), 'Doğrulama kodu', h('b', { metin: b.kod })),
    ),
    bolum(
      yat ? 'Yat kiralama' : 'Organizasyon',
      h('dl', { sinif: 'bilgi' }, satir('Hizmet', hz.baslik), satir('Zaman', hizmetZamani(hz)), satir('Kişi', `${hz.kisi} kişi`), yat ? satir('Yer', hz.iskele) : null),
    ),
    bolum(
      'Taraflar',
      h('dl', { sinif: 'bilgi' }, satir('Hizmet veren', `${c.hizmetVeren.ad}${c.hizmetVeren.yasalAd && c.hizmetVeren.yasalAd !== c.hizmetVeren.ad ? ` (${c.hizmetVeren.yasalAd})` : ''}`), satir('Müşteri', c.musteri.ad)),
      c.hizmetVeren.telefon ? telefonKarti(c.hizmetVeren.telefon, { baslik: yat ? 'Yat sahibinin telefonu' : 'Organizatörün telefonu', not: 'Buluşma, rota ve hava durumu için arayabilirsiniz.' }) : null,
    ),
    bolum(
      'Tutar',
      h('dl', { sinif: 'bilgi kalemler' }, ...b.ozet.kalemler.flatMap((x) => [h('dt', {}, kalemAdi(x), h('small', { metin: x.aciklama })), h('dd', { metin: tl(x.tutar) })])),
      h('p', {}, h('b', {}, h('span', { metin: 'Toplam' }), ' ', h('span', { metin: tl(c.bedel.fiyat) }))),
      h('p', { sinif: 'soluk kucuk', metin: 'Tamamı kartla, iyzico üzerinden ödendi.' }),
    ),
    bolum('Kesinleşme', h('p', { metin: 'Rezervasyon ödeme alındığı anda kesinleşir. Hizmet veren hizmeti sunamazsa ödemenin tamamı kartınıza iade edilir.' })),
    bolum(`İptal kuralı · ${b.ozet.iptal.ad}`, h('p', { metin: b.ozet.iptal.metin }), h('p', { metin: 'Hizmet veren iptal ederse ödemenin tamamı kartınıza iade edilir.' })),
    bolum('Hava koşulları', h('p', { metin: 'Hava koşulları nedeniyle hizmet yapılamazsa yeni bir tarih belirlenir; anlaşılamazsa ödediğiniz tutarın tamamı kartınıza iade edilir.' })),
    bolum('Ödeme ve aktarım', h('p', { metin: 'Ödeme hizmet tamamlanana kadar iyzico’da bekler; hizmetten 24 saat sonra hizmet verene aktarılır. Bir sorun olursa bu sürede bildirin.' })),
    h(
      'footer',
      { sinif: 'belge-alt' },
      h('p', { metin: `Bu belgenin değiştirilmediği, belge numarası ve doğrulama koduyla ${adres('/dogrula')} adresinden kontrol edilebilir.` }),
      h('p', { metin: `Parmak izi (SHA-256): ${b.parmakIzi}` }),
      h('p', { metin: 'ViraCheck, tarafları buluşturan aracı hizmet sağlayıcıdır. Ödemeler iyzico aracılığıyla alınır ve hizmet tamamlanana kadar güvence altında tutulur.' }),
      h('p', {}, h('a', { href: siteSayfa('rezervasyon-kosullari.html'), metin: 'Rezervasyon Koşulları' })),
    ),
  );
  return belge;
}

// Adres (belge no) değişince yeniden çizilir.
addEventListener('hashchange', () => location.reload());

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
