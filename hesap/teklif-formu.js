// Teklif formu: hizmet veren paneli ve sohbet ekranı aynı formu kullanır.
// Sohbetten açılınca tekne sohbetinkine sabitlenir, tarih/saat/kişi müşterinin talebinden gelir
// ve teklif bağlantı yerine doğrudan sohbete düşer.
import { bosalt, cagir, h, tl } from './uyg.js';
import { saatSec, sayac, secim, tarihSec } from './secici.js';

const IBAN_ANAHTARI = 'vc.rez.iban';
const IPTAL = [
  { value: 'standart', yazi: 'Standart', aciklama: '7 gün öncesine kadar iptal edilirse kapora iade edilir.' },
  { value: 'esnek', yazi: 'Esnek', aciklama: '48 saat öncesine kadar iptal edilirse kapora iade edilir.' },
  { value: 'kati', yazi: 'Katı', aciklama: '14 gün öncesine kadar iptal edilirse kaporanın yarısı iade edilir.' },
];
const KALAN = [
  { value: 'kalkis_oncesi', yazi: 'Hizmet günü, kalkıştan önce', aciklama: 'Kalan tutar iskelede, yola çıkmadan ödenir.' },
  { value: 'hizmet_sonrasi', yazi: 'Hizmetten sonra, aynı gün', aciklama: 'Kalan tutar tur bitince ödenir.' },
  { value: 'pesin', yazi: 'Tamamı peşin', aciklama: 'Kapora toplam tutara eşittir; kalan ödeme yoktur.' },
];

/** Sunucudaki kurusa() ile aynı kural (yalnızca canlı özet için; asıl hesap sunucuda). */
export function kurus(s) {
  const t = String(s ?? '').trim().replace(/\s|₺|TL/gi, '');
  if (!t) return null;
  let n = t;
  if (t.includes(',')) n = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) n = t.replace(/\./g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(n)) return null;
  const [a, b = ''] = n.split('.');
  return Number(a) * 100 + Number((b + '00').slice(0, 2));
}
export const bugun = () => new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
const yerelOku = (k) => { try { return localStorage.getItem(k) ?? ''; } catch { return ''; } };
const yerelYaz = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch { /* özel pencere */ } };

export function alan(etiket, girdi, not) {
  // Sitenin seçicileri (div.sc) etiketin içine konmaz: etikete tıklamak açılır paneli kapatıp açmasın.
  if (girdi?.classList?.contains('sc')) {
    girdi.etiketle?.(etiket);
    return h('div', { sinif: 'alan' }, h('span', { metin: etiket }), girdi, not ? h('small', { metin: not }) : null);
  }
  return h('label', { sinif: 'alan' }, h('span', { metin: etiket }), girdi, not ? h('small', { metin: not }) : null);
}

/**
 * @param o          hizmet verenin özeti (komisyonBp, ibanSon4)
 * @param hizmetler  etkin tekneler / hizmetler
 * @param secenek    { sohbetId?, hizmetId?, talep?, olustu(sonuc, veri) }
 * @returns { el }
 */
