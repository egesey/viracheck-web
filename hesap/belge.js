// Rezervasyon belgesi: yalnızca müşteri, hizmet veren ve yönetici açabilir. Yazdır = PDF.
import { adres, bosalt, cagir, durumRozeti, girisKarti, h, islemDugmesi, kullanici, parametre, tarih, ustSerit, yukleniyor } from './uyg.js';
import { iadeBilgisi, iadeDugmeleri } from './iade.js';
import { EN } from './ceviri.js';

async function ana() {
  const id = parametre('id');
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  if (!id) return kap.append(h('p', { sinif: 'bildirim hata', metin: 'Belge numarası eksik.' }));
  if (!k) return kap.append(girisKarti('Belgeyi görmek için giriş yapın.'));
  const yer = yukleniyor('Belge hazırlanıyor…');
  kap.append(yer);
  if (parametre('tur') === 'iade') return iadeBelgesi(kap, yer, id);
  const b = await cagir('belge', { id });
  yer.remove();

  // İşlemler (çıktıda görünmez)
  const islemler = h('div', { sinif: 'dugmeler yazdirma' });
  islemler.append(h('button', { sinif: 'dug', type: 'button', metin: 'PDF olarak kaydet / yazdır', onclick: () => window.print() }));
  const yenile = () => location.reload();
  if (b.rol === 'musteri' && b.durum === 'onaylandi' && !b.iade) {
    islemler.append(islemDugmesi('Ödemeyi yaptım', 'altin', async () => { await cagir('m.odemeBildir', { id }); yenile(); }, kap));
  }
  if (b.rol === 'ortak' && (b.durum === 'onaylandi' || b.durum === 'odeme_bildirildi') && !b.iade) {
    islemler.append(islemDugmesi('Ödeme hesabıma geçti', 'altin', async () => { await cagir('o.odemeAlindi', { id }); yenile(); }, kap));
  }
  // "Tamamlandı" ancak hizmet günü geldikten sonra işaretlenebilir (sunucu da aynı kuralı uygular).
  const hizmetGunu = b.icerik.hizmet.tarih;
  const bugunIst = new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
  if (b.rol === 'ortak' && b.durum === 'odeme_alindi' && hizmetGunu <= bugunIst) {
    islemler.append(islemDugmesi('Hizmet tamamlandı', 'cizgi', async () => { await cagir('o.tamamla', { id }); yenile(); }, kap));
  }
  const tamamNotu = b.rol === 'ortak' && b.durum === 'odeme_alindi' && hizmetGunu > bugunIst
    ? h('p', { sinif: 'bildirim yazdirma', metin: `Ödeme alındı, rezervasyon kesin. Hizmet ${tarih(hizmetGunu)} tarihinde gerçekleştikten sonra buradan “Hizmet tamamlandı” olarak işaretleyebilirsiniz.` })
    : null;
  // İptal ve iade: görünümler sayfanın içinde, işlemlerin altında açılır.
  const rez = { id, durum: b.durum, teklif: { baslik: b.icerik.hizmet.baslik, tarih: b.icerik.hizmet.tarih, saat: b.icerik.hizmet.saat }, ortakAd: b.icerik.hizmetVeren.ad, iade: b.iade };
  const iadeAlan = h('div', { sinif: 'yazdirma iade-alan' });
  const ac = (baslik) => {
    const ic = h('div', {}, yukleniyor());
    bosalt(iadeAlan).append(h('div', { sinif: 'iade-alan-bas' }, h('b', { metin: baslik }), h('button', { sinif: 'dug cizgi', type: 'button', metin: 'Kapat', onclick: () => bosalt(iadeAlan) })), ic);
    iadeAlan.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return ic;
  };
  if (b.rol !== 'yonetici') islemler.append(...iadeDugmeleri(rez, b.rol, { ac, yenile, hataKap: kap }));
  kap.append(h('div', { sinif: 'yazdirma' }, h('a', { href: adres('/'), metin: '← Rezervasyonlarım' })), islemler);
  if (tamamNotu) kap.append(tamamNotu);
  if (b.iade) kap.append(h('div', { sinif: 'yazdirma' }, iadeBilgisi(rez, b.rol)));
  kap.append(iadeAlan);

  if (b.rol === 'musteri' && b.durum === 'onaylandi') {
    kap.append(h('p', { sinif: 'bildirim uyari yazdirma', metin: 'Ödemeyi yalnızca aşağıda "Ödeme hesabı" maddesinde yazan IBAN’a yapın. Ödedikten sonra "Ödemeyi yaptım" düğmesine basın.' }));
  }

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
      h('p', { metin: 'ViraCheck, tarafları buluşturan aracı hizmet sağlayıcıdır; bu sözleşmenin tarafı değildir ve ödeme almaz.' }),
    ),
  );
  kap.append(belge);
}

