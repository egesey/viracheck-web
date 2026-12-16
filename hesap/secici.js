// Formlarda tarayıcının kendi seçim kutusu, takvimi ve saat seçicisi yerine sitenin bileşenleri.
// Her bileşen bir <div class="sc"> döndürür ve form denetimi gibi davranır: .value okunur/yazılır,
// .disabled, değişince 'change' (ve 'input') olayı yayılır. Böylece formlar <select>/<input> yerine
// doğrudan bunları kullanır.
import { h } from './uyg.js?v=d1f776d4bf';

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const iki = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
const tarihDen = (s) => { const [y, a, g] = s.split('-').map(Number); return new Date(y, a - 1, g); };
const istanbulBugun = () => new Date(Date.now() + 3 * 3600_000).toISOString().slice(0, 10);

const SVG = {
  ok: '<path d="m6 9 6 6 6-6"/>',
  takvim: '<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  saat: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  tik: '<path d="m5 12 4.5 4.5L19 7"/>',
  kilit: '<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  sol: '<path d="m15 6-6 6 6 6"/>',
  sag: '<path d="m9 6 6 6-6 6"/>',
};
function ikon(ad, sinif = 'sc-ik') {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('class', sinif);
  const t = document.createElement('template');
  t.innerHTML = `<svg xmlns="${ns}">${SVG[ad]}</svg>`;
  s.append(...t.content.firstElementChild.childNodes);
  return s;
}

// Aynı anda yalnız bir açılır panel; dışarı tıklayınca ya da Esc ile kapanır.
let acik = null;
document.addEventListener('pointerdown', (e) => { if (acik && !acik.kap.contains(e.target)) acik.kapat(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && acik) { const a = acik; a.kapat(); a.dug.focus(); } });

