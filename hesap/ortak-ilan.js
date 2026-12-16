// Hizmet veren paneli → İlanlarım: yeni ilan ya da değişiklik talebi (fotoğraflarıyla) ve kapalı günler.
// Talep sitede hiçbir şeyi değiştirmez: ViraCheck inceler, diğer dillerdeki metinleri hazırlar ve yayına alır
// (functions/rezervasyon/index.js → o.ilanTalebi; panelde Rezervasyon → İlan talepleri).
// Kapalı günler hemen geçerlidir: ilanın takviminde dolu görünür, o güne kiralama yapılamaz.
import { SITE, bildirim, bosalt, cagir, h, onayIste, yukleniyor, zaman } from './uyg.js?v=d1f776d4bf';

const TUR_YAZI = { yat: 'Yat kiralama', organizasyon: 'Organizasyon', satis: 'Satılık yat' };
const DURUM = { yayinda: ['Yayında', 'yesil'], taslak: ['ViraCheck hazırlıyor', 'sari'], kaldirildi: ['Yayından kaldırıldı', 'gri'] };
const TALEP_DURUM = { bekliyor: ['İnceleniyor', 'sari'], uygulandi: ['Uygulandı', 'yesil'], reddedildi: ['Reddedildi', 'kirmizi'], geri_cekildi: ['Geri çekildi', 'gri'] };
const PARA = [['EUR', 'Euro (€)'], ['USD', 'Dolar ($)'], ['TRY', 'Türk lirası (₺)']];

/*
 * Form alanları (sunucudaki TALEP_ALANLARI ile aynı adlar; sınırlar sunucuda denetlenir).
 * t: metin | uzun | paragraf | satirlar | sayi | ondalik | tl | saatler | tip | para | evet
 */
