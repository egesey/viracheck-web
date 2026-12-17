// İlandan kiralama: ilan sayfasındaki "Kirala" buraya seçimle gelir (/hesap/kirala.html?h=<ortak:hizmet>&tarih=…).
// Teklif ve sözleşme yok: tutar ilandaki fiyattan SUNUCUDA hesaplanır (m.fiyat), müşteri giriş yapıp tamamını
// iyzico ile öder (m.kirala → iyzico ödeme sayfası). Ödeme alınınca rezervasyon kesinleşir; hizmet verene onay sorulmaz. Hizmet veren sunamazsa ödeme
// otomatik iade edilir.
import { DIL } from './ceviri.js?v=9de552b0aa';
import { bosalt, cagir, girisKarti, h, kullanici, siteSayfa, tarih, tl, ustSerit, yukleniyor } from './uyg.js?v=9de552b0aa';
import { kalemAdi } from './teklif-gorunum.js?v=9de552b0aa';

const TELEFON_ANAHTARI = 'vc.odeme.tel';
const yerelOku = (k) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } };
const yerelYaz = (k, v) => { try { if (v) localStorage.setItem(k, v); } catch { /* özel pencere */ } };

function secimOku() {
  const p = new URLSearchParams(location.search);
  const [ortakId, hizmetId] = String(p.get('h') ?? '').split(':');
  const secim = { mod: p.get('mod') === 'gece' ? 'gece' : 'saat', tarih: p.get('tarih') ?? '', kisi: Number(p.get('kisi')) || null, ekstralar: p.getAll('e').slice(0, 12) };
  if (secim.mod === 'gece') {
    secim.bitisTarih = p.get('bitis') ?? '';
    if (p.get('saat')) secim.saat = p.get('saat');
  } else {
    secim.saat = p.get('saat') ?? '';
    if (p.get('sure')) secim.sureSaat = Number(p.get('sure'));
  }
  const geri = /^[a-z0-9-]+\.html$/.test(p.get('geri') ?? '') ? p.get('geri') : '';
  const ref = /^[A-Z0-9]{2,20}$/.test(p.get('ref') ?? '') ? p.get('ref') : null;
  return { ortakId, hizmetId, secim, geri, ref };
}


function zamanYazisi(s, sureSaat) {
  if (s.mod === 'gece') return `${tarih(s.tarih)} – ${tarih(s.bitisTarih)} · ${Math.round((Date.parse(s.bitisTarih) - Date.parse(s.tarih)) / 864e5)} gece`;
  return `${tarih(s.tarih)} · ${s.saat}${sureSaat ? ` · ${sureSaat} saat` : ''}`;
}

