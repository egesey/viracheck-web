// Teklifin müşteriye görünümü ve ödeme: teklif bağlantısı sayfası, sohbet ekranı ve belge sayfası ortak kullanır.
// Ödeme ViraCheck'in iyzico ödeme sayfasında kartla yapılır; para hizmetten sonrasına kadar iyzico'da bekler.
import { DIL, EN } from './ceviri.js?v=9de552b0aa';
import { bosalt, durumRozeti, gun, h, hizmetZamani, tarih, tl, zaman } from './uyg.js?v=9de552b0aa';

const TELEFON_ANAHTARI = 'vc.odeme.tel';
const yerelOku = (k) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } };
const yerelYaz = (k, v) => { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch { /* özel pencere */ } };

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
          tk.kalan ? [h('dt', { metin: 'Kapora' }), h('dd', { metin: `${tl(tk.kapora)} · rezervasyonda` })] : [h('dt', { metin: 'Ödeme' }), h('dd', { metin: 'Tamamı rezervasyonda' })],
          tk.kalan ? [h('dt', { metin: 'Kalan' }), h('dd', { metin: `${tl(tk.kalan)} · en geç ${t.odeme?.kalanSonGun ? tarih(t.odeme.kalanSonGun) : `hizmetten ${tk.kalanGun} gün önce`}` })] : null,
          h('dt', { metin: 'Ödeme yolu' }),
          h('dd', { metin: 'Kartla, iyzico güvencesiyle' }),
        ),
        h('p', { sinif: 'soluk kucuk', metin: 'Ödemeniz hizmet tamamlanana kadar iyzico’da güvence altında bekler; iptalde iptal kuralına göre kartınıza iade edilir.' }),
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
 * Ödeme kartı. `ode({ ad, telefon })` sunucu çağrısını yapar ve iyzico ödeme sayfasının adresini ({url}) döndürür.
 *   ilk: true  → koşul onayı kutusu (teklif aşaması)
 */
export function odemeKarti({ k, baslik, tutar, aciklama, dugme: dugmeYazi, ilk = false, alt = null, ode }) {
  const islem = h('section', { sinif: 'kart odeme-karti' });
  const ad = h('input', { type: 'text', autocomplete: 'name', maxlength: 80, value: k?.displayName ?? '', required: true });
  const tel = h('input', { type: 'tel', autocomplete: 'tel', inputmode: 'tel', maxlength: 20, placeholder: '05xx xxx xx xx', value: yerelOku(TELEFON_ANAHTARI) });
  const onay = h('input', { type: 'checkbox' });
  const hataKap = h('div');
  const dugme = h('button', { sinif: 'dug altin tam', type: 'button', metin: dugmeYazi });
  dugme.addEventListener('click', async () => {
    bosalt(hataKap);
    if (ad.value.trim().split(/\s+/).length < 2) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Adınızı ve soyadınızı girin.' }));
    if (tel.value.replace(/\D/g, '').length < 10) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Cep telefonu numaranızı girin.' }));
    if (ilk && !onay.checked) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Devam etmek için koşulları onaylayın.' }));
    dugme.disabled = true;
    dugme.textContent = 'Ödeme sayfası açılıyor…';
    try {
      const s = await ode({ ad: ad.value, telefon: tel.value, kosullar: true, dil: DIL });
      yerelYaz(TELEFON_ANAHTARI, tel.value);
      location.href = s.url;
    } catch (e) {
      hataKap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
      dugme.disabled = false;
      dugme.textContent = dugmeYazi;
    }
  });
  islem.append(...[
    h('span', { sinif: 'etiket', metin: 'Ödeme' }),
    h('h2', { metin: baslik }),
    h('p', { sinif: 'tutar', metin: tl(tutar) }),
    aciklama ? h('p', { metin: aciklama }) : null,
    h(
      'ul',
      { sinif: 'odeme-guvence' },
      h('li', { metin: 'Kart bilgileriniz yalnızca iyzico’nun güvenli ödeme sayfasına girilir; ViraCheck ve hizmet veren görmez.' }),
      h('li', { metin: 'Para hizmet tamamlanana kadar iyzico’da bekler; hizmetten 24 saat sonra hizmet verene aktarılır. Bir sorun olursa bu sürede bildirin.' }),
      h('li', { metin: 'İptalde iade tutarı iptal kuralına göre otomatik hesaplanır ve kartınıza iade edilir.' }),
    ),
    h('p', { sinif: 'bildirim uyari', metin: 'Hizmet verene havale, elden ya da başka bir yolla ödeme yapmayın; ViraCheck dışındaki ödemeler güvence kapsamında değildir.' }),
    h('label', { sinif: 'alan' }, h('span', { metin: 'Belgeye yazılacak adınız ve soyadınız' }), ad),
    h('label', { sinif: 'alan' }, h('span', { metin: 'Cep telefonunuz' }), tel, h('small', { metin: 'Yalnızca ödeme kuruluşuna (iyzico) iletilir; hizmet verenle paylaşılmaz.' })),
    ilk ? h('label', { sinif: 'onay-kutu' }, onay, h('span', { metin: 'Belgedeki hizmet, bedel, ödeme, iptal ve hava koşulu maddelerini okudum; bu koşullarla rezervasyon yapıyorum.' })) : null,
    hataKap,
    dugme,
    alt ? h('p', { sinif: 'soluk kucuk', metin: alt }) : null,
  ].filter(Boolean));
  return islem;
}

