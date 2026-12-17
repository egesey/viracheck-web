// Yeni mesaj: ana sitedeki ilandan gelen müşteri, hizmet verene site üzerinden yazar.
// Adres: /yeni#o=<ortakId>&h=<hizmetId>&tarih=YYYY-MM-DD[&bitis][&saat][&donem][&sure][&kisi][&not][&ref=aracı kodu]
// (# kısmı sunucuya ve kayıtlara gitmez.)
import { adres, bosalt, cagir, gun, girisKarti, h, kullanici, parametre, ustSerit, yukleniyor } from './uyg.js?v=9de552b0aa';
import { alan, bugun } from './teklif-formu.js?v=9de552b0aa';
import { saatSec, sayac, secim, tarihSec } from './secici.js?v=9de552b0aa';

const DONEM = { '': 'Fark etmez', gunduz: 'Gündüz', sabah: 'Sabah', ogleden_sonra: 'Öğleden sonra', gun_batimi: 'Gün batımı', gece: 'Gece', tam_gun: 'Tam gün' };
const TASLAK = 'vc.rez.taslak';

async function ana() {
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  const ortakId = parametre('o');
  const hizmetId = parametre('h');
  if (!ortakId || !hizmetId) return kap.append(h('p', { sinif: 'bildirim hata', metin: 'İlan bilgisi eksik. Lütfen ilandaki “Mesaj gönder” düğmesini yeniden kullanın.' }));

  const yer = yukleniyor();
  kap.append(yer);
  const b = await cagir('s.hizmetBilgi', { ortakId, hizmetId });
  yer.remove();
  const hz = b.hizmet;
  const yat = hz.tur === 'yat';

  kap.append(
    h(
      'section',
      { sinif: 'kart koyu' },
      h('span', { sinif: 'etiket', metin: yat ? 'Sahibinden yat' : 'Organizasyon' }),
      h('h1', { metin: hz.ad }),
      h('p', {}, h('b', { metin: b.ortakAd }), b.ortakDogrulandi ? ` · Belgeleri ViraCheck tarafından görüldü (${gun(b.ortakDogrulandi)})` : ''),
      h('p', { sinif: 'kucuk', metin: [yat ? hz.yatTipiYazi : hz.turYazi, hz.kapasite ? `Ruhsatlı kapasite ${hz.kapasite} kişi` : null, hz.iskele].filter(Boolean).join(' · ') }),
    ),
  );

  // Akış özeti
  kap.append(
    h(
      'section',
      { sinif: 'kart' },
      h('span', { sinif: 'etiket', metin: 'Nasıl ilerler?' }),
      h(
        'div',
        { sinif: 'izgara-3' },
        h('div', {}, h('h3', { metin: '1 · Yazışın' }), h('p', { sinif: 'soluk kucuk', metin: 'Sorularınızı burada sorun; mesajlar kayıtlı kalır. Telefon ya da hesap numarası paylaşmanıza gerek yok.' })),
        h('div', {}, h('h3', { metin: '2 · Teklifi onaylayın' }), h('p', { sinif: 'soluk kucuk', metin: 'Anlaşınca hizmet veren teklifi sohbete gönderir. Belgeyi okuyup onayladığınızda rezervasyon kayıt altına girer.' })),
        h('div', {}, h('h3', { metin: '3 · Ödemeyi yapın' }), h('p', { sinif: 'soluk kucuk', metin: 'Ödemeyi belgede yazan, ViraCheck’in doğruladığı hesaba doğrudan yaparsınız. ViraCheck ödeme almaz.' })),
      ),
    ),
  );

  if (!k) return kap.append(girisKarti('Mesaj göndermek için giriş yapın. Hizmet verene yalnızca adınız görünür; e-postanız ve telefonunuz paylaşılmaz.'));

  // Form: tarih ve ayrıntılar ana sitedeki seçimden gelir; değiştirilebilir.
  const f = {
    tarih: tarihSec({ min: bugun(), value: parametre('tarih') ?? '', required: true }),
    konaklama: h('input', { type: 'checkbox', checked: !!parametre('bitis') }),
    bitis: tarihSec({ min: bugun(), value: parametre('bitis') ?? '', bos: 'Çıkış günü seçin' }),
    saat: saatSec({ value: parametre('saat') ?? '', bos: 'Fark etmez' }),
    donem: secim(Object.entries(DONEM).map(([d, y]) => ({ value: d, yazi: y })), { value: DONEM[parametre('donem') ?? ''] ? parametre('donem') ?? '' : '' }),
    sure: sayac({ min: 1, max: 24, value: parametre('sure') ?? '', birim: 'saat' }),
    kisi: sayac({ min: 1, max: hz.kapasite ?? 500, value: parametre('kisi') ?? '', birim: 'kişi' }),
    mesaj: h('textarea', { maxlength: 1000, rows: 5, placeholder: yat ? 'Örn. Merhaba, 6 kişiyiz; gün batımında Boğaz turu düşünüyoruz. Yemek ve içecek seçenekleriniz neler?' : 'Örn. Merhaba, Haziran’da tekne üstünde evlilik teklifi planlıyoruz. Süsleme ve fotoğraf dahil neler sunuyorsunuz?' }),
  };
  // Mesaj: önce bu sekmedeki taslak, yoksa ilan penceresinde yazılan not.
  let taslak = '';
  try {
    taslak = sessionStorage.getItem(`${TASLAK}.${hizmetId}`) ?? '';
  } catch { /* özel pencere */ }
  f.mesaj.value = (taslak || parametre('not') || '').slice(0, 1000);
  f.mesaj.addEventListener('input', () => { try { sessionStorage.setItem(`${TASLAK}.${hizmetId}`, f.mesaj.value); } catch { /* özel pencere */ } });

  const bitisAlani = alan('Çıkış tarihi', f.bitis);
  const sureAlani = alan('Süre (saat)', f.sure, yat ? 'Organizasyon için süslemeye 1 saat ekleyin.' : 'Hazırlık süresi dahil.');
  const guncelle = () => {
    bitisAlani.hidden = !f.konaklama.checked;
    sureAlani.hidden = f.konaklama.checked;
  };
  f.konaklama.addEventListener('change', guncelle);
  guncelle();

  const hataKap = h('div');
  const dug = h('button', { sinif: 'dug altin tam', type: 'button', metin: 'Mesajı gönder' });
  dug.addEventListener('click', async () => {
    bosalt(hataKap);
    if (!f.tarih.value) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Tarih seçin.' }));
    if (f.mesaj.value.trim().length < 2) return hataKap.append(h('p', { sinif: 'bildirim hata', metin: 'Hizmet verene kısa bir mesaj yazın.' }));
    dug.disabled = true;
    dug.textContent = 'Gönderiliyor…';
    try {
      const talep = { tarih: f.tarih.value, saat: f.saat.value || null, donem: f.donem.value || null, kisi: f.kisi.value ? Number(f.kisi.value) : null };
      if (f.konaklama.checked) talep.bitisTarih = f.bitis.value || null;
      else talep.sureSaat = f.sure.value ? Number(f.sure.value) : null;
      const s = await cagir('s.baslat', { ortakId, hizmetId, talep, mesaj: f.mesaj.value, ref: parametre('ref') });
      try { sessionStorage.removeItem(`${TASLAK}.${hizmetId}`); } catch { /* özel pencere */ }
      location.href = adres(`/mesajlar#id=${encodeURIComponent(s.id)}`);
    } catch (e) {
      hataKap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
      dug.disabled = false;
      dug.textContent = 'Mesajı gönder';
    }
  });

  kap.append(
    h(
      'section',
      { sinif: 'kart' },
      h('span', { sinif: 'etiket', metin: 'Mesajınız' }),
      h('h2', { metin: `${b.ortakAd} ile yazışın` }),
      h('div', { sinif: 'izgara-3' }, alan('Tarih', f.tarih), alan('Saat (isteğe bağlı)', f.saat), alan('Zaman dilimi', f.donem)),
      yat ? h('label', { sinif: 'onay-kutu' }, f.konaklama, h('span', { metin: 'Konaklamalı (gece teknede kalınacak)' })) : null,
      h('div', { sinif: 'izgara-2' }, sureAlani, bitisAlani, alan('Kişi sayısı', f.kisi, hz.kapasite ? `En fazla ${hz.kapasite} kişi (ruhsat). Teknede kalacak organizasyon ekibi de sayılır.` : null)),
      alan('Mesaj', f.mesaj, 'Telefon, e-posta, IBAN, bağlantı ve site dışı ödeme paylaşılamaz; bütün yazışma burada kayıtlı kalır. Ödeme yalnızca ViraCheck üzerinden, iyzico güvencesiyle yapılır.'),
      hataKap,
      dug,
    ),
  );
}

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