export function teklifFormu(o, hizmetler, secenek = {}) {
  const { sohbetId = null, talep = null } = secenek;
  const sabit = sohbetId ? hizmetler.filter((x) => x.id === secenek.hizmetId) : hizmetler;
  const f = {
    hizmet: secim(sabit.map((hz) => ({ value: hz.id, yazi: hz.ad, aciklama: hz.tur === 'yat' ? `${hz.yatTipiYazi ?? 'Yat'} · ${hz.kapasite} kişi · ${hz.iskele || 'kalkış yeri yok'}` : 'Organizasyon hizmeti' })),
      { kilitli: !!sohbetId || sabit.length < 2, kilitNotu: sohbetId ? 'Sohbetteki tekne' : '' }),
    baslik: h('input', { type: 'text', maxlength: 80 }),
    tarih: tarihSec({ min: bugun(), required: true }),
    saat: saatSec({ value: '18:00', required: true }),
    konaklama: h('input', { type: 'checkbox' }),
    bitisTarih: tarihSec({ min: bugun(), bos: 'Çıkış günü seçin' }),
    sureSaat: sayac({ min: 1, max: 24, value: 3, birim: 'saat' }),
    kisi: sayac({ min: 1, max: 500, value: 2, birim: 'kişi' }),
    iskele: h('input', { type: 'text', maxlength: 80 }),
    fiyat: h('input', { type: 'text', inputmode: 'decimal', placeholder: 'Örn. 9.000', autocomplete: 'off' }),
    kapora: h('input', { type: 'text', inputmode: 'decimal', placeholder: 'Örn. 2.000', autocomplete: 'off' }),
    kalanZaman: secim(KALAN),
    iptalKurali: secim(IPTAL),
    not: h('textarea', { maxlength: 500, placeholder: 'Örn. doğum günü süslemesi müşteriden, pasta organizatörden' }),
    iban: h('input', { type: 'text', inputmode: 'text', autocomplete: 'off', spellcheck: 'false', placeholder: 'TR00 0000 0000 0000 0000 0000 00', value: yerelOku(IBAN_ANAHTARI) }),
    hatirla: h('input', { type: 'checkbox', checked: !!yerelOku(IBAN_ANAHTARI) }),
  };
  const sureAlani = alan('Süre (saat)', f.sureSaat);
  const bitisAlani = alan('Çıkış tarihi', f.bitisTarih);
  const konaklamaDegisti = () => {
    sureAlani.hidden = f.konaklama.checked;
    bitisAlani.hidden = !f.konaklama.checked;
  };
  f.konaklama.addEventListener('change', konaklamaDegisti);
  // Çıkış günü en erken girişin ertesi günü.
  const ertesi = (t) => { const [y, a, g] = t.split('-').map(Number); return new Date(Date.UTC(y, a - 1, g + 1)).toISOString().slice(0, 10); };
  f.tarih.addEventListener('change', () => { f.bitisTarih.min = f.tarih.value ? ertesi(f.tarih.value) : bugun(); });

  const ozetEl = h('p', { sinif: 'bildirim' });
  const gonder = h('button', { sinif: 'dug altin tam', type: 'button', metin: sohbetId ? 'Teklifi sohbete gönder' : 'Teklifi oluştur' });
  function ozetGuncelle() {
    const fiyat = kurus(f.fiyat.value);
    const kapora = kurus(f.kapora.value) ?? 0;
    if (fiyat == null) {
      ozetEl.textContent = 'Toplam fiyatı girin; ViraCheck komisyonu burada hesaplanır.';
      ozetEl.className = 'bildirim';
      return;
    }
    const kom = Math.floor((fiyat * o.komisyonBp + 5000) / 10000);
    ozetEl.className = 'bildirim tamam';
    ozetEl.textContent = `Toplam ${tl(fiyat)} · Kapora ${tl(kapora)} · Kalan ${tl(Math.max(fiyat - kapora, 0))}. Müşteri onaylayınca ${tl(kom)} ViraCheck komisyonu yazılır; ViraCheck bu rezervasyon için fatura keser.`;
  }
  ['input', 'change'].forEach((t) => [f.fiyat, f.kapora].forEach((x) => x.addEventListener(t, ozetGuncelle)));

  // Seçilen tekne / hizmete göre ad, kalkış yeri ve ruhsatlı kapasite sınırı.
  const baslikAlani = alan('Hizmet adı (belgede görünür)', f.baslik);
  const kisiAlani = alan('Kişi sayısı', f.kisi, ' ');
  function hizmetSecildi() {
    const hz = sabit.find((x) => x.id === f.hizmet.value);
    if (!hz) return;
    f.baslik.value = hz.ad;
    f.iskele.value = hz.iskele || '';
    f.kisi.max = hz.kapasite ?? 500;
    if (hz.kapasite && Number(f.kisi.value) > hz.kapasite) f.kisi.value = hz.kapasite;
    kisiAlani.querySelector('small').textContent = hz.tur === 'yat' ? `Ruhsatlı kapasite: ${hz.kapasite} kişi` : 'Organizasyon';
    baslikAlani.querySelector('span').textContent = hz.tur === 'yat' ? 'Hizmet adı (belgede görünür)' : 'Organizasyon (paket) adı';
  }
  f.hizmet.addEventListener('change', hizmetSecildi);

  // Müşterinin talebi varsa formu onunla doldur (hizmet veren değiştirebilir).
  if (talep) {
    if (talep.tarih) f.tarih.value = talep.tarih;
    if (talep.saat) f.saat.value = talep.saat;
    if (talep.bitisTarih) {
      f.konaklama.checked = true;
      f.bitisTarih.value = talep.bitisTarih;
    }
    if (talep.sureSaat) f.sureSaat.value = talep.sureSaat;
    if (talep.kisi) f.kisi.value = talep.kisi;
  }
  hizmetSecildi();
  if (talep?.kisi) f.kisi.value = Math.min(talep.kisi, Number(f.kisi.max) || 500);
  konaklamaDegisti();
  ozetGuncelle();
  if (f.tarih.value) f.bitisTarih.min = ertesi(f.tarih.value);
  if (!sabit.length) gonder.disabled = true;

  const hataKap = h('div');
  gonder.addEventListener('click', async () => {
    bosalt(hataKap);
    gonder.disabled = true;
    const eski = gonder.textContent;
    gonder.textContent = 'Gönderiliyor…';
    try {
      const veri = {
        hizmetId: f.hizmet.value,
        baslik: f.baslik.value,
        tarih: f.tarih.value,
        saat: f.saat.value,
        konaklama: f.konaklama.checked,
        bitisTarih: f.bitisTarih.value,
        sureSaat: Number(f.sureSaat.value),
        kisi: Number(f.kisi.value),
        iskele: f.iskele.value,
        fiyat: f.fiyat.value,
        kapora: f.kapora.value,
        kalanZaman: f.kalanZaman.value,
        iptalKurali: f.iptalKurali.value,
        not: f.not.value,
        iban: f.iban.value,
      };
      if (sohbetId) veri.sohbetId = sohbetId;
      const s = await cagir('o.teklif', veri);
      yerelYaz(IBAN_ANAHTARI, f.hatirla.checked ? f.iban.value : '');
      await secenek.olustu?.(s, veri);
    } catch (e) {
      hataKap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
    } finally {
      gonder.disabled = false;
      gonder.textContent = eski;
    }
  });

  const el = h(
    'div',
    { sinif: 'teklif-formu' },
    alan(sohbetId ? 'Tekne / hizmet' : 'Hangi tekne ya da hizmet için?', f.hizmet),
    baslikAlani,
    h('div', { sinif: 'izgara-3' }, alan('Tarih', f.tarih), alan('Kalkış / başlangıç saati', f.saat), kisiAlani),
    h('label', { sinif: 'onay-kutu' }, f.konaklama, h('span', { metin: 'Konaklamalı (birden fazla gün)' })),
    h('div', { sinif: 'izgara-2' }, sureAlani, bitisAlani, alan('Kalkış / buluşma yeri', f.iskele)),
    h('div', { sinif: 'izgara-2' }, alan('Toplam fiyat (₺)', f.fiyat), alan('Kapora (₺)', f.kapora, 'Kapora yoksa boş bırakın.')),
    h('div', { sinif: 'izgara-2' }, alan('Kalan ödeme', f.kalanZaman), alan('İptal kuralı', f.iptalKurali)),
    alan('Not (isteğe bağlı)', f.not),
    alan('Ödeme alacağınız IBAN', f.iban, o.ibanSon4 ? `ViraCheck’in doğruladığı hesap ••••${o.ibanSon4} olmalı. IBAN sistemimizde saklanmaz; her teklifte doğrulanır.` : null),
    h('label', { sinif: 'onay-kutu' }, f.hatirla, h('span', { metin: 'IBAN’ı yalnızca bu cihazda hatırla (paylaşılan bilgisayarda işaretlemeyin)' })),
    ozetEl,
    hataKap,
    gonder,
  );
  return {
    el,
  };
}
