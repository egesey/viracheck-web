// Davet: hizmet veren, ViraCheck'in gönderdiği tek seferlik kodla Google/Apple hesabını iş ortağı kaydına bağlar.
import { adres, bosalt, cagir, girisKarti, h, kullanici, parametre, ustSerit } from './uyg.js?v=d1f776d4bf';

async function ana() {
  const kod = parametre('k');
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  kap.append(
    h(
      'section',
      { sinif: 'kart koyu' },
      h('span', { sinif: 'etiket', metin: 'İş ortaklığı' }),
      h('h1', { metin: 'Hesabınızı bağlayın' }),
      h('p', { metin: 'Bu bağlantı size özeldir ve bir kez kullanılabilir. Hangi hesapla bağlarsanız teklifleri o hesapla oluşturursunuz.' }),
    ),
  );
  if (!kod) return kap.append(h('p', { sinif: 'bildirim hata', metin: 'Davet kodu eksik.' }));
  if (!k) return kap.append(girisKarti('Panelde kullanacağınız Google ya da Apple hesabıyla giriş yapın.'));
  const hataKap = h('div');
  const dugme = h('button', { sinif: 'dug altin tam', type: 'button', metin: `Bu hesabı bağla (${k.email || k.displayName || 'hesabınız'})` });
  dugme.addEventListener('click', async () => {
    bosalt(hataKap);
    dugme.disabled = true;
    try {
      await cagir('o.davetKabul', { kod });
      location.replace(adres('/ortak'));
    } catch (e) {
      hataKap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
      dugme.disabled = false;
    }
  });
  kap.append(h('section', { sinif: 'kart' }, hataKap, dugme));
}

ana().catch((e) => bosalt(document.getElementById('ana')).append(h('p', { sinif: 'bildirim hata', metin: e.message })));
