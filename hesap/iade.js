// İptal, iade ve sorun bildirimi. Ödeme iyzico'da beklediği için iade otomatiktir: tutar sözleşmedeki iptal
// kuralından hesaplanır ve doğrudan müşterinin kartına iade edilir; kalan kısım hizmet verene aktarılır.
// Bütün görünümler sayfanın içinde açılır (açılır pencere yok); onaylar onayIste ile düğmenin yerinde sorulur.
import { cagir, h, onayIste, tl, zaman } from './uyg.js?v=9de552b0aa';

const ROZET = { isleniyor: 'sari', tamamlandi: 'gri', hata: 'kirmizi' };
const alan = (etiket, girdi, not) => h('label', { sinif: 'alan' }, h('span', { metin: etiket }), girdi, not ? h('small', { metin: not }) : null);
const basladiMi = (t) => `${t.tarih}T${t.saat || '00:00'}` <= new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 16);

/** İlandan kiralama: ödeme alındı, hizmet verenin onayı bekleniyor (süre dolarsa otomatik iade). */
export const kabulBekliyor = (r) => r.durum === 'odeme_alindi' && !r.iade && r.odeme?.kabul?.durum === 'bekliyor';

/** Onay bekleyen rezervasyon için kısa bilgi bloğu (hizmet veren ve müşteri). */
export function kabulBilgisi(r, rol) {
  if (!kabulBekliyor(r)) return null;
  const yat = r.teklif?.tur !== 'organizasyon';
  return h(
    'div',
    { sinif: 'iade-bilgi sari' },
    h('div', { sinif: 'iade-bilgi-bas' }, h('span', { sinif: 'etiket', metin: 'Onay' }), h('span', { sinif: 'rozet sari', metin: 'Onay bekleniyor' })),
    h('p', {}, h('span', { metin: 'Onay için son:' }), ' ', h('b', { metin: zaman(r.odeme.kabul.son) })),
    h('p', {
      sinif: 'soluk kucuk',
      metin:
        rol === 'ortak'
          ? 'Ödeme alındı ve iyzico’da bekliyor. Müsaitseniz onaylayın; süresinde onaylamazsanız ya da reddederseniz ödemenin tamamı müşteriye otomatik iade edilir.'
          : yat
            ? 'Ödemeniz alındı. Yat sahibi süresinde onaylamazsa ödemenizin tamamı kartınıza otomatik iade edilir.'
            : 'Ödemeniz alındı. Organizatör süresinde onaylamazsa ödemenizin tamamı kartınıza otomatik iade edilir.',
    }),
  );
}

/** Müşteri bu rezervasyonu iptal edebilir mi (hizmetten önce, aktarım yapılmamış)? */
export const iptalEdilebilir = (r) => !r.iade && ['onaylandi', 'odeme_alindi'].includes(r.durum) && !r.odeme?.aktarildi && !basladiMi(r.teklif);

