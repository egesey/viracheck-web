// Satılık yatlar: liste sayfası (satilik-yat.html, yachts-for-sale*.html) ve ilan sayfaları (satilik-*.html, for-sale-*.html).
// Liste: tür süzgeci. İlan: fotoğraf görüntüleyici ve "Bilgi alın" formu. Form, europe-west1'deki `satisTalebi`
// fonksiyonuna gider; talep ViraCheck'e gelir (satıcı şirketin bilgisi sayfada yoktur). Yazılar sayfaya gömülü
// (#satis-veri, sayfanın dilinde); bu dosyada dile bağlı yazı yoktur.
const $ = (id) => document.getElementById(id);
const CANLI = /(^|\.)viracheck\.com\.tr$/.test(location.hostname);
const UC = CANLI ? 'https://europe-west1-viracheck-app.cloudfunctions.net/satisTalebi' : `http://${location.hostname}:5001/viracheck-app/europe-west1/satisTalebi`;

// ---------------------------------------------------------------- genel: üst şerit, görünme, telefon menüsü
{
  const ust = $('ust');
  if (ust) {
    let bekliyor = false;
    const menu = () => { bekliyor = false; ust.classList.toggle('kayik', scrollY > 40); };
    addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(menu); } }, { passive: true });
    menu();
  }
  if ('IntersectionObserver' in window) {
    const g = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('gor'); g.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px' });
    document.querySelectorAll('.bel').forEach((el) => g.observe(el));
  } else document.querySelectorAll('.bel').forEach((el) => el.classList.add('gor'));
  document.querySelectorAll('.mmenu a').forEach((l) => l.addEventListener('click', () => l.closest('details')?.removeAttribute('open')));
}

// ---------------------------------------------------------------- liste: tür süzgeci
{
  const dugmeler = [...document.querySelectorAll('[data-suz]')];
  const kartlar = [...document.querySelectorAll('.st-kart')];
  const bos = $('sb-bos');
  const suz = (tur) => {
    let gorunen = 0;
    for (const k of kartlar) {
      const gor = tur === 'hepsi' || k.dataset.grup === tur;
      k.hidden = !gor;
      if (gor) gorunen++;
    }
    dugmeler.forEach((d) => d.setAttribute('aria-pressed', String(d.dataset.suz === tur)));
    if (bos) bos.hidden = gorunen > 0 || !kartlar.length;
  };
  dugmeler.forEach((d) => d.addEventListener('click', () => suz(d.dataset.suz)));
  // Hiç ilan yoksa süzgeç gizlenir (boş liste kutusu üreteçten gelir).
  if (!kartlar.length) document.querySelector('.og-suz')?.setAttribute('hidden', '');
}

// ---------------------------------------------------------------- ilan: fotoğraf görüntüleyici
if ($('isik') && $('yat-fotolar')) {
  const FOTOLAR = JSON.parse($('yat-fotolar').textContent);
  const isik = $('isik'), resim = $('isik-resim'), yazi = $('isik-yazi');
  let i = 0, donus = null;
  const goster = (n) => {
    i = (n + FOTOLAR.length) % FOTOLAR.length;
    resim.src = `${FOTOLAR[i].src}.jpg`;
    resim.alt = FOTOLAR[i].alt;
    yazi.textContent = `${FOTOLAR[i].alt ? `${FOTOLAR[i].alt} · ` : ''}${i + 1} / ${FOTOLAR.length}`;
  };
  const ac = (n, el) => { donus = el; goster(n); isik.hidden = false; document.documentElement.style.overflow = 'hidden'; $('isik-kapat').focus(); };
  const kapat = () => { isik.hidden = true; document.documentElement.style.overflow = ''; donus?.focus({ preventScroll: true }); };
  document.querySelectorAll('.yd-foto, .yd-tum').forEach((b) => b.addEventListener('click', () => ac(Number(b.dataset.i) || 0, b)));
  $('isik-kapat').addEventListener('click', kapat);
  $('isik-geri').addEventListener('click', () => goster(i - 1));
  $('isik-ileri').addEventListener('click', () => goster(i + 1));
  isik.addEventListener('click', (e) => { if (e.target === isik || e.target.tagName === 'FIGURE') kapat(); });
  addEventListener('keydown', (e) => {
    if (isik.hidden) return;
    if (e.key === 'Escape') kapat();
    if (e.key === 'ArrowLeft') goster(i - 1);
    if (e.key === 'ArrowRight') goster(i + 1);
  });
}

// ---------------------------------------------------------------- ilan: alt çubuk (telefonda, form görünmüyorken)
{
  const cubuk = $('alt-cubuk'), talep = $('talep');
  if (cubuk && talep && 'IntersectionObserver' in window) {
    let formGorunur = false;
    const yaz = () => cubuk.classList.toggle('gor', !formGorunur && scrollY > 400);
    new IntersectionObserver(([e]) => { formGorunur = e.isIntersecting; yaz(); }).observe(talep);
    addEventListener('scroll', yaz, { passive: true });
  }
}

// ---------------------------------------------------------------- ilan: "Bilgi alın" formu
if ($('st-form') && $('satis-veri')) {
  const V = JSON.parse($('satis-veri').textContent);
  const L = V.L;
  const form = $('st-form'), hata = $('st-hata'), dug = $('st-gonder');
  const acilis = Date.now();
  const yaz = (m) => { hata.textContent = m; hata.hidden = !m; };
  const EPOSTA = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const ad = String(d.ad ?? '').trim(), telefon = String(d.telefon ?? '').trim(), eposta = String(d.eposta ?? '').trim();
    if (ad.length < 2) { yaz(L.eksik_ad); form.ad.focus(); return; }
    if (telefon.replace(/\D/g, '').length < 7) { yaz(L.eksik_tel); form.telefon.focus(); return; }
    if (!EPOSTA.test(eposta)) { yaz(L.eksik_eposta); form.eposta.focus(); return; }
    yaz('');
    const ic = dug.innerHTML;
    dug.disabled = true;
    dug.textContent = L.gonderiliyor;
    try {
      const r = await fetch(UC, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ilan: V.slug, ad, telefon, eposta, mesaj: String(d.mesaj ?? '').trim(), web: d.web ?? '', dil: document.documentElement.lang, sure: Date.now() - acilis }),
      });
      if (r.status === 429) throw new Error(L.hata_cok);
      if (!r.ok) throw new Error(L.hata);
      form.hidden = true;
      $('st-tamam').hidden = false;
      $('st-tamam').scrollIntoView({ block: 'center', behavior: 'smooth' });
    } catch (h) {
      yaz(h instanceof TypeError ? L.hata : h.message || L.hata);
      dug.disabled = false;
      dug.innerHTML = ic;
    }
  });
}
