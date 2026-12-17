// Ödeme sonucu: iyzico ödeme sayfasından dönüşte (/hesap/odeme.html?o=<ödeme>). Sonuç sunucuda iyzico'dan
// doğrulanır; bu sayfa yalnızca durumu gösterir (işleniyorsa birkaç kez yeniden sorar).
import { adres, bosalt, cagir, girisKarti, h, kullanici, tarih, tl, ustSerit, yukleniyor } from './uyg.js?v=9de552b0aa';
import { kabulBekliyor, kabulBilgisi } from './iade.js?v=9de552b0aa';

const KISIM = { kapora: 'Kapora', kalan: 'Kalan ödeme', tamami: 'Ödeme' };
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

async function ana() {
  const oid = new URLSearchParams(location.search).get('o');
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  if (!oid) return kap.append(h('p', { sinif: 'bildirim hata', metin: 'Ödeme bilgisi eksik.' }));
  if (!k) return kap.append(girisKarti('Ödemenizin sonucunu görmek için giriş yapın.'));
  const yer = yukleniyor('Ödemeniz kontrol ediliyor…');
  kap.append(yer);
  let s = await cagir('m.odemeDurum', { id: oid });
  for (let i = 0; i < 5 && s.durum === 'bekliyor'; i++) {
    await bekle(2500);
    s = await cagir('m.odemeDurum', { id: oid });
  }
  yer.remove();

  const sohbet = s.sohbetId ? h('a', { sinif: 'dug cizgi', href: adres(`/mesajlar#id=${encodeURIComponent(s.sohbetId)}`), metin: 'Mesajlar' }) : null;
  const belge = s.rezervasyon ? h('a', { sinif: 'dug cizgi', href: adres(`/belge#id=${encodeURIComponent(s.rezId)}`), metin: 'Rezervasyon belgesi' }) : null;
  const hesap = h('a', { sinif: 'dug cizgi', href: adres('/'), metin: 'Hesabım' });
  const kart = (tur, etiket, baslik, ...ic) => h('section', { sinif: `kart ${tur}` }, h('span', { sinif: 'etiket', metin: etiket }), h('h1', { metin: baslik }), ...ic);

  if (s.durum === 'odendi') {
    const r = s.rezervasyon;
    const onayBekliyor = r && kabulBekliyor(r);
    kap.append(
      kart(
        'koyu',
        'Ödeme alındı',
        s.kisim === 'kalan' ? 'Kalan ödemeniz alındı' : onayBekliyor ? 'Ödemeniz alındı' : 'Rezervasyonunuz kesinleşti',
        h('p', {}, h('b', { metin: s.baslik }), ` · ${KISIM[s.kisim]} ${tl(s.tutar)}`),
        onayBekliyor ? kabulBilgisi(r, 'musteri') : null,
        r?.teklif?.kaynak === 'ilan' && s.kisim !== 'kalan'
          ? h('p', { sinif: 'bildirim', metin: r.teklif.tur === 'yat' ? 'Buluşma yeri, saat ve yat sahibinin telefon numarası e-posta adresinize gönderildi.' : 'Organizatörün telefon numarası ve rezervasyonunuzun bütün bilgileri e-posta adresinize gönderildi.' })
          : null,
        h('p', { metin: 'Ödemeniz hizmet tamamlanana kadar iyzico güvencesinde bekler; hizmetten 24 saat sonra hizmet verene aktarılır.' }),
        r?.odeme?.siradaki?.kisim === 'kalan' ? h('p', { sinif: 'bildirim', metin: `Kalan ${tl(r.odeme.siradaki.tutar)} tutarı en geç ${tarih(r.odeme.kalanSonGun)} tarihine kadar ödemeyi unutmayın.` }) : null,
        h('div', { sinif: 'dugmeler' }, belge ? h('a', { sinif: 'dug altin', href: belge.href, metin: 'Rezervasyon özeti' }) : null, sohbet, hesap),
      ),
    );
  } else if (s.durum === 'bekliyor') {
    kap.append(kart('', 'İşleniyor', 'Ödemeniz işleniyor', h('p', { metin: 'Ödeme kuruluşu işlemi henüz tamamlamadı. Birkaç dakika içinde rezervasyonunuz kendiliğinden güncellenir; kartınızdan iki kez çekim yapılmaz.' }), h('div', { sinif: 'dugmeler' }, h('button', { sinif: 'dug', type: 'button', metin: 'Yeniden kontrol et', onclick: () => location.reload() }), hesap)));
  } else if (s.durum === 'iade_edildi' || s.durum === 'gecersiz') {
    kap.append(kart('', 'İade edildi', 'Ödemeniz iade edildi', h('p', { metin: 'Ödeme sırasında seçtiğiniz zaman başka bir kiralamayla dolduğu, ödeme süresi aşıldığı ya da bu tutar zaten ödendiği için ödemeniz otomatik olarak kartınıza iade edildi. Karta yansıma süresi bankanıza bağlıdır.' }), h('div', { sinif: 'dugmeler' }, sohbet, hesap)));
  } else if (s.durum === 'dogrulanamadi') {
    kap.append(kart('', 'Kontrol ediliyor', 'Ödemeniz kontrol ediliyor', h('p', { metin: 'Ödemenin ayrıntıları beklenenle eşleşmedi; ViraCheck kontrol edip size dönecek. Lütfen yeniden ödeme yapmayın.' }), h('div', { sinif: 'dugmeler' }, sohbet, hesap)));
  } else {
    kap.append(kart('', 'Ödeme tamamlanmadı', 'Ödeme tamamlanmadı', h('p', { metin: 'Kartınızdan çekim yapılmadı. Kart bilgilerinizi kontrol edip yeniden deneyebilirsiniz.' }), h('div', { sinif: 'dugmeler' }, sohbet ? h('a', { sinif: 'dug altin', href: sohbet.href, metin: 'Yeniden dene' }) : null, hesap)));
  }
}

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
