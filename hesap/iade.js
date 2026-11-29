// İptal ve iade: müşteri talebi, hizmet verenin kararı, "İadeyi yaptım" / "İade geldi" adımları.
// Para ViraCheck'ten geçmez; iade doğrudan hizmet verenden müşteriye yapılır. Bütün görünümler sayfanın
// içinde açılır (açılır pencere yok); onaylar onayIste ile düğmenin yerinde sorulur.
import { adres, cagir, h, onayIste, tl } from './uyg.js';
import { kurus } from './teklif-formu.js';

const IADE_TALEP_EDILIR = new Set(['onaylandi', 'odeme_bildirildi', 'odeme_alindi']);
const ROZET = { talep: 'sari', onaylandi: 'sari', yapildi: 'sari', tamamlandi: 'yesil', iadesiz: 'gri', uyusmazlik: 'kirmizi', kapandi: 'gri' };
const tarihSaat = (ms) => (ms ? new Date(ms).toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '—');
const alan = (etiket, girdi, not) => h('label', { sinif: 'alan' }, h('span', { metin: etiket }), girdi, not ? h('small', { metin: not }) : null);

/** Müşteri bu rezervasyon için iptal / iade talebi açabilir mi? */
export const iptalEdilebilir = (r) => !r.iade && IADE_TALEP_EDILIR.has(r.durum) && `${r.teklif.tarih}T${r.teklif.saat || '00:00'}` > new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 16);

/** Teklif / rezervasyon kartının içinde iade durumunu anlatan kısa blok. */
export function iadeBilgisi(r, rol) {
  const i = r.iade;
  if (!i) return null;
  const satirlar = [];
  if (i.tutar) satirlar.push(['İade tutarı', tl(i.tutar)]);
  else if (i.durum === 'iadesiz') satirlar.push(['İade', 'yok']);
  if (i.durum === 'talep' && i.yanitSon) satirlar.push([rol === 'ortak' ? 'Yanıt süreniz' : 'Hizmet veren yanıtı', `en geç ${tarihSaat(i.yanitSon)}`]);
  if (i.durum === 'onaylandi' && i.sonTarih) satirlar.push(['İade süresi', `en geç ${tarihSaat(i.sonTarih)}`]);
  if (i.durum === 'tamamlandi' && rol === 'ortak' && i.komisyonIade) satirlar.push(['Komisyondan düşülen', tl(i.komisyonIade)]);
  const not = i.durum === 'uyusmazlik' ? i.uyusmazlik : i.durum === 'iadesiz' ? i.gerekce : i.sebep ? `Müşterinin notu: ${i.sebep}` : '';
  return h(
    'div',
    { sinif: `iade-bilgi ${ROZET[i.durum] ?? ''}` },
    h('div', { sinif: 'iade-bilgi-bas' }, h('span', { sinif: 'etiket', metin: 'İptal ve iade' }), h('span', { sinif: `rozet ${ROZET[i.durum] ?? 'gri'}`, metin: i.durumYazi })),
    satirlar.length ? h('dl', {}, ...satirlar.flatMap(([a, b]) => [h('dt', { metin: a }), h('dd', { metin: b })])) : null,
    not ? h('p', { metin: not }) : null,
  );
}

/**
 * Role ve iade durumuna göre düğmeler.
 * @param ac(baslik) sayfanın içinde bir görünüm açar ve içerik kabını döndürür (mesajlarda yan panel, belgede alan).
 * @param yenile işlemden sonra çağrılır.
 */