/** Teklif aşamasındaki ödeme kartı (kapora ya da tamamı). `ode(veri)` → { url }. */
export function onayKarti(t, k, ode) {
  const tk = t.teklif;
  const s = t.odeme?.siradaki ?? { kisim: tk.kalan ? 'kapora' : 'tamami', tutar: tk.kalan ? tk.kapora : tk.fiyat };
  const kapora = s.kisim === 'kapora';
  return odemeKarti({
    k,
    ilk: true,
    tutar: s.tutar,
    baslik: kapora ? 'Kaporayı ödeyin, rezervasyonunuz kesinleşsin' : 'Ödemeyi yapın, rezervasyonunuz kesinleşsin',
    aciklama: kapora ? `Kalan ${tl(tk.kalan)} tutarı en geç ${t.odeme?.kalanSonGun ? tarih(t.odeme.kalanSonGun) : `hizmetten ${tk.kalanGun} gün önce`} yine buradan ödersiniz.` : tk.kalan ? 'Hizmete az kaldığı için toplam tutar tek seferde ödenir.' : null,
    dugme: kapora ? `Kaporayı öde · ${tl(s.tutar)}` : `Öde · ${tl(s.tutar)}`,
    alt: `Teklif ${zaman(t.gecerlilik)} tarihine kadar geçerli. Hizmet tarihi: ${tarih(tk.tarih)}.`,
    ode,
  });
}

/** Kesinleşmiş rezervasyonun kalan ödemesi. `ode(veri)` → { url }. */
export function kalanKarti(r, k, ode) {
  const s = r.odeme?.siradaki;
  if (!s || s.kisim !== 'kalan') return null;
  return odemeKarti({
    k,
    tutar: s.tutar,
    baslik: 'Kalan ödeme',
    aciklama: `Son gün ${tarih(r.odeme.kalanSonGun)}. Bu tarihten sonraki 24 saat içinde ödenmezse rezervasyon iptal edilir ve iptal kuralı uygulanır.`,
    dugme: `Kalanı öde · ${tl(s.tutar)}`,
    ode,
  });
}

/**
 * İlandan kiralamanın tutar kalemi adı (kiralama sayfası ve rezervasyon özeti). Türkçede ilandaki ad, diğer
 * dillerde ilanın İngilizce karşılığı (yoksa Türkçesi); çerçeve sözcükler (Yat kirası …) çeviri sözlüğünden.
 */
export function kalemAdi(k) {
  const ad = DIL !== 'tr' && k.etiketEn ? k.etiketEn : k.etiket ?? k.ad;
  if (k.tur === 'yat') return k.etiket ? [h('span', { metin: 'Yat kirası' }), ` · ${ad}`] : h('span', { metin: 'Yat kirası' });
  if (k.tur === 'konaklama') return h('span', { metin: 'Konaklamalı kiralama' });
  return ad;
}
