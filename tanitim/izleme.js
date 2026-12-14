/*
 * ViraCheck site ölçümü (birinci taraf; reklam ya da üçüncü taraf izleme yok).
 * Herkes için: kimliksiz açılış sayımı (yalnızca günlük toplam; aşağıda). Ziyaretçi izin verirse ayrıca: hangi sayfaların ne kadar süre görüntülendiği, cihaz türü, dil ve siteye ilk
 * nereden gelindiği kaydedilir (europe-west1'deki `ziyaret` fonksiyonuna). Ziyaretçi sitede hesabıyla
 * (Google) giriş yaparsa bu kayıt hesabıyla eşleşir (bkz. hesap/uyg.js). İzin verilmezse hiçbir şey
 * gönderilmez. İzin tarayıcıda saklanır (localStorage "vc.izin"); gizlilik sayfasından değiştirilebilir.
 * Web derlemesi (scripts/web-build.mjs) bu dosyayı bütün sayfalara ekler.
 */
(function () {
  'use strict';
  var CANLI = /(^|\.)viracheck\.com\.tr$/.test(location.hostname);
  var UC = CANLI ? 'https://europe-west1-viracheck-app.cloudfunctions.net/ziyaret' : 'http://127.0.0.1:5001/viracheck-app/europe-west1/ziyaret';
  var IZIN = 'vc.izin', Z = 'vc.z', OTURUM = 'vc.o';
  var DILLER = ['tr', 'en', 'de', 'ru', 'ar', 'fa', 'fr', 'es'];
  var DIL = (document.documentElement.lang || 'tr').slice(0, 2).toLowerCase();
  if (DILLER.indexOf(DIL) < 0) DIL = 'en';
  // Hesap sayfaları Türkçe gelir, dili sonradan ceviri.js seçer: aynı kural (?dil= → vc.dil → tarayıcı dili → en).
  // İş ortağı/yönetim/davet sayfaları yalnızca Türkçe.
  if (/^\/hesap\//.test(location.pathname) && !/^\/hesap\/(yonetim|ortak|davet)/.test(location.pathname)) {
    var hd = null;
    try { hd = new URLSearchParams(location.search).get('dil'); } catch (e) { /* eski tarayıcı */ }
    if (DILLER.indexOf(hd) < 0) { try { hd = localStorage.getItem('vc.dil'); } catch (e) { hd = null; } }
    if (DILLER.indexOf(hd) < 0) hd = (navigator.language || '').slice(0, 2).toLowerCase();
    DIL = DILLER.indexOf(hd) < 0 ? 'en' : hd;
  }
  // İzin şeridi metinleri: [bölge adı, açıklama, bağlantı, reddet, izin ver]
  var SERIT = {
    tr: ['Çerez izni', 'Size daha iyi bir deneyim sunmak için sitemizde çerezler ve benzeri teknolojiler kullanıyoruz. ', 'Çerez politikası', 'Reddet', 'Çerezlere izin ver'],
    en: ['Cookie consent', 'We use cookies and similar technologies to improve your experience on our site. ', 'Cookie policy', 'Decline', 'Accept cookies'],
    de: ['Cookie-Einwilligung', 'Wir verwenden Cookies und ähnliche Technologien, um Ihr Erlebnis auf unserer Website zu verbessern. ', 'Cookie-Richtlinie', 'Ablehnen', 'Cookies akzeptieren'],
    ru: ['Согласие на cookie', 'Мы используем файлы cookie и похожие технологии, чтобы сделать сайт удобнее. ', 'Политика cookie', 'Отклонить', 'Принять cookie'],
    ar: ['الموافقة على ملفات تعريف الارتباط', 'نستخدم ملفات تعريف الارتباط وتقنيات مشابهة لتحسين تجربتك على موقعنا. ', 'سياسة ملفات تعريف الارتباط', 'رفض', 'قبول ملفات تعريف الارتباط'],
    fa: ['رضایت کوکی', 'برای بهتر کردن تجربهٔ شما در سایت از کوکی و فناوری‌های مشابه استفاده می‌کنیم. ', 'سیاست کوکی', 'رد کردن', 'پذیرش کوکی‌ها'],
    fr: ['Consentement aux cookies', 'Nous utilisons des cookies et des technologies similaires pour améliorer votre expérience sur notre site. ', 'Politique de cookies', 'Refuser', 'Accepter les cookies'],
    es: ['Consentimiento de cookies', 'Usamos cookies y tecnologías similares para mejorar tu experiencia en nuestra web. ', 'Política de cookies', 'Rechazar', 'Aceptar cookies']
  }[DIL];
  function oku(d, k) { try { return d.getItem(k); } catch (e) { return null; } }
  function yaz(d, k, v) { try { d.setItem(k, v); } catch (e) { /* özel pencere */ } }
  function rastgele(n) {
    var a = new Uint8Array(n), abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', s = '';
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < n; i++) s += abc[a[i] % abc.length];
    return s;
  }
  function gonder(o) {
    var govde = JSON.stringify(o);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(UC, govde)) return;
    } catch (e) { /* düş */ }
    try { fetch(UC, { method: 'POST', body: govde, keepalive: true, mode: 'cors', headers: { 'Content-Type': 'text/plain' } }); } catch (e) { /* yok say */ }
  }
  function cihaz() {
    var ua = navigator.userAgent;
    if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobi/i.test(ua)) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'tablet';
    return /Mobi|iPhone|Android/i.test(ua) ? 'mobil' : 'masaustu';
  }

  function basla() {
    var z = oku(localStorage, Z);
    if (!z || !/^[A-Za-z0-9]{20}$/.test(z)) { z = rastgele(20); yaz(localStorage, Z, z); }
    var o = oku(sessionStorage, OTURUM), yeni = false;
    if (!o) { o = rastgele(12); yaz(sessionStorage, OTURUM, o); yeni = true; }
    var g = rastgele(16);
    var kaynak = '';
    if (yeni && document.referrer) {
      try { var r = new URL(document.referrer); if (r.hostname !== location.hostname) kaynak = r.hostname + r.pathname; } catch (e) { /* yok */ }
    }
    var p = new URLSearchParams(location.search), kampanya = p.get('utm_source') || p.get('ref') || p.get('o') || '';
    gonder({ e: 'g', z: z, o: o, g: g, yo: yeni ? 1 : 0, p: location.pathname.slice(0, 160), b: (document.title || '').slice(0, 120), d: DIL, c: cihaz(), r: kaynak.slice(0, 160), k: kampanya.slice(0, 40) });
    // Görünür kalınan süre: sekme arka plana geçince ya da sayfadan çıkınca gönderilir (toplam, saniye).
    var toplam = 0, bas = document.visibilityState === 'visible' ? Date.now() : 0, son = -1;
    function sureGonder() {
      if (bas) { toplam += Date.now() - bas; bas = 0; }
      var sn = Math.round(toplam / 1000);
      if (sn > son && sn > 0) { son = sn; gonder({ e: 's', z: z, g: g, s: Math.min(sn, 4 * 3600) }); }
    }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') sureGonder();
      else bas = Date.now();
    });
    addEventListener('pagehide', sureGonder);
    window.vcZiyaretci = z;
    try { dispatchEvent(new CustomEvent('vc-ziyaretci', { detail: z })); } catch (e) { /* eski tarayıcı */ }
  }

  function serit() {
    var d = document.createElement('div');
    d.setAttribute('role', 'region');
    d.setAttribute('aria-label', SERIT[0]);
    if (DIL === 'ar' || DIL === 'fa') d.dir = 'rtl';
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483000;max-width:760px;margin:0 auto;display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:12px 14px;background:#0b1b2b;color:#e8e1d3;border:1px solid rgba(217,190,140,.45);box-shadow:0 10px 30px rgba(0,0,0,.25);font:14px/1.45 Inter,system-ui,sans-serif';
    var m = document.createElement('p');
    m.style.cssText = 'margin:0;flex:1 1 320px';
    m.textContent = SERIT[1];
    var a = document.createElement('a');
    a.href = (location.pathname.indexOf('/hesap') === 0 ? '/tanitim/' : '') + (DIL === 'tr' ? 'kvkk-tr.html' : 'privacy-' + DIL + '.html');
    a.textContent = SERIT[2];
    a.style.cssText = 'color:#d9be8c;text-decoration:underline';
    m.appendChild(a);
    function dugme(yazi, ana, deger) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = yazi;
      b.style.cssText = 'cursor:pointer;padding:8px 14px;font:600 13px/1 Inter,system-ui,sans-serif;letter-spacing:.02em;border:1px solid #d9be8c;' + (ana ? 'background:#d9be8c;color:#0b1b2b' : 'background:transparent;color:#e8e1d3');
      b.addEventListener('click', function () {
        yaz(localStorage, IZIN, deger);
        d.remove();
        if (deger === 'evet') basla();
      });
      return b;
    }
    d.appendChild(m);
    d.appendChild(dugme(SERIT[3], false, 'hayir'));
    d.appendChild(dugme(SERIT[4], true, 'evet'));
    document.body.appendChild(d);
  }

  // Gizlilik sayfasındaki "izni değiştir" bağlantısı için.
  window.vcIzinSifirla = function () { try { localStorage.removeItem(IZIN); localStorage.removeItem(Z); } catch (e) { /* yok */ } location.reload(); };

  // Gizlilik sayfalarındaki "ölçüm iznini değiştir" bağlantıları.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-vc-izin]');
    if (a) { e.preventDefault(); window.vcIzinSifirla(); }
  });

  /*
   * Kimliksiz açılış sayımı (izin gerekmez): tarayıcıya hiçbir şey yazılmaz, kimlik gönderilmez; sunucu yalnızca
   * o günün toplamını bir artırır (kaç kez açıldı, kaç kez siteye girildi, hangi sayfa, cihaz türü, dil, gelinen site).
   */
  (function () {
    var giris = 0, kaynak = '';
    try {
      var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      var yenile = nav && nav.type === 'reload';
      var r = document.referrer ? new URL(document.referrer) : null;
      if (!yenile && (!r || r.hostname !== location.hostname)) { giris = 1; kaynak = r ? r.hostname : ''; }
    } catch (e) { /* yok */ }
    gonder({ e: 'a', p: location.pathname.slice(0, 160), d: DIL, c: cihaz(), gr: giris, r: kaynak.slice(0, 60) });
  })();

  var izin = oku(localStorage, IZIN);
  if (izin === 'evet') basla();
  else if (!izin) {
    if (document.body) serit();
    else document.addEventListener('DOMContentLoaded', serit);
  }
})();