/** İade belgesi (rezervasyon iptal edilip hizmet veren iadeyi onayladığında oluşur). */
async function iadeBelgesi(kap, yer, id) {
  const b = await cagir('iadeBelge', { id });
  yer.remove();
  const yenile = () => location.reload();
  const rez = { id, durum: 'iptal', teklif: { baslik: b.icerik.hizmet.baslik, tarih: b.icerik.hizmet.tarih, saat: b.icerik.hizmet.saat }, ortakAd: b.icerik.hizmetVeren.ad, iade: b.iade };
  const islemler = h('div', { sinif: 'dugmeler yazdirma' }, h('button', { sinif: 'dug', type: 'button', metin: 'PDF olarak kaydet / yazdır', onclick: () => window.print() }));
  const iadeAlan = h('div', { sinif: 'yazdirma iade-alan' });
  const ac = (baslik) => {
    const ic = h('div', {}, yukleniyor());
    bosalt(iadeAlan).append(h('div', { sinif: 'iade-alan-bas' }, h('b', { metin: baslik }), h('button', { sinif: 'dug cizgi', type: 'button', metin: 'Kapat', onclick: () => bosalt(iadeAlan) })), ic);
    return ic;
  };
  if (b.rol !== 'yonetici') islemler.append(...iadeDugmeleri(rez, b.rol, { ac, yenile, hataKap: kap }).filter((x) => !String(x.getAttribute?.('href') ?? '').includes('tur=iade')));
  kap.append(
    h('div', { sinif: 'yazdirma' }, h('a', { href: adres(`/belge#id=${encodeURIComponent(id)}`), metin: '← Rezervasyon sözleşmesi' })),
    islemler,
    h('div', { sinif: 'yazdirma' }, iadeBilgisi(rez, b.rol)),
    iadeAlan,
  );
  const belge = h('article', { sinif: 'belge' });
  belge.append(
    h(
      'header',
      { sinif: 'belge-bas' },
      h('div', {}, h('div', { sinif: 'marka' }, h('img', { src: adres('/ikon.png'), alt: '' }), 'ViraCheck'), h('h1', { metin: 'İade Belgesi' }), durumRozeti({ durum: 'iptal', iade: b.iade, durumYazi: b.iade.durumYazi })),
      h('div', { sinif: 'belge-no' }, 'Belge no', h('b', { metin: b.icerik.belgeNo }), 'Doğrulama kodu', h('b', { metin: b.kod })),
    ),
  );
  b.maddeler.forEach((m, i) => belge.append(h('section', { sinif: 'madde' }, h('b', { sinif: 'no', metin: String(i + 1) }), h('div', {}, h('h3', { metin: m.baslik }), h('p', { metin: m.metin })))));
  if (b.sablonDurumu === 'taslak') belge.append(h('p', { sinif: 'taslak', metin: 'Belge şablonu hukuki inceleme aşamasındadır (taslak sürüm).' }));
  belge.append(h('footer', { sinif: 'belge-alt' }, h('p', { metin: `Parmak izi (SHA-256): ${b.parmakIzi}` }), h('p', { metin: 'ViraCheck, tarafları buluşturan aracı hizmet sağlayıcıdır; ödeme almaz ve iadeye aracılık etmez.' })));
  kap.append(belge);
}

// Rezervasyon sözleşmesi ↔ iade belgesi aynı sayfada; adres değişince yeniden çizilir.
addEventListener('hashchange', () => location.reload());

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