const GRUPLAR = {
  yat: [
    ['Temel bilgiler', [['ad', 'Yatın adı', 'metin', { max: 60, ph: 'ör. Mavi Rüya' }], ['tip', 'Tip', 'tip'], ['ozet', 'Kısa tanıtım', 'uzun', { max: 300, ipucu: 'Liste sayfasında görünen bir iki cümle.' }]]],
    ['Özellikler', [['uzunluk', 'Boy (m)', 'ondalik'], ['yil', 'Yapım yılı', 'sayi'], ['kapasite', 'Ruhsatlı kapasite (kişi)', 'sayi'], ['kabin', 'Kabin', 'sayi'], ['wc', 'Tuvalet', 'sayi'], ['murettebat', 'Mürettebat', 'metin', { max: 60, ph: 'ör. Kaptan ve bir tayfa' }]]],
    ['Kalkış', [['iskele', 'Kalkış iskelesi', 'metin', { max: 60, ph: 'ör. Kuruçeşme' }], ['iskeleAdres', 'İskele adresi', 'metin', { max: 160, ipucu: 'Müşteriye onaydan sonra e-postayla gider.' }]]],
    ['Fiyat ve saatler', [['saatlik', 'Saatlik fiyat (₺)', 'tl'], ['minSaat', 'En az kiralama (saat)', 'sayi'], ['kalkis', 'Kalkış saatleri', 'saatler', { ph: '10:00, 14:00, 18:00' }]]],
    ['Tanıtım', [['aciklama', 'Açıklama', 'paragraf', { ipucu: 'Paragrafları boş bir satırla ayırın. En çok 6 paragraf.' }], ['dahil', 'Fiyata dahil olanlar', 'satirlar', { ipucu: 'Her satıra bir madde.' }], ['kurallar', 'Teknedeki kurallar', 'satirlar', { ipucu: 'Her satıra bir madde.' }], ['sahipAd', 'Sayfada görünecek adınız', 'metin', { max: 40, ph: 'ör. Kaptan Deniz' }]]],
  ],
  organizasyon: [
    ['Temel bilgiler', [['ad', 'Organizasyonun adı', 'metin', { max: 60, ph: 'ör. Gün Batımında Evlilik Teklifi' }], ['ozet', 'Kısa tanıtım', 'uzun', { max: 300 }]]],
    ['Fiyat ve kapsam', [['fiyat', 'Fiyat (₺)', 'tl'], ['sure', 'Önerilen süre', 'metin', { max: 30, ph: 'ör. 3 saat' }], ['zaman', 'En güzel zaman', 'metin', { max: 30, ph: 'ör. Gün batımı' }], ['ekip', 'Teknede kalan ekip', 'metin', { max: 40, ph: 'ör. Fotoğrafçı ve organizatör' }], ['minKisi', 'En az kişi', 'sayi'], ['maxKisi', 'En çok kişi', 'sayi'], ['kalkis', 'Başlangıç saatleri', 'saatler', { ph: '17:30, 19:00' }]]],
    ['Tanıtım', [['aciklama', 'Açıklama', 'paragraf', { ipucu: 'Paragrafları boş bir satırla ayırın. En çok 6 paragraf.' }], ['dahil', 'Fiyata dahil olanlar', 'satirlar', { ipucu: 'Her satıra bir madde.' }], ['kurallar', 'Kurallar', 'satirlar', { ipucu: 'Her satıra bir madde.' }], ['organizatorAd', 'Sayfada görünecek adınız', 'metin', { max: 40 }]]],
  ],
  satis: [
    ['Temel bilgiler', [['ad', 'İlan başlığı', 'metin', { max: 60, ph: 'ör. Azimut 55 Fly' }], ['tip', 'Tip', 'tip'], ['ozet', 'Kısa tanıtım', 'uzun', { max: 300 }]]],
    ['Yat', [['marka', 'Marka', 'metin', { max: 60 }], ['model', 'Model', 'metin', { max: 60 }], ['yil', 'Yapım yılı', 'sayi'], ['uzunluk', 'Boy (m)', 'ondalik'], ['genislik', 'En (m)', 'ondalik'], ['motor', 'Motor', 'metin', { max: 100, ph: 'ör. 2 × Volvo IPS 950' }], ['motorSaati', 'Motor saati', 'sayi'], ['kabin', 'Kabin', 'sayi'], ['yatak', 'Yatak', 'sayi'], ['banyo', 'Banyo', 'sayi'], ['kapasite', 'Yolcu kapasitesi', 'sayi'], ['konum', 'Bulunduğu yer', 'metin', { max: 80, ph: 'ör. Göcek' }], ['bayrak', 'Bayrak', 'metin', { max: 40 }]]],
    ['Fiyat', [['fiyat', 'Satış fiyatı', 'tl'], ['para', 'Para birimi', 'para'], ['fiyatSor', 'Fiyatı sayfada göstermeyin (“Fiyat sorunuz”)', 'evet']]],
    ['Tanıtım', [['aciklama', 'Açıklama', 'paragraf', { ipucu: 'Paragrafları boş bir satırla ayırın.' }], ['dahil', 'Satışa dahil ekipman', 'satirlar', { ipucu: 'Her satıra bir madde.' }], ['kurallar', 'Notlar', 'satirlar', { ipucu: 'Her satıra bir madde.' }]]],
  ],
};

const metinDeger = (t, v) => {
  if (v == null) return '';
  if (t === 'paragraf') return (v ?? []).join('\n\n');
  if (t === 'satirlar') return (v ?? []).join('\n');
  if (t === 'saatler') return (v ?? []).join(', ');
  if (t === 'tl') return Number(v).toLocaleString('tr-TR');
  if (t === 'ondalik') return String(v).replace('.', ',');
  return String(v);
};