export function iadeDugmeleri(r, rol, { ac, yenile, hataKap }) {
  const d = [];
  const i = r.iade;
  if (rol === 'musteri' && iptalEdilebilir(r)) {
    d.push(h('button', { sinif: 'dug cizgi', type: 'button', onclick: () => talepGorunumu(r, ac('İptal ve iade talebi'), yenile) }, 'İptal / iade talebi'));
  }
  if (!i) return d;
  if (rol === 'ortak' && i.durum === 'talep') {
    d.push(h('button', { sinif: 'dug altin', type: 'button', onclick: () => kararGorunumu(r, ac('İade talebi'), yenile) }, 'Talebi yanıtla'));
  }
  if (rol === 'ortak' && i.durum === 'onaylandi') {
    d.push(adim('İadeyi yaptım', 'o.iadeYapildi', r.id, { soru: 'İadeyi gönderdiniz mi?', aciklama: `${tl(i.tutar)} tutarı iade belgesinde yazan hesaba gönderdiyseniz onaylayın. Müşteri parayı alınca kapanır.`, evet: 'Evet, gönderdim' }, 'altin', yenile, hataKap));
  }
  if (rol === 'musteri' && (i.durum === 'onaylandi' || i.durum === 'yapildi')) {
    d.push(adim('İade geldi', 'm.iadeGeldi', r.id, { soru: 'İade hesabınıza geçti mi?', aciklama: `${tl(i.tutar)} hesabınıza geldiyse onaylayın; iptal tamamlanır.`, evet: 'Evet, geldi' }, 'altin', yenile, hataKap));
    d.push(h('button', { sinif: 'dug cizgi', type: 'button', onclick: () => sorunGorunumu(r, ac('İadeyle ilgili sorun'), yenile) }, 'Sorun bildir'));
  }
  if (i.belgeKodu) d.push(h('a', { sinif: 'dug cizgi', href: adres(`/belge#id=${encodeURIComponent(r.id)}&tur=iade`) }, 'İade belgesi'));
  return d;
}

function adim(etiket, islem, id, onay, sinif, yenile, hataKap) {
  const b = h('button', { sinif: `dug ${sinif}`, type: 'button', metin: etiket });
  b.addEventListener('click', async () => {
    if (!(await onayIste(b, onay))) return;
    b.disabled = true;
    try {
      await cagir(islem, { id });
      await yenile();
    } catch (e) {
      hataYaz(hataKap ?? b.parentElement, e.message);
      b.disabled = false;
    }
  });
  return b;
}
function hataYaz(kap, mesaj) {
  kap?.querySelector?.(':scope > .bildirim.hata')?.remove();
  kap?.prepend?.(h('p', { sinif: 'bildirim hata', role: 'alert', metin: mesaj }));
}

