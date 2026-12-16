// Belge doğrulama: herkese açık. Belge no + doğrulama kodu bir kayıtla eşleşiyor mu? Kişisel veri gösterilmez.
import { bosalt, cagir, h, kullanici, parametre, tarih, ustSerit, zaman } from './uyg.js?v=d1f776d4bf';

async function ana() {
  ustSerit(await kullanici());
  const kap = bosalt(document.getElementById('ana'));
  const no = h('input', { type: 'text', maxlength: 40, autocomplete: 'off', spellcheck: 'false', value: parametre('no') ?? '' });
  const kod = h('input', { type: 'text', maxlength: 19, autocomplete: 'off', spellcheck: 'false', placeholder: 'XXXX-XXXX-XXXX-XXXX', value: parametre('kod') ?? '' });
  const sonuc = h('div');
  const dugme = h('button', { sinif: 'dug altin', type: 'button', metin: 'Doğrula' });
  dugme.addEventListener('click', async () => {
    bosalt(sonuc);
    dugme.disabled = true;
    try {
      const r = await cagir('dogrula', { belgeNo: no.value.trim(), kod: kod.value.trim() });
      sonuc.append(
        r.gecerli
          ? h('p', { sinif: 'bildirim tamam', metin: `Belge geçerli ve değiştirilmemiş. Hizmet veren: ${r.hizmetVeren}. Hizmet tarihi: ${tarih(r.tarih)}. Onay: ${zaman(r.onay)}. Durum: ${r.durumYazi}.` })
          : h('p', { sinif: 'bildirim hata', metin: 'Bu numara ve kodla eşleşen bir belge yok. Belge değiştirilmiş ya da bilgiler yanlış yazılmış olabilir.' }),
      );
    } catch (e) {
      sonuc.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
    } finally {
      dugme.disabled = false;
    }
  });
  kap.append(
    h(
      'section',
      { sinif: 'kart' },
      h('span', { sinif: 'etiket', metin: 'Belge doğrulama' }),
      h('h1', { metin: 'Bu belge gerçek mi?' }),
      h('p', { sinif: 'soluk', metin: 'Belgenin üst köşesindeki belge numarasını ve doğrulama kodunu girin. Kişisel bilgi gösterilmez.' }),
      h('label', { sinif: 'alan' }, h('span', { metin: 'Belge no' }), no),
      h('label', { sinif: 'alan' }, h('span', { metin: 'Doğrulama kodu' }), kod),
      dugme,
      sonuc,
    ),
  );
}

ana().catch((e) => bosalt(document.getElementById('ana')).append(h('p', { sinif: 'bildirim hata', metin: e.message })));