/** Rezervasyon kartının içinde iade / inceleme durumunu anlatan kısa blok. */
export function iadeBilgisi(r, rol) {
  const i = r.iade;
  const inc = r.odeme?.inceleme;
  if (!i && !inc) return null;
  if (!i && inc) {
    return h(
      'div',
      { sinif: `iade-bilgi ${inc.durum === 'acik' ? 'sari' : ''}` },
      h('div', { sinif: 'iade-bilgi-bas' }, h('span', { sinif: 'etiket', metin: 'Sorun bildirimi' }), h('span', { sinif: `rozet ${inc.durum === 'acik' ? 'sari' : 'gri'}`, metin: inc.durum === 'acik' ? 'ViraCheck inceliyor' : 'İnceleme tamamlandı' })),
      inc.sebep ? h('p', { metin: `${rol === 'ortak' ? 'Müşterinin bildirdiği' : 'Bildiriminiz'}: ${inc.sebep}` }) : null,
      inc.durum === 'acik' ? h('p', { sinif: 'soluk kucuk', metin: 'Ödeme, ViraCheck kayıtları inceleyip karar verene kadar iyzico’da bekletilir.' }) : null,
    );
  }
  const kim =
    i.neden === 'red'
      ? 'Hizmet veren rezervasyonu onaylamadı'
      : i.neden === 'kabulSuresi'
        ? 'Hizmet veren süresinde onaylamadığı için iptal edildi'
        : ({ musteri: 'Müşteri iptal etti', ortak: 'Hizmet veren iptal etti', yonetici: 'ViraCheck iptal etti', sistem: 'Kalan ödeme yapılmadığı için iptal edildi' }[i.kim] ?? '');
  return h(
    'div',
    { sinif: `iade-bilgi ${ROZET[i.durum] ?? ''}` },
    h('div', { sinif: 'iade-bilgi-bas' }, h('span', { sinif: 'etiket', metin: i.iptalEtme ? 'Kısmi iade' : 'İptal ve iade' }), h('span', { sinif: `rozet ${ROZET[i.durum] ?? 'gri'}`, metin: i.durumYazi })),
    h('dl', {}, h('dt', { metin: rol === 'ortak' ? 'Müşteriye iade' : 'Kartınıza iade' }), h('dd', { metin: i.tutar ? tl(i.tutar) : 'yok' }), i.odenen ? [h('dt', { metin: 'Ödenen' }), h('dd', { metin: tl(i.odenen) })] : null),
    !i.iptalEtme && kim ? h('p', { metin: kim + (i.sebep ? ` · ${i.sebep}` : '') }) : null,
    i.gerekce ? h('p', { sinif: 'soluk kucuk', metin: i.gerekce }) : null,
    i.durum === 'hata' ? h('p', { sinif: 'soluk kucuk', metin: 'İade ödeme kuruluşunda tamamlanamadı; ViraCheck kontrol edip tamamlayacak.' }) : null,
    i.durum === 'tamamlandi' && i.tutar && rol !== 'ortak' ? h('p', { sinif: 'soluk kucuk', metin: 'İadenin kartınıza yansıma süresi bankanıza bağlıdır.' }) : null,
  );
}

/**
 * Role ve duruma göre düğmeler.
 * @param ac(baslik) sayfanın içinde bir görünüm açar ve içerik kabını döndürür (mesajlarda yan panel, belgede alan).
 * @param yenile işlemden sonra çağrılır.
 */
export function iadeDugmeleri(r, rol, { ac, yenile }) {
  const d = [];
  if (rol === 'musteri' && iptalEdilebilir(r)) {
    d.push(h('button', { sinif: 'dug cizgi', type: 'button', onclick: () => iptalGorunumu(r, ac('Rezervasyonu iptal et'), yenile) }, 'Rezervasyonu iptal et'));
  }
  if (rol === 'musteri' && r.odeme?.sorunBildirilebilir) {
    d.push(h('button', { sinif: 'dug cizgi', type: 'button', onclick: () => sorunGorunumu(r, ac('Sorun bildir'), yenile) }, 'Sorun bildir'));
  }
  if (rol === 'ortak' && kabulBekliyor(r)) {
    const onayla = h('button', { sinif: 'dug altin', type: 'button', metin: 'Onayla' });
    onayla.addEventListener('click', async () => {
      if (!(await onayIste(onayla, { soru: 'Rezervasyon onaylansın mı?', aciklama: 'Bu tarih ve saatte hizmeti vereceğinizi onaylıyorsunuz. Onaydan sonra iptal ederseniz ödemenin tamamı müşteriye iade edilir.', evet: 'Evet, onayla' }))) return;
      onayla.disabled = true;
      try {
        await cagir('o.kabulEt', { id: r.id });
        await yenile();
      } catch (e) {
        onayla.disabled = false;
        onayla.after(h('p', { sinif: 'bildirim hata', role: 'alert', metin: e.message }));
      }
    });
    d.push(onayla, h('button', { sinif: 'dug cizgi', type: 'button', onclick: () => redGorunumu(r, ac('Rezervasyonu reddet'), yenile) }, 'Reddet'));
  } else if (rol === 'ortak' && !r.iade && ['onaylandi', 'odeme_alindi'].includes(r.durum) && !r.odeme?.aktarildi && r.odeme?.inceleme?.durum !== 'acik') {
    d.push(h('button', { sinif: 'dug cizgi', type: 'button', onclick: () => ortakIptalGorunumu(r, ac('Rezervasyonu iptal et'), yenile) }, 'Hizmeti veremiyorum'));
  }
  return d;
}