export function ilanlarimKur(kap) {
  const ust = h('div', { sinif: 'perf-bas' }, h('span', { sinif: 'etiket', metin: 'İlanlarım' }));
  const yeniDug = h('button', { sinif: 'dug cizgi', type: 'button', metin: 'Yeni ilan gönder' });
  ust.append(yeniDug);
  const aciklama = h('p', { sinif: 'soluk kucuk', metin: 'Yeni ilanınızı ya da ilanınızdaki değişikliği buradan gönderin. ViraCheck inceler, diğer dillerdeki metinleri hazırlar ve yayına alır; yayına girene kadar sitedeki ilanınız değişmez. Kapalı günleriniz ise hemen geçerli olur.' });
  const formKap = h('div');
  const liste = h('div');
  kap.append(ust, aciklama, formKap, liste);
  let veri = null;

  yeniDug.addEventListener('click', () => formAc({ yeni: true }));

  async function yukle(mesaj) {
    bosalt(liste).append(yukleniyor());
    try {
      veri = await cagir('o.ilanlarim');
      ciz();
      if (mesaj) bildirim(liste, mesaj, 'tamam');
    } catch (e) {
      bosalt(liste).append(h('p', { sinif: 'bildirim hata', metin: e.message }));
    }
  }

  function ciz() {
    bosalt(liste);
    if (!veri.ilanlar.length) liste.append(h('p', { sinif: 'soluk', metin: 'Henüz ilanınız yok. “Yeni ilan gönder” ile ilk ilanınızı gönderin.' }));
    for (const i of veri.ilanlar) {
      const d = DURUM[i.durum] ?? [i.durum, 'gri'];
      const takvimYer = h('div');
      const bekleyen = i.bekleyenTalep && veri.talepler.find((t) => t.id === i.bekleyenTalep);
      liste.append(
        h(
          'div',
          { sinif: 'ilan-satir' },
          h('div', { sinif: 'ilan-satir-bas' },
            h('div', {}, h('b', { metin: i.ad }), h('span', { sinif: 'soluk kucuk', metin: ` · ${TUR_YAZI[i.tur] ?? i.tur}` })),
            h('div', { sinif: 'ilan-rozetler' }, h('span', { sinif: `rozet ${d[1]}`, metin: d[0] }), bekleyen ? h('span', { sinif: 'rozet sari', metin: 'Değişiklik inceleniyor' }) : null)),
          h('div', { sinif: 'dugmeler' },
            i.adres ? h('a', { href: i.adres, target: '_blank', rel: 'noopener', metin: 'Sitede gör ↗' }) : null,
            i.form ? h('button', { sinif: 'dug cizgi kucuk-dug', type: 'button', metin: bekleyen ? 'Değişikliği düzenle' : 'Değişiklik iste', onclick: () => (bekleyen ? talepDuzenle(bekleyen.id) : formAc({ ilan: i })) }) : null,
            i.hizmetId && i.tur !== 'satis' ? h('button', { sinif: 'dug cizgi kucuk-dug', type: 'button', metin: 'Kapalı günler', 'aria-expanded': 'false', onclick: (e) => takvimAc(i, takvimYer, e.currentTarget) }) : null),
          takvimYer,
        ),
      );
    }
    const talepler = veri.talepler.filter((t) => t.durum !== 'uygulandi' || Date.now() - (t.karar ?? 0) < 30 * 86400_000);
    if (!talepler.length) return;
    const govde = h('tbody');
    for (const t of talepler) {
      const d = TALEP_DURUM[t.durum] ?? [t.durum, 'gri'];
      const islem = h('td', { sinif: 'sag' });
      if (t.durum === 'bekliyor') {
        islem.append(h('button', { sinif: 'bag-dug', type: 'button', metin: 'Düzenle', onclick: () => talepDuzenle(t.id) }), ' ');
        const geri = h('button', { sinif: 'bag-dug', type: 'button', metin: 'Geri çek' });
        geri.addEventListener('click', async () => {
          if (!(await onayIste(geri, { soru: 'Talep geri çekilsin mi?', aciklama: 'ViraCheck bu talebi incelemez. Dilediğinizde yeniden gönderebilirsiniz.', evet: 'Geri çek', tehlike: true }))) return;
          try {
            await cagir('o.ilanTalebiGeriCek', { id: t.id });
            yukle('Talep geri çekildi.');
          } catch (e) {
            bildirim(liste, e.message, 'hata');
          }
        });
        islem.append(geri);
      }
      govde.append(
        h(
          'tr',
          {},
          h('td', {}, h('b', { metin: t.ilanAd }), h('br'), h('span', { sinif: 'soluk kucuk', metin: t.ilanId ? (t.yalnizFiyat ? 'Fiyat değişikliği' : `Değişiklik: ${t.degisenYazi.join(', ')}`) : `Yeni ilan · ${TUR_YAZI[t.tur] ?? t.tur}` })),
          h('td', { metin: zaman(t.guncelleme ?? t.olusturma) }),
          h('td', {}, h('span', { sinif: `rozet ${d[1]}`, metin: d[0] }), t.cevap ? h('p', { sinif: 'kucuk talep-cevap', metin: t.cevap }) : null),
          islem,
        ),
      );
    }
    liste.append(
      h('p', { sinif: 'ilan-alt-baslik', metin: 'Gönderdikleriniz' }),
      h('div', { sinif: 'tablo-sar' }, h('table', { sinif: 'tablo' }, h('thead', {}, h('tr', {}, h('th', { metin: 'Talep' }), h('th', { metin: 'Tarih' }), h('th', { metin: 'Durum' }), h('th'))), govde)),
    );
  }

  async function talepDuzenle(id) {
    try {
      const t = await cagir('o.ilanTalebiGetir', { id });
      const ilan = t.ilanId ? veri.ilanlar.find((i) => i.id === t.ilanId) : null;
      formAc({ ilan, talep: t, yeni: !t.ilanId });
    } catch (e) {
      bildirim(liste, e.message, 'hata');
    }
  }

  // ------------------------------------------------------------ form
  function formAc({ ilan = null, talep = null, yeni = false }) {
    bosalt(formKap);
    let tur = talep?.tur ?? ilan?.tur ?? 'yat';
    const baslangic = talep?.form ?? ilan?.form ?? {};
    const fotolar = [...(baslangic.fotolar ?? [])];
    const kucukler = {};
    const kart = h('div', { sinif: 'ilan-form' });
    const hataYer = h('div');
    const alanKap = h('div');
    const fotoKap = h('div', { sinif: 'foto-izgara' });
    const not = h('textarea', { rows: '3', maxlength: '500', placeholder: 'ör. Kış aylarında yalnızca hafta sonu çalışıyoruz.' });
    if (talep?.not) not.value = talep.not;
    const turSec = yeni && !talep
      ? h('div', { sinif: 'perf-secim tur-secim', role: 'group', 'aria-label': 'İlan türü' }, ...Object.entries(TUR_YAZI).map(([k, y]) => h('button', { type: 'button', 'data-tur': k, 'aria-pressed': String(k === tur), metin: y, onclick: () => { tur = k; turSec.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tur === k))); alanlariCiz({}); } })))
      : null;

    kart.append(...[
      h('div', { sinif: 'ilan-form-bas' },
        h('h3', { metin: ilan ? `${ilan.ad} · değişiklik` : talep ? `${talep.ilanAd} · yeni ilan` : 'Yeni ilan' }),
        h('button', { sinif: 'bag-dug', type: 'button', metin: 'Kapat', onclick: () => bosalt(formKap) })),
      ilan ? h('p', { sinif: 'soluk kucuk', metin: 'Yalnızca değiştirmek istediğiniz alanları düzenleyin. Fiyat değişikliği de ViraCheck onayıyla yayına girer; genellikle aynı gün.' }) : null,
      turSec,
      hataYer,
      alanKap,
      h('p', { sinif: 'ilan-alt-baslik', metin: 'Fotoğraflar' }),
      h('p', { sinif: 'soluk kucuk', metin: 'En az 5, en çok 20 fotoğraf. 4:3 oranında kırpılır; ilk fotoğraf kapak olur. Fotoğraflarda telefon numarası, logo ya da yazı olmamalı.' }),
      fotoKap,
      h('label', { sinif: 'alan' }, h('span', { metin: 'ViraCheck’e not (isteğe bağlı)' }), not),
      h('div', { sinif: 'dugmeler' }, gonderDug(), h('button', { sinif: 'dug cizgi', type: 'button', metin: 'Vazgeç', onclick: () => bosalt(formKap) })),
    ].filter(Boolean));
    formKap.append(kart);
    alanlariCiz(baslangic);
    fotolariCiz();
    kart.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const idler = fotolar.filter((f) => /^[a-f0-9]{24}$/.test(f));
    if (idler.length) cagir('o.fotoKucukleri', { idler }).then((j) => { Object.assign(kucukler, j.kucukler); fotolariCiz(); }).catch(() => {});

    function alanlariCiz(deger) {
      bosalt(alanKap);
      for (const [baslik, alanlar] of GRUPLAR[tur]) {
        const izgara = h('div', { sinif: 'izgara-2' });
        for (const [ad, etiket, t, o = {}] of alanlar) {
          let girdi;
          const v = deger[ad];
          if (t === 'uzun' || t === 'paragraf' || t === 'satirlar') girdi = h('textarea', { rows: t === 'paragraf' ? '7' : t === 'uzun' ? '3' : '4', ...(o.max ? { maxlength: String(o.max) } : {}) });
          else if (t === 'tip') girdi = h('select', {}, ...Object.entries(veri.yatTipleri).map(([k, y]) => h('option', { value: k, metin: y })));
          else if (t === 'para') girdi = h('select', {}, ...PARA.map(([k, y]) => h('option', { value: k, metin: y })));
          else if (t === 'evet') girdi = h('input', { type: 'checkbox' });
          else girdi = h('input', { type: 'text', ...(o.max ? { maxlength: String(o.max) } : {}), ...(['sayi', 'ondalik', 'tl'].includes(t) ? { inputmode: t === 'ondalik' ? 'decimal' : 'numeric' } : {}) });
          girdi.dataset.ad = ad;
          girdi.dataset.t = t;
          if (o.ph) girdi.placeholder = o.ph;
          if (t === 'evet') girdi.checked = v === true;
          else if (v != null) girdi.value = metinDeger(t, v);
          const genis = ['uzun', 'paragraf', 'satirlar'].includes(t) || ad === 'iskeleAdres';
          izgara.append(t === 'evet'
            ? h('label', { sinif: 'onay-kutu genis-alan' }, girdi, h('span', { metin: etiket }))
            : h('label', { sinif: `alan${genis ? ' genis-alan' : ''}` }, h('span', { metin: etiket }), girdi, o.ipucu ? h('small', { metin: o.ipucu }) : null));
        }
        alanKap.append(h('p', { sinif: 'ilan-alt-baslik', metin: baslik }), izgara);
      }
    }

    function formTopla() {
      const f = {};
      alanKap.querySelectorAll('[data-ad]').forEach((el) => {
        const t = el.dataset.t;
        if (t === 'evet') f[el.dataset.ad] = el.checked;
        else if (t === 'tl') f[el.dataset.ad] = el.value.replace(/[.\s₺€$]/g, '');
        else f[el.dataset.ad] = el.value;
      });
      f.fotolar = fotolar.slice();
      return f;
    }

    function fotolariCiz() {
      bosalt(fotoKap);
      fotolar.forEach((k, n) => {
        const src = kucukler[k] ?? (/^img\//.test(k) ? `${SITE}/${k}.jpg` : null);
        fotoKap.append(
          h('div', { sinif: 'foto-kutu' },
            src ? h('img', { src, alt: `Fotoğraf ${n + 1}` }) : h('span', { sinif: 'foto-bos', metin: '…' }),
            n === 0 ? h('span', { sinif: 'foto-kapak', metin: 'Kapak' }) : null,
            h('div', { sinif: 'foto-dug' },
              h('button', { type: 'button', 'aria-label': 'Öne al', metin: '←', disabled: n === 0, onclick: () => { [fotolar[n - 1], fotolar[n]] = [fotolar[n], fotolar[n - 1]]; fotolariCiz(); } }),
              h('button', { type: 'button', 'aria-label': 'Sona al', metin: '→', disabled: n === fotolar.length - 1, onclick: () => { [fotolar[n + 1], fotolar[n]] = [fotolar[n], fotolar[n + 1]]; fotolariCiz(); } }),
              h('button', { type: 'button', 'aria-label': 'Kaldır', metin: '×', onclick: () => { fotolar.splice(n, 1); fotolariCiz(); } }))),
        );
      });
      if (fotolar.length < 20) {
        const sec = h('input', { type: 'file', accept: 'image/jpeg,image/png,image/webp,image/heic', multiple: true, hidden: true });
        const durum = h('small', { metin: 'JPEG, PNG ya da WebP' });
        sec.addEventListener('change', async () => {
          const dosyalar = [...sec.files].slice(0, 20 - fotolar.length);
          let n = 0;
          for (const d of dosyalar) {
            durum.textContent = `Yükleniyor ${++n}/${dosyalar.length}…`;
            try {
              const j = await cagir('o.ilanFoto', await resimHazirla(d));
              if (!fotolar.includes(j.id)) fotolar.push(j.id);
              kucukler[j.id] = j.kucuk;
            } catch (e) {
              bildirim(hataYer, `${d.name}: ${e.message}`, 'hata');
            }
          }
          fotolariCiz();
        });
        fotoKap.append(h('label', { sinif: 'foto-kutu foto-ekle' }, sec, h('b', { metin: '+ Fotoğraf ekle' }), durum));
      }
    }

    function gonderDug() {
      const d = h('button', { sinif: 'dug altin', type: 'button', metin: ilan ? 'Değişikliği gönder' : 'İlanı gönder' });
      d.addEventListener('click', async () => {
        bosalt(hataYer);
        d.disabled = true;
        try {
          const r = await cagir('o.ilanTalebi', { ilanId: ilan?.id ?? null, tur, talepId: talep?.id ?? null, form: formTopla(), not: not.value });
          bosalt(formKap);
          await yukle(ilan ? `Değişiklik talebiniz ViraCheck’e iletildi (${r.degisen.join(', ')}). Onaylanınca sitede güncellenir.` : 'İlanınız ViraCheck’e iletildi. İnceleyip diğer dillerdeki metinleri hazırladıktan sonra yayına alacağız.');
          kap.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (e) {
          bildirim(hataYer, e.message, 'hata');
          hataYer.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } finally {
          d.disabled = false;
        }
      });
      return d;
    }
  }

  // ------------------------------------------------------------ kapalı günler
  function takvimAc(ilan, yer, dug) {
    if (yer.firstChild) {
      bosalt(yer);
      dug.setAttribute('aria-expanded', 'false');
      return;
    }
    dug.setAttribute('aria-expanded', 'true');
    const kapali = new Set(ilan.kapali ?? []);
    const bugun = new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);
    let ay = new Date(`${bugun.slice(0, 7)}-01T12:00:00Z`);
    const kutu = h('div', { sinif: 'takvim-kutu' });
    const sayac = h('span', { sinif: 'soluk kucuk' });
    const kaydet = h('button', { sinif: 'dug altin', type: 'button', metin: 'Kaydet' });
    const sonuc = h('div');
    kaydet.addEventListener('click', async () => {
      kaydet.disabled = true;
      bosalt(sonuc);
      try {
        const j = await cagir('o.kapaliGunler', { hizmetId: ilan.hizmetId, gunler: [...kapali] });
        ilan.kapali = j.kapali;
        bildirim(sonuc, j.kapali.length ? `${j.kapali.length} gün kapalı. Müşteriler bu günleri takvimde dolu görür.` : 'Kapalı gün yok; bütün günler kiralanabilir.', 'tamam');
      } catch (e) {
        bildirim(sonuc, e.message, 'hata');
      } finally {
        kaydet.disabled = false;
      }
    });
    function ciz() {
      bosalt(kutu);
      const yil = ay.getUTCFullYear();
      const a = ay.getUTCMonth();
      const ilkGun = (new Date(Date.UTC(yil, a, 1)).getUTCDay() + 6) % 7;
      const gunSayi = new Date(Date.UTC(yil, a + 1, 0)).getUTCDate();
      const izgara = h('div', { sinif: 'takvim', role: 'grid' }, ...['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((g) => h('span', { sinif: 'takvim-gun-ad', metin: g })));
      for (let i = 0; i < ilkGun; i++) izgara.append(h('span'));
      for (let g = 1; g <= gunSayi; g++) {
        const k = `${yil}-${String(a + 1).padStart(2, '0')}-${String(g).padStart(2, '0')}`;
        const gecmis = k < bugun;
        const b = h('button', { type: 'button', sinif: `takvim-gun${kapali.has(k) ? ' kapali' : ''}`, metin: String(g), disabled: gecmis, 'aria-pressed': String(kapali.has(k)), 'aria-label': `${new Date(`${k}T12:00:00Z`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}${kapali.has(k) ? ', kapalı' : ''}` });
        b.addEventListener('click', () => { if (kapali.has(k)) kapali.delete(k); else kapali.add(k); ciz(); });
        izgara.append(b);
      }
      const ilkAy = ay.toISOString().slice(0, 7) <= bugun.slice(0, 7);
      kutu.append(
        h('div', { sinif: 'takvim-ust' },
          h('button', { type: 'button', sinif: 'bag-dug', metin: '‹ Önceki', disabled: ilkAy, onclick: () => { ay = new Date(Date.UTC(yil, a - 1, 1, 12)); ciz(); } }),
          h('b', { metin: ay.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' }) }),
          h('button', { type: 'button', sinif: 'bag-dug', metin: 'Sonraki ›', onclick: () => { ay = new Date(Date.UTC(yil, a + 1, 1, 12)); ciz(); } })),
        izgara,
      );
      sayac.textContent = kapali.size ? `${kapali.size} gün kapalı işaretli` : 'Kapalı gün yok';
    }
    ciz();
    yer.append(h('div', { sinif: 'takvim-alan' },
      h('p', { sinif: 'soluk kucuk', metin: `${ilan.tur === 'yat' ? 'Yatın çalışmadığı ya da başka yerden dolu olduğu' : 'Hizmet vermediğiniz'} günlere dokunun. Kaydedince hemen geçerli olur: müşteriler bu günleri takvimde dolu görür ve kiralayamaz.` }),
      kutu, h('div', { sinif: 'dugmeler takvim-alt' }, kaydet, sayac), sonuc));
  }

  yukle();
  return { yeniIlan: () => formAc({ yeni: true }) };
}

/** Fotoğrafı 4:3 kırpar; 1600 px JPEG + WebP ve 480 px küçük üretir (yönetici panelindeki yüklemeyle aynı biçim). */
async function resimHazirla(dosya) {
  const bmp = await createImageBitmap(dosya);
  const oran = 4 / 3;
  let [sx, sy, sw, sh] = [0, 0, bmp.width, bmp.height];
  if (sw / sh > oran) { sx = (sw - sh * oran) / 2; sw = sh * oran; } else { sy = (sh - sw / oran) / 2; sh = sw / oran; }
  if (sw < 640) throw new Error('Fotoğraf çok küçük; en az 800 piksel genişliğinde bir fotoğraf seçin.');
  const ciz = (g) => {
    const c = document.createElement('canvas');
    c.width = g;
    c.height = Math.round(g / oran);
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(bmp, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c;
  };
  const blob = (c, tur, k) => new Promise((coz) => c.toBlob(coz, tur, k));
  const sinirli = async (c, tur, sinir) => {
    let k = 0.84;
    let b = await blob(c, tur, k);
    while (b && b.size > sinir && k > 0.45) { k -= 0.08; b = await blob(c, tur, k); }
    return b;
  };
  const b64 = (b) => new Promise((coz, red) => { const r = new FileReader(); r.onload = () => coz(String(r.result).split(',')[1]); r.onerror = red; r.readAsDataURL(b); });
  const buyuk = ciz(Math.max(800, Math.min(1600, Math.round(sw))));
  const kucuk = ciz(480);
  const [jpg, webp, kw] = await Promise.all([sinirli(buyuk, 'image/jpeg', 600_000), sinirli(buyuk, 'image/webp', 520_000), sinirli(kucuk, 'image/webp', 60_000)]);
  const webpOk = webp?.type === 'image/webp';
  const kucukOk = kw?.type === 'image/webp';
  return {
    jpg: await b64(jpg),
    webp: webpOk ? await b64(webp) : null,
    kucuk: await b64(kucukOk ? kw : await sinirli(kucuk, 'image/jpeg', 60_000)),
    kucukTur: kucukOk ? 'webp' : 'jpg',
    genislik: buyuk.width,
    yukseklik: buyuk.height,
  };
}