// ------------------------------------------------------------------ müşteri: talep
async function talepGorunumu(r, ic, yenile) {
  let on;
  try {
    on = await cagir('m.iadeOn', { id: r.id });
  } catch (e) {
    ic.replaceChildren(h('p', { sinif: 'bildirim hata', metin: e.message }));
    return;
  }
  const t = r.teklif;
  const iadeVar = on.tutar > 0;
  const sebep = h('textarea', { maxlength: 300, rows: 3, placeholder: 'Örn. tarihimiz değişti, hastalandık' });
  const iban = h('input', { type: 'text', autocomplete: 'off', spellcheck: 'false', inputmode: 'text', placeholder: 'TR00 0000 0000 0000 0000 0000 00' });
  const sahip = h('input', { type: 'text', maxlength: 80, autocomplete: 'name', placeholder: 'Hesabın kayıtlı olduğu ad soyad' });
  const hataKap = h('div');
  const gonder = h('button', { sinif: `dug ${iadeVar ? 'altin' : 'tehlike-dolu'} tam`, type: 'button', metin: iadeVar ? 'İade talebini gönder' : 'Rezervasyonu iptal et' });

  gonder.addEventListener('click', async () => {
    hataKap.replaceChildren();
    const onay = iadeVar
      ? { soru: `${tl(on.tutar)} iade talebi gönderilsin mi?`, aciklama: `Hizmet veren ${on.yanitGun} gün içinde yanıtlar. Onaylarsa rezervasyon iptal olur ve iade belgesi oluşur.`, evet: 'Evet, gönder' }
      : { soru: 'Rezervasyon iptal edilsin mi?', aciklama: 'Bu kurala göre iade hakkınız yok. İptal geri alınamaz.', evet: 'Evet, iptal et', tehlike: true };
    if (!(await onayIste(gonder, onay))) return;
    gonder.disabled = true;
    try {
      await cagir('m.iadeTalep', { id: r.id, sebep: sebep.value, ...(iadeVar ? { iban: iban.value, hesapSahibi: sahip.value } : {}) });
      await yenile(true);
    } catch (e) {
      hataYaz(hataKap, e.message);
      gonder.disabled = false;
    }
  });

  ic.replaceChildren(
    h(
      'section',
      { sinif: 'kart iade-kart' },
      h('span', { sinif: 'etiket', metin: 'İptal ve iade' }),
      h('h2', { metin: t.baslik }),
      h('p', { sinif: 'soluk', metin: `${t.tarih.split('-').reverse().join('.')} · ${t.saat} · ${r.ortakAd}` }),
      h(
        'div',
        { sinif: `iade-ozet ${iadeVar ? 'var' : 'yok'}` },
        h('div', {}, h('small', { metin: 'Ödediğiniz' }), h('b', { metin: tl(on.odenen) })),
        h('div', {}, h('small', { metin: 'İade hakkınız' }), h('b', { metin: tl(on.tutar) })),
        h('div', {}, h('small', { metin: 'Hizmete kalan' }), h('b', { metin: on.kalanSaat >= 48 ? `${Math.floor(on.kalanSaat / 24)} gün` : `${Math.max(on.kalanSaat, 0)} saat` })),
      ),
      h('p', { sinif: 'iade-gerekce', metin: on.gerekce }),
      h('details', { sinif: 'iade-kural' }, h('summary', { metin: `Sözleşmedeki iptal kuralı · ${on.kural.ad}` }), h('p', { metin: on.kural.metin })),
      alan('İptal sebebi (isteğe bağlı)', sebep, 'Hizmet veren görür.'),
      iadeVar ? alan('İade alacağınız IBAN', iban, 'Sohbette IBAN paylaşılamaz; buraya yazdığınız hesap şifreli saklanır ve yalnızca iade belgesinde hizmet verene gösterilir.') : null,
      iadeVar ? alan('Hesap sahibi', sahip) : null,
      h(
        'ol',
        { sinif: 'iade-adimlar' },
        ...(iadeVar
          ? [
              ['Talep', `Hizmet veren ${on.yanitGun} gün içinde yanıtlar.`],
              ['İade belgesi', 'Onaylanınca rezervasyon iptal olur, numaralı iade belgesi oluşur.'],
              ['İade', `Hizmet veren ${on.odemeGun} gün içinde hesabınıza gönderir.`],
              ['Onay', 'Para gelince “İade geldi” dersiniz. Sorun olursa ViraCheck inceler.'],
            ]
          : [['İptal', 'Rezervasyon hemen iptal edilir; iki taraf da kaydı görür.']]
        ).map(([a, b], n) => h('li', {}, h('span', { metin: String(n + 1).padStart(2, '0') }), h('b', { metin: a }), h('small', { metin: b }))),
      ),
      hataKap,
      gonder,
      h('p', { sinif: 'soluk kucuk', metin: 'ViraCheck ödeme almaz ve iadeye aracılık etmez; iade doğrudan hizmet verenden yapılır. Talebiniz, sözleşme ve yazışmalarla birlikte kayıtlıdır.' }),
    ),
  );
}