/** Ortak iskelet: tetik düğmesi + açılır panel. */
function iskelet(tur, { ikonAd, bos = 'Seçin' } = {}) {
  const yazi = h('span', { sinif: 'sc-yazi' });
  const ust = h('small', { sinif: 'sc-ust', hidden: true });
  const dug = h('button', { type: 'button', sinif: 'sc-dug', 'aria-haspopup': 'dialog', 'aria-expanded': 'false' },
    ikonAd ? ikon(ikonAd) : null, h('span', { sinif: 'sc-metin' }, ust, yazi), ikon('ok', 'sc-ik sc-ok'));
  const panel = h('div', { sinif: `sc-panel sc-${tur}`, hidden: true });
  const kap = h('div', { sinif: `sc sc-tur-${tur}` }, dug, panel);
  const durum = {
    kap, dug, panel, yazi, ust, bos,
    acikMi: () => !panel.hidden,
    ac() {
      if (kap.classList.contains('kilitli') || dug.disabled) return;
      if (acik && acik !== durum) acik.kapat();
      durum.ciz?.();
      panel.hidden = false;
      kap.classList.add('acik');
      dug.setAttribute('aria-expanded', 'true');
      acik = durum;
      // Kaydırılan kapta panel görünür alana gelsin.
      requestAnimationFrame(() => panel.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
      durum.odakla?.();
    },
    kapat() {
      panel.hidden = true;
      kap.classList.remove('acik');
      dug.setAttribute('aria-expanded', 'false');
      if (acik === durum) acik = null;
    },
    goster(metin, ustMetin = '') {
      yazi.textContent = metin || bos;
      kap.classList.toggle('bos', !metin);
      ust.textContent = ustMetin;
      ust.hidden = !ustMetin;
    },
    yay() {
      kap.dispatchEvent(new Event('input', { bubbles: true }));
      kap.dispatchEvent(new Event('change', { bubbles: true }));
    },
  };
  dug.addEventListener('click', () => (durum.acikMi() ? durum.kapat() : durum.ac()));
  Object.defineProperty(kap, 'disabled', {
    get: () => dug.disabled,
    set: (v) => { dug.disabled = !!v; kap.classList.toggle('pasif', !!v); },
  });
  kap.etiketle = (etiket) => dug.setAttribute('aria-label', etiket);
  return durum;
}

/**
 * Açılır seçim listesi.
 * @param secenekler [{ value, yazi, aciklama? }]
 * @param ayar { value?, kilitli?: true → tek seçenek, ok yok, kilit simgesiyle sabit alan; kilitNotu? }
 */
export function secim(secenekler, ayar = {}) {
  const d = iskelet('liste');
  const { kap, panel } = d;
  panel.setAttribute('role', 'listbox');
  d.dug.setAttribute('aria-haspopup', 'listbox');
  let deger = ayar.value ?? secenekler[0]?.value ?? '';
  const sec = (v, yay = true) => {
    deger = v;
    const s = secenekler.find((x) => x.value === v);
    d.goster(s?.yazi ?? '', '');
    kap.title = s?.aciklama ?? '';
    if (yay) d.yay();
  };
  d.ciz = () => {
    panel.replaceChildren(...secenekler.map((s) => {
      const b = h('button', { type: 'button', role: 'option', sinif: 'sc-secenek', 'aria-selected': String(s.value === deger) },
        h('span', { sinif: 'sc-secenek-yazi' }, h('b', { metin: s.yazi }), s.aciklama ? h('small', { metin: s.aciklama }) : null),
        ikon('tik', 'sc-ik sc-tik'));
      b.addEventListener('click', () => { sec(s.value); d.kapat(); d.dug.focus(); });
      return b;
    }));
  };
  d.odakla = () => (panel.querySelector('[aria-selected="true"]') ?? panel.firstElementChild)?.focus({ preventScroll: true });
  panel.addEventListener('keydown', (e) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const l = [...panel.children];
    const i = l.indexOf(document.activeElement);
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? l.length - 1 : Math.max(0, Math.min(l.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
    l[j]?.focus();
  });
  d.dug.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' && !d.acikMi()) { e.preventDefault(); d.ac(); } });
  if (ayar.kilitli) {
    kap.classList.add('kilitli');
    d.dug.querySelector('.sc-ok').replaceWith(ikon('kilit', 'sc-ik sc-kilit'));
    d.dug.removeAttribute('aria-haspopup');
    d.dug.setAttribute('aria-disabled', 'true');
    if (ayar.kilitNotu) d.dug.title = ayar.kilitNotu;
  }
  Object.defineProperty(kap, 'value', { get: () => deger, set: (v) => sec(String(v), false) });
  sec(deger, false);
  return kap;
}

/**
 * Takvim. Değer 'YYYY-AA-GG' ya da ''. min değiştirilebilir (ör. çıkış günü girişten sonra).
 */
export function tarihSec(ayar = {}) {
  const d = iskelet('takvim', { ikonAd: 'takvim', bos: ayar.bos ?? 'Tarih seçin' });
  const { kap, panel } = d;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Takvim');
  let deger = '';
  let min = ayar.min ?? '';
  let ay = null;
  const yaz = () => {
    if (!deger) return d.goster('');
    const t = tarihDen(deger);
    d.goster(`${t.getDate()} ${AYLAR[t.getMonth()]} ${t.getFullYear()}`, GUNLER[t.getDay()]);
  };
  const sec = (v, yay = true) => { deger = v; yaz(); if (yay) d.yay(); };

  const ayYazi = h('b', { sinif: 'sc-ay' });
  const geri = h('button', { type: 'button', sinif: 'sc-ok-dug', 'aria-label': 'Önceki ay' }, ikon('sol'));
  const ileri = h('button', { type: 'button', sinif: 'sc-ok-dug', 'aria-label': 'Sonraki ay' }, ikon('sag'));
  const izgara = h('div', { sinif: 'sc-izgara' });
  const bugunDug = h('button', { type: 'button', sinif: 'sc-alt-dug', metin: 'Bugün' });
  const temizle = h('button', { type: 'button', sinif: 'sc-alt-dug soluk', metin: 'Temizle', hidden: !ayar.temizlenir });
  panel.append(
    h('div', { sinif: 'sc-tk-bas' }, geri, ayYazi, ileri),
    h('div', { sinif: 'sc-gunler', 'aria-hidden': 'true' }, ...['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pz'].map((g, i) => h('span', { sinif: i > 4 ? 'hs' : '', metin: g }))),
    izgara,
    h('div', { sinif: 'sc-tk-alt' }, temizle, bugunDug),
  );
  d.ciz = () => {
    const bugun = istanbulBugun();
    if (!ay) { const b = tarihDen(deger || (min > bugun ? min : bugun)); ay = new Date(b.getFullYear(), b.getMonth(), 1); }
    ayYazi.textContent = `${AYLAR[ay.getMonth()]} ${ay.getFullYear()}`;
    const ilk = new Date(ay.getFullYear(), ay.getMonth(), 1);
    const son = new Date(ay.getFullYear(), ay.getMonth() + 1, 0);
    geri.disabled = !!min && iso(new Date(ay.getFullYear(), ay.getMonth(), 0)) < min;
    const hucreler = [];
    for (let i = 0; i < (ilk.getDay() + 6) % 7; i++) hucreler.push(h('span'));
    for (let g = 1; g <= son.getDate(); g++) {
      const t = new Date(ay.getFullYear(), ay.getMonth(), g);
      const k = iso(t);
      const b = h('button', { type: 'button', sinif: [((t.getDay() + 6) % 7 > 4) && 'hs', k === bugun && 'bugun'].filter(Boolean).join(' '),
        'data-g': k, 'aria-label': `${g} ${AYLAR[t.getMonth()]} ${t.getFullYear()}, ${GUNLER[t.getDay()]}`, 'aria-pressed': String(k === deger), metin: String(g) });
      if (min && k < min) b.disabled = true;
      hucreler.push(b);
    }
    izgara.replaceChildren(...hucreler);
    bugunDug.disabled = !!min && bugun < min;
  };
  d.odakla = () => (izgara.querySelector('[aria-pressed="true"]') ?? izgara.querySelector('.bugun:not([disabled])') ?? izgara.querySelector('button:not([disabled])'))?.focus({ preventScroll: true });
  geri.addEventListener('click', () => { ay = new Date(ay.getFullYear(), ay.getMonth() - 1, 1); d.ciz(); });
  ileri.addEventListener('click', () => { ay = new Date(ay.getFullYear(), ay.getMonth() + 1, 1); d.ciz(); });
  izgara.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-g]');
    if (!b || b.disabled) return;
    sec(b.dataset.g);
    d.ciz();
    setTimeout(() => { d.kapat(); d.dug.focus(); }, 140);
  });
  izgara.addEventListener('keydown', (e) => {
    const adim = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!adim || !e.target.dataset?.g) return;
    e.preventDefault();
    const t = tarihDen(e.target.dataset.g);
    t.setDate(t.getDate() + adim);
    const k = iso(t);
    if (min && k < min) return;
    if (t.getMonth() !== ay.getMonth() || t.getFullYear() !== ay.getFullYear()) { ay = new Date(t.getFullYear(), t.getMonth(), 1); d.ciz(); }
    izgara.querySelector(`[data-g="${k}"]`)?.focus();
  });
  bugunDug.addEventListener('click', () => { sec(istanbulBugun()); ay = null; d.kapat(); d.dug.focus(); });
  temizle.addEventListener('click', () => { sec(''); d.kapat(); d.dug.focus(); });
  Object.defineProperty(kap, 'value', { get: () => deger, set: (v) => { ay = null; sec(String(v ?? ''), false); } });
  Object.defineProperty(kap, 'min', {
    get: () => min,
    set: (v) => { min = String(v ?? ''); if (deger && min && deger < min) sec('', true); },
  });
  kap.required = !!ayar.required;
  sec(ayar.value ?? '', false);
  return kap;
}

