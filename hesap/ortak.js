// Hizmet veren paneli: ödenecek komisyon, mesajlar, bağlantıyla teklif, rezervasyonlar, rezervasyon bazında komisyonlar.
import { adres, bosalt, cagir, durumRozeti, girisKarti, h, hizmetZamani, islemDugmesi, kullanici, onayIste, tl, ustSerit, yukleniyor, zaman } from './uyg.js';
import { bugun, teklifFormu } from './teklif-formu.js';


async function ana() {
  const k = await kullanici();
  ustSerit(k);
  const kap = bosalt(document.getElementById('ana'));
  if (!k) return kap.append(girisKarti('Hizmet veren paneline girmek için giriş yapın.'));
  const yer = yukleniyor();
  kap.append(yer);
  const ben = await cagir('ben');
  if (!ben.ortakId) {
    yer.remove();
    return kap.append(h('section', { sinif: 'kart' }, h('h2', { metin: 'Bu hesap bir iş ortağına bağlı değil' }), h('p', { metin: 'İş ortağı olmak için bu hesabın e-posta adresini ViraCheck’e iletin; hesabınız panelden bağlanır ve ilanlarınız burada görünür.' })));
  }
  const v = await cagir('o.benim');
  yer.remove();
  const o = v.ortak;

  // Özet
  kap.append(
    h(
      'section',
      { sinif: 'kart koyu' },
      h('span', { sinif: 'etiket', metin: 'Hizmet veren' }),
      h('h1', { metin: o.ad }),
      h(
        'div',
        { sinif: 'izgara-3' },
        h('div', {}, h('span', { sinif: 'etiket', metin: 'Ödenecek komisyon' }), h('p', { sinif: 'tutar', id: 'komisyon-borc', metin: tl(v.komisyonToplam?.odenecek ?? 0) })),
        h('div', {}, h('span', { sinif: 'etiket', metin: 'Komisyon' }), h('p', { sinif: 'tutar', metin: `%${(o.komisyonBp / 100).toLocaleString('tr-TR')}` })),
        h('div', {}, h('span', { sinif: 'etiket', metin: 'Ödeme hesabı' }), h('p', { sinif: 'tutar', metin: o.ibanSon4 ? `••••${o.ibanSon4}` : '—' })),
      ),
      h('p', { sinif: 'kucuk', metin: `Komisyon, müşteri sözleşmeyi onayladığında o rezervasyon için yazılır. ViraCheck her rezervasyon için fatura keser; havalede açıklamaya iş ortağı numaranızı yazın: ${o.id}` }),
    ),
  );
  if (!o.dogrulandi) kap.append(h('p', { sinif: 'bildirim uyari', metin: 'Hesabınız henüz doğrulanmadı. Doğrulama tamamlanınca teklif oluşturabilirsiniz.' }));
  if (!o.aktif) kap.append(h('p', { sinif: 'bildirim uyari', metin: 'İlanınız şu an pasif; teklif oluşturamazsınız.' }));
  if (!v.hizmetler.length) kap.append(h('p', { sinif: 'bildirim uyari', metin: 'Henüz tanımlı bir tekneniz ya da hizmetiniz yok. ViraCheck ruhsat bilgilerini görüp ekleyince buradan teklif oluşturabilirsiniz.' }));

  // ---------------------------------------------------------- mesajlar
  kap.append(
    h(
      'section',
      { sinif: 'kart' },
      h('span', { sinif: 'etiket', metin: 'Müşteri mesajları' }),
      h('p', { metin: 'Müşteriler ilanınızdan size site üzerinden yazar. Anlaştığınızda teklifi sohbetin içinden gönderin; müşteri belgeyi orada onaylar.' }),
      h('div', { sinif: 'dugmeler' }, h('a', { sinif: 'dug altin', href: adres('/mesajlar'), metin: 'Mesajlara git' })),
    ),
  );

  // ---------------------------------------------------------- yeni teklif (bağlantıyla)
  const sonuc = h('div');
  const form = teklifFormu(o, v.hizmetler, {
    async olustu(s, veri) {
      bosalt(sonuc);
      const link = `${adres('/teklif')}#k=${s.kod}`;
      const kutu = h('input', { type: 'text', readonly: true, value: link });
      sonuc.append(
        h(
          'section',
          { sinif: 'kart' },
          h('span', { sinif: 'etiket', metin: 'Teklif hazır' }),
          h('p', { sinif: 'bildirim tamam', metin: `${veri.baslik} için teklif hazır (${s.gecerlilikSaat} saat geçerli). Bağlantı güvenlik için yalnızca şimdi gösterilir; kopyalayıp müşterinize iletin.` }),
          h('div', { sinif: 'baglanti' }, kutu, h('button', { sinif: 'dug', type: 'button', metin: 'Kopyala', onclick: async (e) => { try { await navigator.clipboard.writeText(link); e.target.textContent = 'Kopyalandı'; } catch { kutu.select(); } } })),
        ),
      );
      sonuc.scrollIntoView({ behavior: 'smooth', block: 'start' });
      listeYenile();
    },
  });
  const formKart = h(
    'details',
    { sinif: 'kart acilir' },
    h('summary', {}, h('span', { sinif: 'etiket', metin: 'Bağlantıyla teklif' }), h('h2', { metin: 'Site dışından gelen müşteriye teklif' })),
    h('p', { sinif: 'soluk', metin: 'Müşteriniz sizinle site üzerinden yazışmıyorsa teklifi burada oluşturup bağlantısını iletebilirsiniz. Mümkünse sohbetten teklif gönderin; yazışma ve belge aynı yerde kayıtlı kalır.' }),
    form.el,
  );
  kap.append(formKart, sonuc);

  // ---------------------------------------------------------- liste ve hareketler
  const listeKap = h('section', { sinif: 'kart' });
  const hareketKap = h('section', { sinif: 'kart' });
  kap.append(listeKap, hareketKap);

  function listeCiz(veri) {
    bosalt(listeKap).append(h('span', { sinif: 'etiket', metin: 'Teklifler ve rezervasyonlar' }));
    if (!veri.rezervasyonlar.length) return listeKap.append(h('p', { sinif: 'soluk', metin: 'Henüz teklif yok.' }));
    const govde = h('tbody');
    for (const r of veri.rezervasyonlar) {
      const islem = h('td', { sinif: 'sag' });
      if (r.durum === 'teklif') islem.append(islemDugmesi('Geri çek', 'cizgi', async (d) => { if (await onayIste(d, { soru: 'Teklif geri çekilsin mi?', aciklama: 'Müşteri bu teklifi artık onaylayamaz.', evet: 'Evet, geri çek', tehlike: true })) { await cagir('o.geriCek', { id: r.id }); listeYenile(); } }, listeKap));
      if (r.belgeKodu) islem.append(' ', h('a', { href: adres(`/belge#id=${encodeURIComponent(r.id)}`), metin: 'Belge' }));
      if (r.iade?.durum === 'talep') islem.append(' ', h('a', { sinif: 'dug altin', href: adres(`/belge#id=${encodeURIComponent(r.id)}`), metin: 'İade talebini yanıtla' }));
      if (r.iade?.durum === 'onaylandi') islem.append(' ', h('a', { href: adres(`/belge#id=${encodeURIComponent(r.id)}`), metin: 'İadeyi yaptım' }));
      if (r.iade?.belgeKodu) islem.append(' ', h('a', { href: adres(`/belge#id=${encodeURIComponent(r.id)}&tur=iade`), metin: 'İade belgesi' }));
      if ((r.durum === 'onaylandi' || r.durum === 'odeme_bildirildi') && !r.iade) islem.append(' ', islemDugmesi('Ödeme geldi', '', async () => { await cagir('o.odemeAlindi', { id: r.id }); listeYenile(); }, listeKap));
      if (r.durum === 'odeme_alindi' && r.teklif.tarih <= bugun()) islem.append(' ', islemDugmesi('Tamamlandı', 'cizgi', async () => { await cagir('o.tamamla', { id: r.id }); listeYenile(); }, listeKap));
      govde.append(
        h(
          'tr',
          {},
          h('td', {}, h('b', { metin: r.teklif.baslik }), h('br'), h('span', { sinif: 'soluk kucuk', metin: hizmetZamani(r.teklif) })),
          h('td', {}, durumRozeti(r)),
          h('td', { sinif: 'sag', metin: tl(r.teklif.fiyat) }),
          h('td', { sinif: 'sag', metin: tl(r.teklif.komisyon) }),
          islem,
        ),
      );
    }
    listeKap.append(h('div', { sinif: 'tablo-sar' }, h('table', { sinif: 'tablo' }, h('thead', {}, h('tr', {}, h('th', { metin: 'Hizmet' }), h('th', { metin: 'Durum' }), h('th', { sinif: 'sag', metin: 'Fiyat' }), h('th', { sinif: 'sag', metin: 'Komisyon' }), h('th'))), govde)));
  }
  function hareketCiz(veri) {
    bosalt(hareketKap).append(h('span', { sinif: 'etiket', metin: 'Komisyonlar' }));
    const liste = veri.komisyonlar ?? [];
    if (!liste.length) return hareketKap.append(h('p', { sinif: 'soluk', metin: 'Henüz onaylanmış rezervasyon yok.' }));
    const govde = h('tbody');
    for (const x of liste) {
      const durum = x.net === 0 ? 'İptal · komisyon yok' : x.odendi ? `Ödendi${x.faturaNo ? ` · fatura ${x.faturaNo}` : ''}` : 'Ödenecek';
      govde.append(h('tr', {}, h('td', { metin: x.baslik }), h('td', { metin: x.tarih ?? '' }), h('td', { sinif: 'sag', metin: tl(x.net) + (x.iade ? ` (iade −${tl(x.iade)})` : '') }), h('td', { metin: durum })));
    }
    hareketKap.append(h('div', { sinif: 'tablo-sar' }, h('table', { sinif: 'tablo' }, h('thead', {}, h('tr', {}, h('th', { metin: 'Rezervasyon' }), h('th', { metin: 'Tarih' }), h('th', { sinif: 'sag', metin: 'Komisyon' }), h('th', { metin: 'Durum' }))), govde)));
  }
  async function listeYenile() {
    const y = await cagir('o.benim');
    document.getElementById('komisyon-borc').textContent = tl(y.komisyonToplam?.odenecek ?? 0);
    listeCiz(y);
    hareketCiz(y);
  }
  listeCiz(v);
  hareketCiz(v);
}

ana().catch((e) => {
  const kap = bosalt(document.getElementById('ana'));
  kap.append(h('p', { sinif: 'bildirim hata', metin: e.message }));
});
