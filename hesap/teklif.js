// Teklif: müşteri teklifi ve belgenin önizlemesini görür; giriş yapıp belgeyi onaylar.
import { adres, bosalt, cagir, girisKarti, h, kullanici, parametre, ustSerit, yukleniyor, zaman } from './uyg.js';
import { onayKarti, teklifKartlari } from './teklif-gorunum.js';

async function ana() {
  const kod = parametre('k');
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  if (!kod) return kap.append(h('p', { sinif: 'bildirim hata', metin: 'Bağlantı eksik. Hizmet verenden teklif bağlantısını yeniden isteyin.' }));
  const yer = yukleniyor('Teklif yükleniyor…');
  kap.append(yer);
  const t = await cagir('m.teklifGoster', { kod });
  yer.remove();

  kap.append(teklifKartlari(t));

  // İşlem
  const islem = h('section', { sinif: 'kart' });
  kap.append(islem);
  if (t.durum !== 'teklif') {
    islem.append(h('p', { sinif: 'bildirim', metin: `Bu teklif artık onaylanamaz: ${t.durumYazi}.` }));
    if (t.benimRezervasyonum) islem.append(h('a', { sinif: 'dug', href: adres(`/belge#id=${encodeURIComponent(t.id)}`), metin: 'Belgemi aç' }));
    return;
  }
  if (t.benimTeklifim) {
    islem.append(
      h('span', { sinif: 'etiket', metin: 'Sizin teklifiniz' }),
      h('p', { metin: 'Bu teklifi siz oluşturdunuz. Bağlantıyı müşterinize iletin; müşteri onaylayınca belge oluşur ve ViraCheck komisyonu bu rezervasyon için yazılır.' }),
      h('p', { sinif: 'soluk kucuk', metin: `Geçerlilik: ${zaman(t.gecerlilik)}` }),
    );
    return;
  }
  if (!k) {
    kap.append(girisKarti('Belgeyi onaylamak için giriş yapın. Belgeye adınız ve e-postanız yazılır.'));
    islem.remove();
    return;
  }

  islem.replaceWith(onayKarti(t, k, (ad) => cagir('m.onayla', { kod, kosullar: true, ad })));
}

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