/**
 * Saat seçici: hazır kısa yollar, saat ve dakika sütunları. Değer 'SS:DD' ya da ''.
 */
export function saatSec(ayar = {}) {
  const d = iskelet('saat', { ikonAd: 'saat', bos: ayar.bos ?? 'Saat seçin' });
  const { kap, panel } = d;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Saat');
  const KISA = ayar.kisayollar ?? [['Sabah', '10:00'], ['Öğle', '13:00'], ['Gün batımı', '17:00'], ['Akşam', '20:00']];
  const DAKIKA = ['00', '15', '30', '45'];
  let deger = '';
  const donem = (s) => { const x = Number(s.slice(0, 2)); return x < 6 ? 'Gece' : x < 12 ? 'Sabah' : x < 17 ? 'Öğleden sonra' : x < 20 ? 'Gün batımı' : x < 23 ? 'Akşam' : 'Gece'; };
  const sec = (v, yay = true) => { deger = v; d.goster(v, v ? donem(v) : ''); if (yay) d.yay(); };

  const kisa = h('div', { sinif: 'sc-kisa' });
  const saatler = h('div', { sinif: 'sc-sutun', role: 'listbox', 'aria-label': 'Saat' });
  const dakikalar = h('div', { sinif: 'sc-sutun dar', role: 'listbox', 'aria-label': 'Dakika' });
  const tamam = h('button', { type: 'button', sinif: 'sc-tamam', metin: 'Tamam' });
  const temizle = h('button', { type: 'button', sinif: 'sc-alt-dug soluk', metin: 'Temizle', hidden: !!ayar.required });
  panel.append(kisa, h('div', { sinif: 'sc-sutunlar' }, h('div', {}, h('span', { sinif: 'sc-sutun-ad', metin: 'Saat' }), saatler), h('div', {}, h('span', { sinif: 'sc-sutun-ad', metin: 'Dakika' }), dakikalar)),
    h('div', { sinif: 'sc-tk-alt' }, temizle, tamam));
  temizle.addEventListener('click', () => { sec(''); d.kapat(); d.dug.focus(); });

  d.ciz = () => {
    const [ss, dd] = deger ? deger.split(':') : ['', ''];
    kisa.replaceChildren(...KISA.map(([ad, v]) => {
      const b = h('button', { type: 'button', 'aria-pressed': String(v === deger) }, h('b', { metin: v }), h('small', { metin: ad }));
      b.addEventListener('click', () => { sec(v); d.kapat(); d.dug.focus(); });
      return b;
    }));
    saatler.replaceChildren(...Array.from({ length: 24 }, (_, i) => {
      const v = iki((i + 6) % 24); // 06'dan başlar: tekne günü sabah açılır
      const b = h('button', { type: 'button', role: 'option', 'aria-selected': String(v === ss), metin: v });
      b.addEventListener('click', () => { sec(`${v}:${dd || '00'}`); d.ciz(); });
      return b;
    }));
    const dk = DAKIKA.includes(dd) || !dd ? DAKIKA : [...DAKIKA, dd].sort();
    dakikalar.replaceChildren(...dk.map((v) => {
      const b = h('button', { type: 'button', role: 'option', 'aria-selected': String(v === dd), metin: v });
      b.addEventListener('click', () => { sec(`${ss || '18'}:${v}`); d.kapat(); d.dug.focus(); });
      return b;
    }));
    requestAnimationFrame(() => {
      const s = saatler.querySelector('[aria-selected="true"]');
      if (s) saatler.scrollTop = s.offsetTop - saatler.clientHeight / 2 + s.offsetHeight / 2;
    });
  };
  d.odakla = () => (saatler.querySelector('[aria-selected="true"]') ?? saatler.firstElementChild)?.focus({ preventScroll: true });
  tamam.addEventListener('click', () => { d.kapat(); d.dug.focus(); });
  Object.defineProperty(kap, 'value', { get: () => deger, set: (v) => sec(/^\d{2}:\d{2}$/.test(v ?? '') ? v : '', false) });
  kap.required = !!ayar.required;
  sec(/^\d{2}:\d{2}$/.test(ayar.value ?? '') ? ayar.value : '', false);
  return kap;
}