/** Hizmet veren: onay bekleyen rezervasyonu reddeder; ödemenin tamamı müşteriye iade edilir. */
function redGorunumu(r, kap, yenile) {
  const sebep = h('textarea', { rows: 3, maxlength: 300, placeholder: 'ör. O tarihte teknemiz bakımda.' });
  const dug = h('button', { sinif: 'dug tehlike-dolu', type: 'button', metin: 'Reddet ve iade et' });
  dug.addEventListener('click', async () => {
    if (!(await onayIste(dug, { soru: 'Rezervasyon reddedilsin mi?', aciklama: `${tl(r.odeme?.odenen ?? r.teklif.fiyat)} müşterinin kartına iade edilir. Bu işlem geri alınamaz.`, evet: 'Evet, reddet', tehlike: true }))) return;
    dug.disabled = true;
    try {
      await cagir('o.reddet', { id: r.id, sebep: sebep.value });
      await yenile(true);
    } catch (e) {
      dug.disabled = false;
      hataYaz(kap, e.message);
    }
  });
  kap.append(
    h('p', { metin: 'Müsait değilseniz rezervasyonu reddedin; ödemenin tamamı müşterinin kartına otomatik iade edilir.' }),
    alan('Müşteriye kısa bir açıklama (isteğe bağlı)', sebep, 'Sohbete yazılır. Telefon, bağlantı ya da ödeme bilgisi yazmayın.'),
    h('div', { sinif: 'dugmeler' }, dug),
  );
}

function hataYaz(kap, mesaj) {
  kap?.querySelector?.(':scope > .bildirim.hata')?.remove();
  kap?.prepend?.(h('p', { sinif: 'bildirim hata', role: 'alert', metin: mesaj }));
}

// ------------------------------------------------------------------ müşteri: iptal
async function iptalGorunumu(r, ic, yenile) {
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
  const hataKap = h('div');
  const gonder = h('button', { sinif: 'dug tehlike-dolu tam', type: 'button', metin: iadeVar ? `İptal et · ${tl(on.tutar)} iade` : 'Rezervasyonu iptal et' });
  gonder.addEventListener('click', async () => {
    hataKap.replaceChildren();
    const onay = iadeVar
      ? { soru: 'Rezervasyon iptal edilsin mi?', aciklama: `${tl(on.tutar)} kartınıza iade edilir${on.tutar < on.odenen ? `; kalan ${tl(on.odenen - on.tutar)} iptal kuralına göre hizmet verene geçer` : ''}. İptal geri alınamaz.`, evet: 'Evet, iptal et', tehlike: true }
      : { soru: 'Rezervasyon iptal edilsin mi?', aciklama: 'İptal kuralına göre iade hakkınız yok; ödediğiniz tutar hizmet verene geçer. İptal geri alınamaz.', evet: 'Evet, iptal et', tehlike: true };
    if (!(await onayIste(gonder, onay))) return;
    gonder.disabled = true;
    gonder.textContent = 'İptal ediliyor…';
    try {
      await cagir('m.iptalEt', { id: r.id, sebep: sebep.value });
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
        h('div', {}, h('small', { metin: 'Kartınıza iade' }), h('b', { metin: tl(on.tutar) })),
        h('div', {}, h('small', { metin: 'Hizmete kalan' }), h('b', { metin: on.kalanSaat >= 48 ? `${Math.floor(on.kalanSaat / 24)} gün` : `${Math.max(on.kalanSaat, 0)} saat` })),
      ),
      h('p', { sinif: 'iade-gerekce', metin: on.gerekce }),
      h('details', { sinif: 'iade-kural' }, h('summary', { metin: `İptal kuralı · ${on.kural.ad}` }), h('p', { metin: on.kural.metin })),
      alan('İptal sebebi (isteğe bağlı)', sebep, 'Hizmet veren görür.'),
      hataKap,
      gonder,
      h('p', { sinif: 'soluk kucuk', metin: 'Ödemeniz iyzico’da beklediği için iade otomatik yapılır; IBAN vermeniz gerekmez. Karta yansıma süresi bankanıza bağlıdır.' }),
    ),
  );
}