// ------------------------------------------------------------------ hizmet veren: karar
function kararGorunumu(r, ic, yenile) {
  const i = r.iade;
  const tutar = h('input', { type: 'text', inputmode: 'decimal', value: String(i.hesapTutar / 100).replace('.', ','), autocomplete: 'off' });
  const not = h('textarea', { maxlength: 300, rows: 3, placeholder: 'Örn. iade 2 iş günü içinde yapılacak' });
  const hataKap = h('div');
  const onayla = h('button', { sinif: 'dug altin', type: 'button', metin: 'Onayla, iade belgesini oluştur' });
  const reddet = h('button', { sinif: 'dug cizgi', type: 'button', metin: 'Reddet' });
  const gonder = async (b, veri, soru) => {
    hataKap.replaceChildren();
    if (!(await onayIste(b, soru))) return;
    b.disabled = true;
    try {
      await cagir('o.iadeKarar', { id: r.id, ...veri, not: not.value });
      await yenile(true);
    } catch (e) {
      hataYaz(hataKap, e.message);
      b.disabled = false;
    }
  };
  onayla.addEventListener('click', () => {
    const k = kurus(tutar.value);
    gonder(onayla, { onay: true, tutar: tutar.value }, {
      soru: `${k != null ? tl(k) : 'Bu tutar'} iade edilsin mi?`,
      aciklama: 'Rezervasyon iptal olur, numaralı iade belgesi oluşur ve iadeyi 7 gün içinde müşterinin hesabına göndermeniz gerekir.',
      evet: 'Evet, onayla',
    });
  });
  reddet.addEventListener('click', () => gonder(reddet, { onay: false }, { soru: 'Talep reddedilsin mi?', aciklama: 'Sebebiniz müşteriye gösterilir ve talep ViraCheck tarafından incelenir.', evet: 'Evet, reddet', tehlike: true }));

  ic.replaceChildren(
    h(
      'section',
      { sinif: 'kart iade-kart' },
      h('span', { sinif: 'etiket', metin: 'Müşterinin iade talebi' }),
      h('h2', { metin: r.teklif.baslik }),
      h('p', { sinif: 'soluk', metin: `${r.teklif.tarih.split('-').reverse().join('.')} · ${r.teklif.saat}` }),
      h(
        'div',
        { sinif: 'iade-ozet var' },
        h('div', {}, h('small', { metin: 'Müşterinin ödediği' }), h('b', { metin: tl(i.odenen) })),
        h('div', {}, h('small', { metin: 'Sözleşmeye göre iade' }), h('b', { metin: tl(i.hesapTutar) })),
        h('div', {}, h('small', { metin: 'Yanıt süreniz' }), h('b', { metin: tarihSaat(i.yanitSon) })),
      ),
      h('p', { sinif: 'iade-gerekce', metin: i.gerekce }),
      i.sebep ? h('p', { sinif: 'iade-not' }, h('b', { metin: 'Müşterinin notu: ' }), i.sebep) : null,
      alan('İade edeceğiniz tutar (₺)', tutar, 'Sözleşmedeki tutardan az iade edecekseniz notta sebebini yazın. Müşteri itiraz edebilir.'),
      alan('Not (müşteri görür)', not, 'Reddederseniz sebebini burada yazın; zorunlu.'),
      hataKap,
      h('div', { sinif: 'dugmeler' }, onayla, reddet),
      h('p', { sinif: 'soluk kucuk', metin: 'Onaylarsanız müşterinin iade hesabı iade belgesinde görünür. İade tamamlanınca bu rezervasyonun komisyonu iade oranında azalır.' }),
    ),
  );
}

// ------------------------------------------------------------------ müşteri: sorun
function sorunGorunumu(r, ic, yenile) {
  const sebep = h('textarea', { maxlength: 300, rows: 4, placeholder: 'Örn. süre doldu, iade gelmedi / eksik geldi' });
  const hataKap = h('div');
  const b = h('button', { sinif: 'dug tehlike-dolu', type: 'button', metin: 'ViraCheck’e bildir' });
  b.addEventListener('click', async () => {
    hataKap.replaceChildren();
    if (!(await onayIste(b, { soru: 'Sorun bildirilsin mi?', aciklama: 'ViraCheck sözleşmeyi, iade belgesini ve yazışmaları inceleyip karar verir.', evet: 'Evet, bildir', tehlike: true }))) return;
    b.disabled = true;
    try {
      await cagir('m.iadeSorun', { id: r.id, sebep: sebep.value });
      await yenile(true);
    } catch (e) {
      hataYaz(hataKap, e.message);
      b.disabled = false;
    }
  });
  ic.replaceChildren(
    h(
      'section',
      { sinif: 'kart iade-kart' },
      h('span', { sinif: 'etiket', metin: 'İadeyle ilgili sorun' }),
      h('h2', { metin: r.teklif.baslik }),
      h('p', { sinif: 'soluk', metin: `İade tutarı ${tl(r.iade.tutar)} · son tarih ${tarihSaat(r.iade.sonTarih)}` }),
      alan('Ne oldu?', sebep),
      hataKap,
      b,
    ),
  );
}