/**
 * − / + sayacı (kişi, saat). Değer metin olarak okunur (input gibi); max sonradan değiştirilebilir.
 */
export function sayac(ayar = {}) {
  let min = ayar.min ?? 1;
  let max = ayar.max ?? 999;
  const birim = ayar.birim ?? '';
  const girdi = h('input', { type: 'text', inputmode: 'numeric', sinif: 'sc-sayi', autocomplete: 'off', 'aria-label': ayar.etiket ?? '' });
  const eksi = h('button', { type: 'button', sinif: 'sc-adim', 'aria-label': 'Azalt', metin: '−' });
  const arti = h('button', { type: 'button', sinif: 'sc-adim', 'aria-label': 'Artır', metin: '+' });
  const birimEl = birim ? h('span', { sinif: 'sc-birim', metin: birim }) : null;
  const kap = h('div', { sinif: 'sc sc-sayac' }, eksi, h('span', { sinif: 'sc-sayi-kap' }, girdi, birimEl), arti);
  const sinirla = (n) => Math.min(max, Math.max(min, Math.round(n)));
  const yaz = (n, yay = true) => {
    girdi.value = Number.isFinite(n) ? String(n) : '';
    eksi.disabled = !(n > min);
    arti.disabled = Number.isFinite(n) ? !(n < max) : false;
    if (yay) { kap.dispatchEvent(new Event('input', { bubbles: true })); kap.dispatchEvent(new Event('change', { bubbles: true })); }
  };
  eksi.addEventListener('click', () => yaz(sinirla((Number(girdi.value) || min) - 1)));
  arti.addEventListener('click', () => yaz(sinirla((Number(girdi.value) || min - 1) + 1)));
  girdi.addEventListener('input', (e) => { e.stopPropagation(); girdi.value = girdi.value.replace(/\D/g, '').slice(0, 3); });
  girdi.addEventListener('change', (e) => { e.stopPropagation(); yaz(girdi.value ? sinirla(Number(girdi.value)) : NaN); });
  girdi.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); (e.key === 'ArrowUp' ? arti : eksi).click(); }
  });
  Object.defineProperty(kap, 'value', { get: () => girdi.value, set: (v) => yaz(v === '' || v == null ? NaN : sinirla(Number(v)), false) });
  Object.defineProperty(kap, 'max', { get: () => max, set: (v) => { max = Number(v) || 999; if (Number(girdi.value) > max) yaz(max, false); else yaz(girdi.value === '' ? NaN : Number(girdi.value), false); } });
  Object.defineProperty(kap, 'min', { get: () => min, set: (v) => { min = Number(v) || 0; } });
  kap.etiketle = (etiket) => girdi.setAttribute('aria-label', etiket);
  yaz(ayar.value == null || ayar.value === '' ? NaN : sinirla(Number(ayar.value)), false);
  return kap;
}
