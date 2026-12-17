// Giriş aktarımı penceresi (ana sitedeki sohbet kutusu açar): oturum varsa tek kullanımlık kod üretip
// yalnızca izinli kökene gönderir ve kapanır; yoksa önce Google ile giriş. Kod 60 saniye geçerlidir.
import { adres, DEVIR_KOKENLERI, bosalt, cagir, googleGiris, h, kullanici } from './uyg.js?v=9de552b0aa';

const kap = document.getElementById('ana');
const koken = new URLSearchParams(location.search).get('koken') ?? '';
const kart = (...icerik) => bosalt(kap).append(h('section', { sinif: 'kart devir-kart' }, h('img', { src: adres('/ikon.png'), alt: '', width: 44, height: 44 }), ...icerik));

async function gonder() {
  kart(h('h1', { metin: 'Hesabınızla devam ediliyor…' }), h('p', { sinif: 'soluk', metin: 'Bu pencere birazdan kendiliğinden kapanır.' }));
  const { kod } = await cagir('girisDevriBaslat');
  window.opener.postMessage({ tur: 'vc-devir', kod }, koken);
  setTimeout(() => window.close(), 400);
}

/**
 * Sessiz mod (ana sitedeki sohbet kutusu görünmez bir çerçevede açar): oturum varsa kod ve kullanıcı kimliği,
 * yoksa "oturum yok" bildirir. Yalnız aynı alan adındaki izinli kökenlerde çalışır (tarayıcı, farklı sitelerin
 * çerçevelerine oturum vermez). Çıkış yalnızca Hesabım'dan yapılır.
 */
async function sessiz() {
  if (!DEVIR_KOKENLERI.includes(koken) || window.parent === window) return;
  const yolla = (veri) => window.parent.postMessage({ tur: 'vc-devir', ...veri }, koken);
  const k = await kullanici();
  if (!k) return yolla({ oturum: false });
  const { kod } = await cagir('girisDevriBaslat');
  yolla({ oturum: true, uid: k.uid, kod });
}

async function ana() {
  if (new URLSearchParams(location.search).get('sessiz') === '1') return sessiz();
  if (!DEVIR_KOKENLERI.includes(koken) || !window.opener) {
    kart(h('h1', { metin: 'Bu sayfa doğrudan açılmaz' }), h('p', { sinif: 'soluk', metin: 'Yat sayfasındaki sohbet kutusundan “Google ile devam et” düğmesine basın.' }), h('a', { sinif: 'dug altin', href: adres('/'), metin: 'Hesabım' }));
    return;
  }
  const k = await kullanici();
  if (k) return gonder();
  const dug = h('button', { sinif: 'dug altin tam', type: 'button', metin: 'Google ile giriş yap' });
  dug.addEventListener('click', async () => {
    dug.disabled = true;
    try {
      await googleGiris(false);
      if (await kullanici()) await gonder();
      else dug.disabled = false;
    } catch (e) {
      kap.querySelector('.bildirim')?.remove();
      kap.querySelector('.devir-kart').append(h('p', { sinif: 'bildirim hata', metin: e.message }));
      dug.disabled = false;
    }
  });
  kart(
    h('h1', { metin: 'ViraCheck hesabınızla devam edin' }),
    h('p', { sinif: 'soluk', metin: 'Bir kez giriş yaparsınız; Hesabım ve yat sayfalarındaki sohbetler aynı hesapla açılır. Şifre yok; yat sahibine yalnızca adınız görünür.' }),
    dug,
  );
}
ana().catch((e) => kart(h('h1', { metin: 'Giriş aktarılamadı' }), h('p', { sinif: 'bildirim hata', metin: e.message })));