// ------------------------------------------------------------------ hizmet veren: iptal (hizmeti veremiyor)
function ortakIptalGorunumu(r, ic, yenile) {
  const sebep = h('textarea', { maxlength: 300, rows: 3, placeholder: 'Örn. hava muhalefeti nedeniyle liman kapalı; teknede arıza' });
  const hataKap = h('div');
  const b = h('button', { sinif: 'dug tehlike-dolu tam', type: 'button', metin: 'Rezervasyonu iptal et' });
  b.addEventListener('click', async () => {
    hataKap.replaceChildren();
    if (!(await onayIste(b, { soru: 'Rezervasyon iptal edilsin mi?', aciklama: 'Müşterinin ödediği tutarın tamamı kartına iade edilir ve size aktarım yapılmaz. İptal geri alınamaz.', evet: 'Evet, iptal et', tehlike: true }))) return;
    b.disabled = true;
    try {
      await cagir('o.iptalEt', { id: r.id, sebep: sebep.value });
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
      h('span', { sinif: 'etiket', metin: 'Hizmeti veremiyorum' }),
      h('h2', { metin: r.teklif.baslik }),
      h('p', { sinif: 'soluk', metin: `${r.teklif.tarih.split('-').reverse().join('.')} · ${r.teklif.saat}` }),
      h('p', { metin: 'Hava, arıza ya da başka bir sebeple hizmeti veremiyorsanız rezervasyonu iptal edin; müşterinin ödediği tutarın tamamı otomatik olarak kartına iade edilir. Müşteri isterse ilanınızdan başka bir tarih için yeniden kiralayabilir.' }),
      alan('İptal sebebi (müşteri görür)', sebep, 'En az 10 karakter.'),
      hataKap,
      b,
    ),
  );
}

// ------------------------------------------------------------------ müşteri: sorun (hizmetten sonra)
function sorunGorunumu(r, ic, yenile) {
  const sebep = h('textarea', { maxlength: 500, rows: 4, placeholder: 'Örn. tekne kararlaştırılandan farklıydı, süre eksik kullanıldı' });
  const hataKap = h('div');
  const b = h('button', { sinif: 'dug tehlike-dolu', type: 'button', metin: 'ViraCheck’e bildir' });
  b.addEventListener('click', async () => {
    hataKap.replaceChildren();
    if (!(await onayIste(b, { soru: 'Sorun bildirilsin mi?', aciklama: 'Ödeme hizmet verene aktarılmaz; ViraCheck rezervasyon kaydını ve yazışmaları inceleyip karar verir.', evet: 'Evet, bildir', tehlike: true }))) return;
    b.disabled = true;
    try {
      await cagir('m.sorunBildir', { id: r.id, sebep: sebep.value });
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
      h('span', { sinif: 'etiket', metin: 'Hizmetle ilgili sorun' }),
      h('h2', { metin: r.teklif.baslik }),
      h('p', { metin: 'Hizmet ilanda ve rezervasyon özetinde yazandan farklıysa ya da yapılmadıysa, ödeme hizmet verene aktarılmadan önce bize bildirin. ViraCheck kayıtları inceleyip ödemenin tamamını ya da bir kısmını kartınıza iade edebilir.' }),
      alan('Ne oldu?', sebep, 'En az 10 karakter.'),
      hataKap,
      b,
    ),
  );
}
