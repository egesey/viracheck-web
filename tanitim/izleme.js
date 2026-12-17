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
    tr: ['Çerez izni', 'İzin verirseniz hangi sayfaları ziyaret ettiğinizi ve her sayfada ne kadar kaldığınızı kaydederiz. Giriş yaparsanız bu bilgiler hesabınızla ilişkilendirilebilir. Bu bilgileri reklam ya da üçüncü taraf izleme için kullanmayız. Tercihinizi istediğiniz an sayfanın altındaki “Çerez tercihleri” bağlantısından değiştirebilirsiniz. ', 'Çerez politikası', 'Reddet', 'Çerezlere izin ver'],
    en: ['Cookie consent', 'With your consent, we record which pages you visit and how long you spend on them. If you sign in, this information may be linked to your account. We do not use this information for advertising or third-party tracking. You can change your choice at any time using “Cookie preferences” at the bottom of the page. ', 'Cookie policy', 'Decline', 'Accept cookies'],
    de: ['Cookie-Einwilligung', 'Mit Ihrer Einwilligung erfassen wir, welche Seiten Sie besuchen und wie lange Sie sich dort aufhalten. Wenn Sie sich anmelden, können diese Daten Ihrem Konto zugeordnet werden. Wir verwenden diese Daten weder für Werbung noch für Tracking durch Dritte. Sie können Ihre Einwilligung jederzeit über „Cookie-Einstellungen“ am Seitenende ändern oder widerrufen. ', 'Cookie-Richtlinie', 'Ablehnen', 'Cookies akzeptieren'],
    ru: ['Согласие на cookie', 'С вашего согласия мы фиксируем, какие страницы вы посещаете и сколько времени на них проводите. Если вы войдёте в аккаунт, эти данные могут быть связаны с ним. Мы не используем их для рекламы или отслеживания со стороны третьих лиц. Изменить свой выбор можно в любое время в разделе «Настройки cookie» внизу страницы. ', 'Политика cookie', 'Отклонить', 'Принять cookie'],
    ar: ['الموافقة على ملفات تعريف الارتباط', 'بموافقتك، نسجّل الصفحات التي تزورها والمدة التي تقضيها في كل صفحة. وإذا سجّلت الدخول، فقد تُربط هذه البيانات بحسابك. لا نستخدم هذه البيانات لأغراض إعلانية أو للتتبّع من قِبل جهات خارجية. يمكنك تغيير اختيارك في أي وقت عبر «تفضيلات ملفات تعريف الارتباط» أسفل الصفحة. ', 'سياسة ملفات تعريف الارتباط', 'رفض', 'قبول ملفات تعريف الارتباط'],
    fa: ['رضایت کوکی', 'با رضایت شما، صفحاتی را که بازدید می‌کنید و مدت‌زمان حضور شما در هر صفحه ثبت می‌کنیم. اگر وارد حساب کاربری خود شوید، ممکن است این اطلاعات به حسابتان مرتبط شود. از این اطلاعات برای تبلیغات یا ردیابی توسط اشخاص ثالث استفاده نمی‌کنیم. هر زمان که بخواهید می‌توانید انتخاب خود را از طریق «تنظیمات کوکی» در پایین صفحه تغییر دهید. ', 'سیاست کوکی', 'رد کردن', 'پذیرش کوکی‌ها'],
    fr: ['Consentement aux cookies', 'Avec votre consentement, nous enregistrons les pages que vous consultez et le temps que vous y passez. Si vous vous connectez, ces données peuvent être associées à votre compte. Nous ne les utilisons pas à des fins publicitaires ni pour permettre le suivi par des tiers. Vous pouvez modifier votre choix à tout moment via « Préférences cookies » en bas de page. ', 'Politique de cookies', 'Refuser', 'Accepter les cookies'],
    es: ['Consentimiento de cookies', 'Con tu consentimiento, registramos qué páginas visitas y cuánto tiempo pasas en ellas. Si inicias sesión, estos datos pueden vincularse a tu cuenta. No los utilizamos con fines publicitarios ni para el seguimiento por parte de terceros. Puedes cambiar tu elección en cualquier momento en «Preferencias de cookies», al pie de la página. ', 'Política de cookies', 'Rechazar', 'Aceptar cookies']
  }[DIL];
  function oku(d, k) { try { return d.getItem(k); } catch (e) { return null; } }
  function yaz(d, k, v) { try { d.setItem(k, v); } catch (e) { /* özel pencere */ } }
  function rastgele(n) {
    var a = new Uint8Array(n), abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', s = '';
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < n; i++) s += abc[a[i] % abc.length];
    return s;
  }
  // Botlar, otomatik tarayıcılar ve hız testleri (Lighthouse/PageSpeed) ziyaretçi sayılmaz.
  var OTOMATIK = !!navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless|pagespeed|gtmetrix|pingdom|preview|prerender/i.test(navigator.userAgent || '');
  function gonder(o) {
    if (OTOMATIK) return;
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
      try { var r = new URL(document.referrer); if (r.hostname !== location.hostname) kaynak = r.hostname; } catch (e) { /* yok */ }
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
      b.style.cssText = 'cursor:pointer;padding:8px 14px;font:600 13px/1 Inter,system-ui,sans-serif;letter-spacing:.02em;border:1px solid #d9be8c;background:transparent;color:#f3ead9;min-width:9em';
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

  // Altbilgi "Yasal" sütunu: rezervasyon koşulları ve kalıcı "Çerez tercihleri" (KVKK çerez rehberi: tercih her an değiştirilebilmeli).
  var ALT = {
    tr: ['Rezervasyon koşulları', 'Çerez tercihleri', 'Uygulama kullanım koşulları'],
    en: ['Booking terms', 'Cookie preferences', 'App terms of use'],
    de: ['Buchungsbedingungen', 'Cookie-Einstellungen', 'App-Nutzungsbedingungen'],
    ru: ['Условия бронирования', 'Настройки cookie', 'Условия использования приложения'],
    ar: ['شروط الحجز', 'تفضيلات ملفات تعريف الارتباط', 'شروط استخدام التطبيق'],
    fa: ['شرایط رزرو', 'تنظیمات کوکی', 'شرایط استفاده از اپلیکیشن'],
    fr: ['Conditions de réservation', 'Préférences cookies', 'Conditions d’utilisation de l’app'],
    es: ['Condiciones de reserva', 'Preferencias de cookies', 'Condiciones de uso de la app']
  }[DIL];
  function altBilgi() {
    var kok = location.pathname.indexOf('/hesap') === 0 ? '/tanitim/' : '';
    var eula = document.querySelector('footer a[href*="stdeula"]');
    var tercih = document.createElement('a');
    tercih.href = '#'; tercih.setAttribute('data-vc-izin', ''); tercih.setAttribute('role', 'button');
    tercih.textContent = ALT[1];
    if (eula && eula.closest('ul')) {
      var ul = eula.closest('ul');
      eula.textContent = ALT[2];
      if (!ul.querySelector('a[href*="rezervasyon-kosullari"],a[href*="booking-terms"]')) {
        var k = document.createElement('a');
        k.href = kok + (DIL === 'tr' ? 'rezervasyon-kosullari.html' : 'booking-terms-' + DIL + '.html');
        k.textContent = ALT[0];
        var li0 = document.createElement('li'); li0.appendChild(k); ul.insertBefore(li0, eula.closest('li'));
      }
      var li = document.createElement('li'); li.appendChild(tercih); ul.appendChild(li);
    } else {
      var dip = document.querySelector('footer .dip') || document.querySelector('footer');
      if (!dip) return;
      tercih.style.marginInlineStart = '1em';
      dip.appendChild(tercih);
    }
  }
  if (document.body) altBilgi(); else document.addEventListener('DOMContentLoaded', altBilgi);

  // Gizlilik sayfasındaki "izni değiştir" bağlantısı için.
  window.vcIzinSifirla = function () { try { localStorage.removeItem(IZIN); localStorage.removeItem(Z); sessionStorage.removeItem(OTURUM); } catch (e) { /* yok */ } location.reload(); };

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
