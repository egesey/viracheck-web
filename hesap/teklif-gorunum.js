// Teklifin müşteriye görünümü ve belge onayı: teklif bağlantısı sayfası ile sohbet ekranı ortak kullanır.
import { EN } from './ceviri.js';
import { adres, bosalt, durumRozeti, gun, h, hizmetZamani, tarih, tl, zaman } from './uyg.js';

const KALAN = { kalkis_oncesi: 'hizmet günü, kalkıştan önce', hizmet_sonrasi: 'hizmetten sonra, aynı gün', pesin: 'peşin' };

/** Başlık, hizmet/bedel ve belge önizlemesi kartları. */
export function teklifKartlari(t) {
  const kap = document.createDocumentFragment();
  const tk = t.teklif;
  // Başlık
  kap.append(
    h(
      'section',
      { sinif: 'kart koyu' },
      h('span', { sinif: 'etiket', metin: 'Rezervasyon teklifi' }),
      h('h1', { metin: tk.baslik }),
      h('p', {}, h('b', { metin: t.ortakAd }), t.ortakDogrulandi ? ` · Belgeleri ViraCheck tarafından görüldü (${gun(t.ortakDogrulandi)})` : ''),
      h('div', { sinif: 'dugmeler' }, durumRozeti(t.durum, t.durumYazi)),
    ),
  );

  // Hizmet ve bedel
  kap.append(
    h(
      'div',
      { sinif: 'izgara-2' },
      h(
        'section',
        { sinif: 'kart' },
        h('span', { sinif: 'etiket', metin: 'Hizmet' }),
        h(
          'dl',
          { sinif: 'bilgi' },
          h('dt', { metin: 'Tür' }),
          h('dd', { metin: tk.tur === 'yat' ? 'Kaptanlı yat kiralama' : 'Organizasyon' }),
          h('dt', { metin: 'Zaman' }),
          h('dd', { metin: hizmetZamani(tk) }),
          h('dt', { metin: 'Kişi' }),
          h('dd', { metin: `${tk.kisi}${tk.kapasite ? ` (ruhsatlı kapasite ${tk.kapasite})` : ''}` }),
          h('dt', { metin: 'Yer' }),
          h('dd', { metin: tk.iskele }),
          tk.not ? [h('dt', { metin: 'Not' }), h('dd', { metin: tk.not })] : null,
        ),
      ),
      h(
        'section',
        { sinif: 'kart' },
        h('span', { sinif: 'etiket', metin: 'Bedel' }),
        h('p', { sinif: 'tutar', metin: tl(tk.fiyat) }),
        h(
          'dl',
          { sinif: 'bilgi' },
          h('dt', { metin: 'Kapora' }),
          h('dd', { metin: tk.kapora ? tl(tk.kapora) : 'Yok' }),
          tk.kalan ? [h('dt', { metin: 'Kalan' }), h('dd', { metin: `${tl(tk.kalan)} · ${KALAN[tk.kalanZaman]}` })] : null,
          h('dt', { metin: 'Hesap' }),
          h('dd', { metin: `Doğrulanmış hesap ••••${t.ibanSon4}` }),
        ),
        h('p', { sinif: 'soluk kucuk', metin: 'Tam IBAN, belgeyi onayladığınızda belgede görünür. Ödemeyi yalnızca o hesaba yapın.' }),
      ),
    ),
  );

  // Belge önizlemesi
  const onizleme = h('section', { sinif: 'kart' }, h('span', { sinif: 'etiket', metin: 'Belge önizlemesi' }), EN ? h('p', { sinif: 'bildirim', metin: 'Belge koşulları Türkçe hukuki metindir; onaylamadan önce dikkatle okuyun.' }) : null);
  t.onizleme.forEach((m, i) => onizleme.append(h('div', { sinif: 'madde' }, h('b', { sinif: 'no', metin: String(i + 1) }), h('div', {}, h('h3', { metin: m.baslik }), h('p', { metin: m.metin })))));
  if (t.sablonDurumu === 'taslak') onizleme.append(h('p', { sinif: 'taslak', metin: 'Belge şablonu hukuki inceleme aşamasındadır (taslak sürüm).' }));
  kap.append(onizleme);

  return kap;
}

/**
 * Belge onay kartı. `onayla(ad)` sunucu çağrısını yapar ve sonucu ({id}) döndürür.
 * `sonra(sonuc)` verilmezse belge sayfasına gidilir.
 */
export function onayKarti(t, k, onayla, sonra) {
  const tk = t.teklif;
  const islem = h('section', { sinif: 'kart' });
  const ad = h('input', { type: 'text', autocomplete: 'name', maxlength: 80, value: k.displayName ?? '', required: true });
  const onay = h('input', { type: 'checkbox' });
  const hataKap = h('div');
  const dugme = h('button', { sinif: 'dug altin tam', type: 'button', metin: 'Belgeyi onayla' });
  dugme.addEventListener('click', async () => {
    bosalt(hataKap);
    if (ad.value.trim().length < 3) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Adınızı ve soyadınızı girin.' }));
    if (!onay.checked) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Devam etmek için koşulları onaylayın.' }));
    dugme.disabled = true;
    dugme.textContent = 'Onaylanıyor…';
    try {
      const s = await onayla(ad.value);
      if (sonra) await sonra(s);
      else location.href = adres(`/belge#id=${encodeURIComponent(s.id)}`);
    } catch (e) {
      hataKap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
      dugme.disabled = false;
      dugme.textContent = 'Belgeyi onayla';
    }
  });
  islem.append(
    h('span', { sinif: 'etiket', metin: 'Onay' }),
    h('h2', { metin: 'Belgeyi onaylayın' }),
    h('p', { sinif: 'bildirim uyari', metin: 'ViraCheck ödeme almaz. Ödemeyi yalnızca onaydan sonra belgede yazan hesaba yapın; başka bir hesap, bağlantı ya da kişi isteyen olursa ödeme yapmayın ve bize bildirin.' }),
    h('label', { sinif: 'alan' }, h('span', { metin: 'Belgeye yazılacak adınız ve soyadınız' }), ad),
    h('label', { sinif: 'onay-kutu' }, onay, h('span', { metin: 'Belgedeki hizmet, bedel, ödeme hesabı, iptal ve hava koşulu maddelerini okudum; bu koşullarla rezervasyonu onaylıyorum.' })),
    hataKap,
    dugme,
    h('p', { sinif: 'soluk kucuk', metin: `Teklif ${zaman(t.gecerlilik)} tarihine kadar geçerli. Hizmet tarihi: ${tarih(tk.tarih)}.` }),
  );
  return islem;
}