async function ana() {
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  const { ortakId, hizmetId, secim, geri, ref } = secimOku();
  const ilanaDon = geri ? h('a', { sinif: 'dug cizgi', href: siteSayfa(geri), metin: 'İlana dön' }) : null;
  const yer = yukleniyor('Fiyat hesaplanıyor…');
  kap.append(yer);
  let f;
  try {
    f = await cagir('m.fiyat', { ortakId, hizmetId, secim });
  } catch (e) {
    yer.remove();
    return kap.append(h('section', { sinif: 'kart' }, h('span', { sinif: 'etiket', metin: 'Kiralama' }), h('h1', { metin: 'Bu seçimle kiralanamıyor' }), h('p', { sinif: 'bildirim hata', metin: e.message }), h('div', { sinif: 'dugmeler' }, ilanaDon)));
  }
  yer.remove();
  const yat = f.hizmet.tur === 'yat';
  const s = f.secim;
  const adi = DIL !== 'tr' && f.kalemler.find((x) => x.tur === 'paket')?.etiketEn ? f.kalemler.find((x) => x.tur === 'paket').etiketEn : f.hizmet.ad;

  kap.append(
    h(
      'section',
      { sinif: 'kart koyu' },
      h('span', { sinif: 'etiket', metin: yat ? 'Yat kiralama' : 'Organizasyon' }),
      h('h1', { metin: adi }),
      h('p', {}, h('b', { metin: f.ortakAd }), f.ortakDogrulandi ? [' · ', h('span', { metin: 'Belgeleri ViraCheck tarafından görüldü' })] : null),
    ),
    h(
      'div',
      { sinif: 'izgara-2' },
      h(
        'section',
        { sinif: 'kart' },
        h('span', { sinif: 'etiket', metin: 'Seçiminiz' }),
        h(
          'dl',
          { sinif: 'bilgi' },
          h('dt', { metin: 'Zaman' }),
          h('dd', { metin: zamanYazisi(s, yat ? s.sureSaat : null) }),
          h('dt', { metin: 'Kişi' }),
          h('dd', { metin: `${s.kisi} kişi` }),
          yat && f.hizmet.iskele ? [h('dt', { metin: 'Yer' }), h('dd', { metin: f.hizmet.iskele })] : null,
          !yat ? [h('dt', { metin: 'Yat' }), h('dd', { metin: 'Fiyata dahil değil; yatı ayrıca kiralarsınız.' })] : null,
        ),
        geri ? h('a', { sinif: 'kucuk', href: siteSayfa(geri), metin: 'Seçimi değiştir' }) : null,
      ),
      h(
        'section',
        { sinif: 'kart' },
        h('span', { sinif: 'etiket', metin: 'Tutar' }),
        h('dl', { sinif: 'bilgi kalemler' }, ...f.kalemler.flatMap((x) => [h('dt', {}, kalemAdi(x), h('small', { metin: x.aciklama })), h('dd', { metin: tl(x.tutar) })])),
        h('p', { sinif: 'tutar', metin: tl(f.toplam) }),
        h('p', { sinif: 'soluk kucuk', metin: 'Tutarın tamamı kiralarken ödenir.' }),
      ),
    ),
  );

  const kosullar = h(
    'section',
    { sinif: 'kart' },
    h('span', { sinif: 'etiket', metin: 'Koşullar' }),
    h(
      'ul',
      { sinif: 'odeme-guvence' },
      h('li', { metin: yat ? 'Rezervasyon ödeme alındığı anda kesinleşir; onay beklemezsiniz. Kalkış yeri ve yat sahibinin telefonu hemen e-postanıza gelir.' : 'Rezervasyon ödeme alındığı anda kesinleşir; onay beklemezsiniz. Organizatörün telefonu ve buluşma bilgileri hemen e-postanıza gelir.' }),
      h('li', { metin: 'Para hizmet tamamlanana kadar iyzico’da bekler; hizmetten 24 saat sonra hizmet verene aktarılır. Bir sorun olursa bu sürede bildirin.' }),
      h('li', {}, h('b', { metin: 'İptal kuralı' }), ' · ', h('b', { metin: f.iptal.ad }), h('br'), h('span', { metin: f.iptal.metin })),
      h('li', { metin: 'Hava koşulları nedeniyle hizmet yapılamazsa yeni bir tarih belirlenir; anlaşılamazsa ödediğiniz tutarın tamamı kartınıza iade edilir.' }),
    ),
  );
  kap.append(kosullar);

  if (!k) {
    kap.append(girisKarti('Kiralamak için giriş yapın. Seçiminiz korunur; ödemeye geçmeden önce tutarı yeniden görürsünüz.'));
    if (ilanaDon) kap.append(h('div', { sinif: 'dugmeler' }, ilanaDon));
    return;
  }

  const ad = h('input', { type: 'text', autocomplete: 'name', maxlength: 80, value: k.displayName ?? '', required: true });
  const tel = h('input', { type: 'tel', autocomplete: 'tel', inputmode: 'tel', maxlength: 20, placeholder: '05xx xxx xx xx', value: yerelOku(TELEFON_ANAHTARI) });
  const onay = h('input', { type: 'checkbox' });
  const hataKap = h('div');
  const dugmeYazi = `Öde ve kirala · ${tl(f.toplam)}`;
  const dugme = h('button', { sinif: 'dug altin tam', type: 'button', metin: dugmeYazi });
  dugme.addEventListener('click', async () => {
    bosalt(hataKap);
    if (ad.value.trim().split(/\s+/).length < 2) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Adınızı ve soyadınızı girin.' }));
    if (tel.value.replace(/\D/g, '').length < 10) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Cep telefonu numaranızı girin.' }));
    if (!onay.checked) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Devam etmek için koşulları onaylayın.' }));
    dugme.disabled = true;
    dugme.textContent = 'Ödeme sayfası açılıyor…';
    try {
      const r = await cagir('m.kirala', { ortakId, hizmetId, secim, beklenen: f.toplam, ad: ad.value, telefon: tel.value, kosullar: true, dil: DIL, ref });
      yerelYaz(TELEFON_ANAHTARI, tel.value);
      location.href = r.url;
    } catch (e) {
      hataKap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
      dugme.disabled = false;
      dugme.textContent = dugmeYazi;
    }
  });
  kap.append(
    h(
      'section',
      { sinif: 'kart odeme-karti' },
      h('span', { sinif: 'etiket', metin: 'Ödeme' }),
      h('h2', { metin: 'Kartla öde, rezervasyonun yapılsın' }),
      h('p', { sinif: 'tutar', metin: tl(f.toplam) }),
      h('ul', { sinif: 'odeme-guvence' }, h('li', { metin: 'Kart bilgileriniz yalnızca iyzico’nun güvenli ödeme sayfasına girilir; ViraCheck ve hizmet veren görmez.' })),
      h('p', { sinif: 'bildirim uyari', metin: 'Hizmet verene havale, elden ya da başka bir yolla ödeme yapmayın; ViraCheck dışındaki ödemeler güvence kapsamında değildir.' }),
      h('label', { sinif: 'alan' }, h('span', { metin: 'Adınız ve soyadınız' }), ad),
      h('label', { sinif: 'alan' }, h('span', { metin: 'Cep telefonunuz' }), tel, h('small', { metin: 'Yalnızca ödeme kuruluşuna (iyzico) iletilir; hizmet verenle paylaşılmaz.' })),
      h(
        'label',
        { sinif: 'onay-kutu' },
        onay,
        h('span', {}, 'Seçimimi, tutarı ve iptal kuralını okudum. Ön bilgilendirme formunu ve mesafeli hizmet sözleşmesini içeren ', h('a', { href: siteSayfa('rezervasyon-kosullari.html'), target: '_blank', rel: 'noopener', metin: 'Rezervasyon Koşulları' }), ' metnini kabul ediyorum.'),
      ),
      hataKap,
      dugme,
    ),
  );
  if (ilanaDon) kap.append(h('div', { sinif: 'dugmeler' }, ilanaDon));
}

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
