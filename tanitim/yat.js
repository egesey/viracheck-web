// Sahibinden yat sayfası: kiralama kartı (takvim, kalkış saati, süre, kişi, ekstralar, fiyat → Kirala),
// fotoğraf görüntüleyici ve sayfanın altındaki sohbet kutusu (yalnızca sorular için).
// Kirala: Hesabım'daki kiralama sayfasına (/hesap/kirala.html) seçimle gider; fiyat orada sunucuda yeniden
// hesaplanır, ödeme iyzico ile alınır (bu sayfadaki toplam yalnızca gösterim içindir).
// Sohbet kutusu rezervasyon sisteminden yüklenir (gomulu/sohbet-kutu.js); ilan henüz sisteme
// bağlı değilse (örnek ilan) etkileşimsiz bir önizleme gösterilir.
const $ = (id) => document.getElementById(id);
const YAT = JSON.parse($('yat-veri').textContent);
const FOTOLAR = JSON.parse($('yat-fotolar').textContent);
const YEREL = ['localhost', '127.0.0.1'].includes(location.hostname) || /^(192\.168|10)\.\d+\.\d+(\.\d+)?$/.test(location.hostname);
// Hesap sitesi (rezervasyon sistemi) ana siteyle aynı adreste: viracheck.com.tr/hesap/. Böylece Hesabım'daki
// oturum sohbet kutusunda da geçerlidir. Yerel önizleme sunucusu da aynı yapıda (localhost:8765/hesap/).
const REZ = '/hesap';
// Sayfanın dili <html lang> ile belirlenir: yat-*.html Türkçe, yacht-*.html İngilizce, yacht-*-de.html Almanca …
const DIL = ['en', 'de', 'ru', 'ar', 'fa', 'fr', 'es'].includes(document.documentElement.lang) ? document.documentElement.lang : 'tr';
const EN = DIL !== 'tr';
// Ek dillerde sayı/fiyat yazımı (rakamlar Latin).
const sayi = (n, yer) => Math.round(n).toLocaleString(yer, { numberingSystem: 'latn' });
const tum = (bir, cok) => (n) => (n === 1 ? bir : cok.replace('{}', n));
const EK_M = {
  de: {
    aylar: ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'],
    gunler: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
    tl: (n) => `${sayi(n, 'de-DE')}\u00a0₺`,
    uzun: (d, A, G) => `${G[d.getDay()]}, ${d.getDate()}. ${A[d.getMonth()]} ${d.getFullYear()}`,
    kisa: (d, A) => `${d.getDate()}. ${A[d.getMonth()]}`,
    gece: (n) => ` · ${tum('1 Nacht', '{} Nächte')(n)}`, geceP: (n) => ` (${tum('1 Nacht', '{} Nächte')(n)})`,
    dolu: 'Belegt', doluNot: 'Durchgestrichene Zeiten sind bereits gebucht.', binisIlk: 'Wählen Sie den Tag des Einschiffens.', binisSon: 'Wählen Sie jetzt den Tag der Ausschiffung.',
    binisInis: 'Ein- und Ausschiffung', tarihSec: 'Datum wählen', binisAd: 'Einschiffen – Ausschiffen', tarihAd: 'Datum',
    saat: tum('1 Stunde', '{} Stunden'), kisi: tum('1 Gast', '{} Gäste'),
    geceB: '/ Nacht', saatB: '/ Stunde', saattenB: '/ Stunde', xGece: (n) => `× ${tum('1 Nacht', '{} Nächte')(n)}`,
    toplam: 'Gesamt', kaptan: 'Kapitän und Treibstoff', dahil: 'inklusive', bos: 'Wählen Sie oben Datum, Uhrzeit und Gästezahl.',
    kalkis: 'Abfahrt', onceTarih: 'Wählen Sie zuerst ein Datum.', inis: 'Wählen Sie den Tag der Ausschiffung.', saatSec: 'Wählen Sie eine Abfahrtszeit.',
    paket: 'Eventpaket', yatKira: 'Yachtcharter', haric: 'nicht inbegriffen', oneri: 'Empfohlene Charter', kurulum: ' + 1 Stunde Aufbau', den: 'ab ',
    ornekB: 'Dies ist ein Beispielinserat', ornekM: 'Sobald der Eigner dem System beitritt, können Sie ihm hier Fragen stellen und die Yacht direkt buchen.', ornekMOrg: 'Sobald der Veranstalter dem System beitritt, können Sie ihm hier Fragen stellen und das Event direkt buchen.',
    ornekK: 'Dies ist ein Beispielinserat; die Buchung wird möglich, sobald der Anbieter dem System beitritt.', yukleniyor: 'Wird geöffnet…',
    yaz: 'Nachricht schreiben…', gonder: 'Senden', yanit: 'Antworten erscheinen hier', yuklenmedi: 'Der Chat konnte nicht geladen werden. Laden Sie die Seite neu oder versuchen Sie es gleich noch einmal.',
  },
  ru: {
    aylar: ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'],
    gunler: ['воскресенье', 'понедельник', 'вторник', 'среда', 'четверг', 'пятница', 'суббота'],
    tl: (n) => `${sayi(n, 'ru-RU')}\u00a0₺`,
    uzun: (d, A, G) => `${d.getDate()} ${A[d.getMonth()]} ${d.getFullYear()}, ${G[d.getDay()]}`,
    kisa: (d, A) => `${d.getDate()} ${A[d.getMonth()]}`,
    gece: (n) => ` · ночей: ${n}`, geceP: (n) => ` (ночей: ${n})`,
    dolu: 'Занято', doluNot: 'Зачёркнутое время уже забронировано.', binisIlk: 'Выберите день посадки.', binisSon: 'Теперь выберите день высадки.',
    binisInis: 'Дни посадки и высадки', tarihSec: 'Выберите дату', binisAd: 'Посадка – высадка', tarihAd: 'Дата',
    saat: (n) => `${n} ч`, kisi: (n) => `${n} чел.`,
    geceB: '/ ночь', saatB: '/ час', saattenB: '/ час', xGece: (n) => `× ${n} ноч.`,
    toplam: 'Итого', kaptan: 'Капитан и топливо', dahil: 'включены', bos: 'Выберите выше дату, время и число гостей.',
    kalkis: 'отправление', onceTarih: 'Сначала выберите дату.', inis: 'Выберите день высадки.', saatSec: 'Выберите время отправления.',
    paket: 'Пакет мероприятия', yatKira: 'Аренда яхты', haric: 'не включена', oneri: 'Рекомендуемая аренда', kurulum: ' + 1 ч на подготовку', den: 'от ',
    ornekB: 'Это пример объявления', ornekM: 'Когда владелец подключится к системе, здесь можно будет задать ему вопросы и сразу забронировать яхту.', ornekMOrg: 'Когда организатор подключится к системе, здесь можно будет задать ему вопросы и сразу забронировать мероприятие.',
    ornekK: 'Это пример объявления; бронирование откроется, когда владелец подключится к системе.', yukleniyor: 'Открываем…',
    yaz: 'Напишите сообщение…', gonder: 'Отправить', yanit: 'ответы появятся здесь', yuklenmedi: 'Не удалось загрузить чат. Обновите страницу или попробуйте чуть позже.',
  },
  ar: {
    aylar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    gunler: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
    tl: (n) => `₺${sayi(n, 'en-GB')}`,
    uzun: (d, A, G) => `${G[d.getDay()]}، ${d.getDate()} ${A[d.getMonth()]} ${d.getFullYear()}`,
    kisa: (d, A) => `${d.getDate()} ${A[d.getMonth()]}`,
    gece: (n) => ` · ${tum('ليلة واحدة', '{} ليالٍ')(n)}`, geceP: (n) => ` (${tum('ليلة واحدة', '{} ليالٍ')(n)})`,
    dolu: 'محجوز', doluNot: 'الأوقات المشطوبة محجوزة بالفعل.', binisIlk: 'اختر يوم الصعود.', binisSon: 'الآن اختر يوم النزول.',
    binisInis: 'يوما الصعود والنزول', tarihSec: 'اختر تاريخًا', binisAd: 'الصعود – النزول', tarihAd: 'التاريخ',
    saat: tum('ساعة واحدة', '{} ساعات'), kisi: (n) => `${n} أشخاص`,
    geceB: '/ ليلة', saatB: '/ ساعة', saattenB: '/ ساعة', xGece: (n) => `× ${tum('ليلة واحدة', '{} ليالٍ')(n)}`,
    toplam: 'الإجمالي', kaptan: 'القبطان والوقود', dahil: 'مشمولان', bos: 'اختر التاريخ والوقت وعدد الأشخاص في الأعلى.',
    kalkis: 'انطلاق', onceTarih: 'اختر التاريخ أولًا.', inis: 'اختر يوم النزول.', saatSec: 'اختر وقت الانطلاق.',
    paket: 'باقة الفعالية', yatKira: 'إيجار اليخت', haric: 'غير مشمول', oneri: 'مدة الإيجار المقترحة', kurulum: ' + ساعة للتجهيز', den: 'من ',
    ornekB: 'هذا إعلان تجريبي', ornekM: 'عندما ينضم المالك إلى النظام ستتمكن من سؤاله هنا وحجز اليخت مباشرة.', ornekMOrg: 'عندما ينضم المنظّم إلى النظام ستتمكن من سؤاله هنا وحجز الفعالية مباشرة.',
    ornekK: 'هذا إعلان تجريبي؛ يُتاح الحجز عندما ينضم مقدّم الخدمة إلى النظام.', yukleniyor: 'جارٍ الفتح…',
    yaz: 'اكتب رسالتك…', gonder: 'إرسال', yanit: 'تظهر الردود هنا', yuklenmedi: 'تعذّر تحميل المحادثة. حدّث الصفحة أو حاول بعد قليل.',
  },
  fa: {
    aylar: ['ژانویه', 'فوریه', 'مارس', 'آوریل', 'مه', 'ژوئن', 'ژوئیه', 'اوت', 'سپتامبر', 'اکتبر', 'نوامبر', 'دسامبر'],
    gunler: ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'],
    tl: (n) => `₺${sayi(n, 'en-GB')}`,
    uzun: (d, A, G) => `${G[d.getDay()]}، ${d.getDate()} ${A[d.getMonth()]} ${d.getFullYear()}`,
    kisa: (d, A) => `${d.getDate()} ${A[d.getMonth()]}`,
    gece: (n) => ` · ${n} شب`, geceP: (n) => ` (${n} شب)`,
    dolu: 'رزرو شده', doluNot: 'ساعت‌های خط‌خورده قبلاً رزرو شده‌اند.', binisIlk: 'روز سوار شدن را انتخاب کنید.', binisSon: 'حالا روز پیاده شدن را انتخاب کنید.',
    binisInis: 'روز سوار و پیاده شدن', tarihSec: 'تاریخ را انتخاب کنید', binisAd: 'سوار – پیاده', tarihAd: 'تاریخ',
    saat: (n) => `${n} ساعت`, kisi: (n) => `${n} نفر`,
    geceB: '/ شب', saatB: '/ ساعت', saattenB: '/ ساعت', xGece: (n) => `× ${n} شب`,
    toplam: 'جمع کل', kaptan: 'ناخدا و سوخت', dahil: 'در قیمت', bos: 'تاریخ، ساعت و تعداد نفرات را در بالا انتخاب کنید.',
    kalkis: 'حرکت', onceTarih: 'اول تاریخ را انتخاب کنید.', inis: 'روز پیاده شدن را انتخاب کنید.', saatSec: 'ساعت حرکت را انتخاب کنید.',
    paket: 'بستهٔ رویداد', yatKira: 'اجارهٔ یات', haric: 'شامل نیست', oneri: 'مدت اجارهٔ پیشنهادی', kurulum: ' + 1 ساعت آماده‌سازی', den: 'از ',
    ornekB: 'این آگهی نمونه است', ornekM: 'وقتی مالک به سامانه بپیوندد، می‌توانید همین‌جا از او سؤال بپرسید و یات را مستقیم رزرو کنید.', ornekMOrg: 'وقتی برگزارکننده به سامانه بپیوندد، می‌توانید همین‌جا از او سؤال بپرسید و رویداد را مستقیم رزرو کنید.',
    ornekK: 'این آگهی نمونه است؛ رزرو وقتی فعال می‌شود که ارائه‌دهنده به سامانه بپیوندد.', yukleniyor: 'در حال باز شدن…',
    yaz: 'پیام خود را بنویسید…', gonder: 'ارسال', yanit: 'پاسخ‌ها اینجا نمایش داده می‌شوند', yuklenmedi: 'گفتگو بارگیری نشد. صفحه را تازه کنید یا کمی بعد دوباره امتحان کنید.',
  },
  fr: {
    aylar: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
    gunler: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
    tl: (n) => `${sayi(n, 'fr-FR')}\u00a0₺`,
    uzun: (d, A, G) => `${G[d.getDay()]} ${d.getDate()} ${A[d.getMonth()]} ${d.getFullYear()}`,
    kisa: (d, A) => `${d.getDate()} ${A[d.getMonth()]}`,
    gece: (n) => ` · ${tum('1 nuit', '{} nuits')(n)}`, geceP: (n) => ` (${tum('1 nuit', '{} nuits')(n)})`,
    dolu: 'Réservé', doluNot: 'Les horaires barrés sont déjà réservés.', binisIlk: 'Choisissez le jour d’embarquement.', binisSon: 'Choisissez maintenant le jour de débarquement.',
    binisInis: 'Embarquement et débarquement', tarihSec: 'Choisir une date', binisAd: 'Embarquement – débarquement', tarihAd: 'Date',
    saat: tum('1 heure', '{} heures'), kisi: tum('1 personne', '{} personnes'),
    geceB: '/ nuit', saatB: '/ heure', saattenB: '/ heure', xGece: (n) => `× ${tum('1 nuit', '{} nuits')(n)}`,
    toplam: 'Total', kaptan: 'Capitaine et carburant', dahil: 'inclus', bos: 'Choisissez ci-dessus la date, l’heure et le nombre de personnes.',
    kalkis: 'départ', onceTarih: 'Choisissez d’abord une date.', inis: 'Choisissez le jour de débarquement.', saatSec: 'Choisissez une heure de départ.',
    paket: 'Formule événement', yatKira: 'Location du yacht', haric: 'non incluse', oneri: 'Location conseillée', kurulum: ' + 1 heure d’installation', den: 'dès ',
    ornekB: 'Ceci est une annonce exemple', ornekM: 'Dès que le propriétaire rejoindra le système, vous pourrez lui poser vos questions ici et réserver le yacht directement.', ornekMOrg: 'Dès que l’organisateur rejoindra le système, vous pourrez lui poser vos questions ici et réserver l’événement directement.',
    ornekK: 'Ceci est une annonce exemple ; la réservation sera possible dès que le prestataire rejoindra le système.', yukleniyor: 'Ouverture…',
    yaz: 'Écrivez votre message…', gonder: 'Envoyer', yanit: 'les réponses s’affichent ici', yuklenmedi: 'La discussion n’a pas pu être chargée. Actualisez la page ou réessayez dans un instant.',
  },
  es: {
    aylar: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
    gunler: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
    tl: (n) => `${sayi(n, 'de-DE')}\u00a0₺`,
    uzun: (d, A, G) => `${G[d.getDay()]}, ${d.getDate()} de ${A[d.getMonth()]} de ${d.getFullYear()}`,
    kisa: (d, A) => `${d.getDate()} de ${A[d.getMonth()]}`,
    gece: (n) => ` · ${tum('1 noche', '{} noches')(n)}`, geceP: (n) => ` (${tum('1 noche', '{} noches')(n)})`,
    dolu: 'Reservado', doluNot: 'Las horas tachadas ya están reservadas.', binisIlk: 'Elige el día de embarque.', binisSon: 'Ahora elige el día de desembarque.',
    binisInis: 'Embarque y desembarque', tarihSec: 'Elige una fecha', binisAd: 'Embarque – desembarque', tarihAd: 'Fecha',
    saat: tum('1 hora', '{} horas'), kisi: tum('1 persona', '{} personas'),
    geceB: '/ noche', saatB: '/ hora', saattenB: '/ hora', xGece: (n) => `× ${tum('1 noche', '{} noches')(n)}`,
    toplam: 'Total', kaptan: 'Capitán y combustible', dahil: 'incluidos', bos: 'Elige arriba la fecha, la hora y el número de personas.',
    kalkis: 'salida', onceTarih: 'Elige primero una fecha.', inis: 'Elige el día de desembarque.', saatSec: 'Elige una hora de salida.',
    paket: 'Paquete del evento', yatKira: 'Alquiler del yate', haric: 'no incluido', oneri: 'Alquiler recomendado', kurulum: ' + 1 hora de montaje', den: 'desde ',
    ornekB: 'Este es un anuncio de ejemplo', ornekM: 'Cuando el propietario se una al sistema, podrás hacerle preguntas aquí y reservar el yate directamente.', ornekMOrg: 'Cuando el organizador se una al sistema, podrás hacerle preguntas aquí y reservar el evento directamente.',
    ornekK: 'Este es un anuncio de ejemplo; la reserva se abrirá cuando el proveedor se una al sistema.', yukleniyor: 'Abriendo…',
    yaz: 'Escribe tu mensaje…', gonder: 'Enviar', yanit: 'las respuestas aparecen aquí', yuklenmedi: 'No se pudo cargar el chat. Recarga la página o inténtalo de nuevo en un momento.',
  },
};
const M = EK_M[DIL] ?? (EN
  ? {
      aylar: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      gunler: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      tl: (n) => `₺${Math.round(n).toLocaleString('en-GB')}`,
      uzun: (d, A, G) => `${G[d.getDay()]}, ${d.getDate()} ${A[d.getMonth()]} ${d.getFullYear()}`,
      gece: (n) => ` · ${n} ${n === 1 ? 'night' : 'nights'}`, geceP: (n) => ` (${n} ${n === 1 ? 'night' : 'nights'})`,
      dolu: 'Booked', doluNot: 'Crossed-out times are already booked.', binisIlk: 'Choose your boarding day.', binisSon: 'Now choose the day you leave.',
      binisInis: 'Boarding and leaving days', tarihSec: 'Choose a date', binisAd: 'Boarding – leaving', tarihAd: 'Date',
      saat: (n) => `${n} ${n === 1 ? 'hour' : 'hours'}`, kisi: (n) => `${n} ${n === 1 ? 'guest' : 'guests'}`,
      geceB: '/ night', saatB: '/ hour', saattenB: '/ hour', xGece: (n) => `× ${n} ${n === 1 ? 'night' : 'nights'}`,
      toplam: 'Total', kaptan: 'Captain and fuel', dahil: 'included', bos: 'Choose a date, time and number of guests above.',
      kalkis: 'departure', onceTarih: 'Choose a date first.', inis: 'Choose the day you leave.', saatSec: 'Choose a departure time.',
      paket: 'Event package', yatKira: 'Yacht charter', haric: 'not included', oneri: 'Suggested charter', kurulum: ' + 1 hour set-up', den: 'from ',
      ornekB: 'This is a sample listing', ornekM: 'Once the owner joins the system you will be able to ask questions here and book the yacht directly.', ornekMOrg: 'Once the organiser joins the system you will be able to ask questions here and book the event directly.',
      ornekK: 'This is a sample listing; booking opens once the provider joins the system.', yukleniyor: 'Opening…',
      yaz: 'Write your message…', gonder: 'Send', yanit: 'replies appear here', yuklenmedi: 'The chat could not be loaded. Refresh the page or try again in a moment.',
    }
  : {
      aylar: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'],
      gunler: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'],
      tl: (n) => `${Math.round(n).toLocaleString('tr-TR')} ₺`,
      uzun: (d, A, G) => `${d.getDate()} ${A[d.getMonth()]} ${d.getFullYear()}, ${G[d.getDay()]}`,
      gece: (n) => ` · ${n} gece`, geceP: (n) => ` (${n} gece)`,
      dolu: 'Dolu', doluNot: 'Üstü çizili saatler dolu.', binisIlk: 'Biniş gününü seçin.', binisSon: 'Şimdi iniş gününü seçin.',
      binisInis: 'Biniş ve iniş günü', tarihSec: 'Tarih seçin', binisAd: 'Biniş – iniş', tarihAd: 'Tarih',
      saat: (n) => `${n} saat`, kisi: (n) => `${n} kişi`,
      geceB: '/ gece', saatB: '/ saat', saattenB: '/ saat’ten', xGece: (n) => `× ${n} gece`,
      toplam: 'Toplam', kaptan: 'Kaptan ve yakıt', dahil: 'dahil', bos: 'Yukarıdan tarih, saat ve kişi sayısını seçin.',
      kalkis: 'kalkış', onceTarih: 'Önce tarih seçin.', inis: 'İniş gününü seçin.', saatSec: 'Kalkış saatini seçin.',
      paket: 'Organizasyon paketi', yatKira: 'Yat kirası', haric: 'dahil değil', oneri: 'Önerilen kiralama', kurulum: ' + 1 saat kurulum', den: '',
      ornekB: 'Bu ilan örnektir', ornekM: 'Yat sahibi sisteme eklendiğinde buradan ona soru sorabilecek ve yatı doğrudan kiralayabileceksiniz.', ornekMOrg: 'Organizatör sisteme eklendiğinde buradan ona soru sorabilecek ve organizasyonu doğrudan kiralayabileceksiniz.',
      ornekK: 'Bu ilan örnektir; kiralama hizmet veren sisteme eklendiğinde açılır.', yukleniyor: 'Açılıyor…',
      yaz: 'Mesajınızı yazın…', gonder: 'Gönder', yanit: 'yanıtlar burada görünür', yuklenmedi: 'Sohbet şu an yüklenemedi. Sayfayı yenileyin ya da biraz sonra yeniden deneyin.',
    });
const AYLAR = M.aylar;
const GUNLER = M.gunler;
const tl = M.tl;
const iki = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
const tarihDen = (s) => { const [y, a, g] = s.split('-').map(Number); return new Date(y, a - 1, g); };
const bugun = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const uzunTarih = (s) => M.uzun(tarihDen(s), AYLAR, GUNLER);
const kisaTarih = (s) => { const d = tarihDen(s); return M.kisa ? M.kisa(d, AYLAR) : `${d.getDate()} ${AYLAR[d.getMonth()]}`; };
const geceSay = (a, b) => Math.round((tarihDen(b) - tarihDen(a)) / 864e5);

// ---------------------------------------------------------------- genel: menü, görünme, aracı kodu
{
  const ust = $('ust');
  let bekliyor = false;
  const menu = () => { bekliyor = false; ust.classList.toggle('kayik', scrollY > 40); };
  addEventListener('scroll', () => { if (!bekliyor) { bekliyor = true; requestAnimationFrame(menu); } }, { passive: true });
  menu();
  if ('IntersectionObserver' in window) {
    const g = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('gor'); g.unobserve(e.target); } }), { rootMargin: '0px 0px 12% 0px' });
    document.querySelectorAll('.bel').forEach((el) => g.observe(el));
  } else document.querySelectorAll('.bel').forEach((el) => el.classList.add('gor'));
  document.querySelectorAll('.mmenu a').forEach((l) => l.addEventListener('click', () => l.closest('details').removeAttribute('open')));
  try {
    const o = new URLSearchParams(location.search).get('o');
    if (o && /^[A-Za-z0-9]{2,20}$/.test(o)) localStorage.setItem('vira.organizer.v1', JSON.stringify({ kod: o.toUpperCase(), at: Date.now() }));
  } catch { /* özel pencere */ }
}
function araciKodu() {
  try {
    const o = JSON.parse(localStorage.getItem('vira.organizer.v1') || 'null');
    return o && /^[A-Z0-9]{2,20}$/.test(o.kod) ? o.kod : null;
  } catch { return null; }
}

// ---------------------------------------------------------------- fotoğraf görüntüleyici
{
  const isik = $('isik'), resim = $('isik-resim'), yazi = $('isik-yazi');
  let i = 0, donus = null;
  const goster = (n) => {
    i = (n + FOTOLAR.length) % FOTOLAR.length;
    resim.src = `${FOTOLAR[i].src}.jpg`;
    resim.alt = FOTOLAR[i].alt;
    yazi.textContent = `${FOTOLAR[i].alt} · ${i + 1} / ${FOTOLAR.length}`;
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

// ---------------------------------------------------------------- rezervasyon kartı
// Organizasyon sayfaları (org-*.html, event-*.html) aynı kartı kullanır; fiyat paket fiyatıdır, saatlik değil.
const ORG = YAT.tur === 'organizasyon';
const EN_AZ_KISI = ORG ? YAT.minKisi ?? 1 : 1;
const EKSTRALAR = YAT.ekstralar ?? [];
const durum = { mod: 'saat', tarih: '', bitis: '', saat: '', sure: YAT.varsayilanSure ?? YAT.minSaat, kisi: Math.max(EN_AZ_KISI, Math.min(2, YAT.kapasite)), ekstra: new Set() };
const dinleyiciler = [];
const talepDegisti = (f) => dinleyiciler.push(f);

// Ana sayfadan / Kirala & Tur'dan gelen seçim: ?tarih=&bitis=&donem=&kisi=
{
  const p = new URLSearchParams(location.search);
  const t = p.get('tarih');
  if (/^\d{4}-\d{2}-\d{2}$/.test(t || '') && t >= iso(bugun())) durum.tarih = t;
  const b = p.get('bitis');
  if (YAT.konaklama && durum.tarih && /^\d{4}-\d{2}-\d{2}$/.test(b || '') && b > durum.tarih) { durum.mod = 'gece'; durum.bitis = b; }
  const k = Number(p.get('kisi'));
  if (Number.isInteger(k) && k >= 1) durum.kisi = Math.max(EN_AZ_KISI, Math.min(k, YAT.kapasite));
  const donem = p.get('donem');
  const ilk = (kosul) => YAT.kalkis.find((s) => kosul(Number(s.slice(0, 2))));
  if (donem === 'MORNING') durum.saat = ilk((h) => h < 13) || '';
  if (donem === 'AFTERNOON') durum.saat = ilk((h) => h >= 13 && h < 17) || '';
}

function saatlikFiyat(saat) {
  if (!saat) return YAT.saatlik;
  const dk = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const t = dk(saat);
  for (const f of YAT.fiyatlar) {
    if (f.birim !== 'saat') continue;
    const m = f.saatler.match(/(\d{2}:\d{2})\s*[–-]\s*(\d{2}:\d{2})/);
    if (!m) continue;
    let a = dk(m[1]), b = dk(m[2]);
    if (b <= a) b += 1440;
    if ((t >= a && t < b) || (t + 1440 >= a && t + 1440 < b)) return f.fiyat;
  }
  return YAT.saatlik;
}
// Dolu zamanlar (sunucudan: ödemesi alınmış / onaylanmış kiralamaların [başlangıç, bitiş] ms aralıkları).
// Saatler İstanbul saatidir (UTC+3); sunucudaki hizmetBaslangicMs ile aynı hesap.
let DOLU = [];
const anMs = (tarih, saat = '00:00') => { const [y, a, g] = tarih.split('-').map(Number); return Date.UTC(y, a - 1, g, Number(saat.slice(0, 2)) - 3, Number(saat.slice(3, 5))); };
const cakisir = (bas, bit) => DOLU.some(([x, y]) => bas < y && x < bit);
const saatDolu = (tarih, saat, sure) => cakisir(anMs(tarih, saat), anMs(tarih, saat) + sure * 3600_000);
const geceDolu = (tarih, bitis) => cakisir(anMs(tarih), anMs(bitis, '12:00'));
function gunDolu(tarih) {
  if (!DOLU.length) return false;
  if (durum.mod === 'gece') { const d = tarihDen(tarih); d.setDate(d.getDate() + 1); return geceDolu(tarih, iso(d)); }
  return YAT.kalkis.length > 0 && YAT.kalkis.every((s) => saatDolu(tarih, s, ORG ? durum.sure : YAT.minSaat));
}
const donemi = (saat) => { const h = Number(saat.slice(0, 2)); return h < 17 ? 'gunduz' : h < 21 ? 'gun_batimi' : 'gece'; };

/** Sohbete gidecek talep (sunucudaki talepDogrula ile aynı alanlar). */
export function talep() {
  if (!durum.tarih) return null;
  const t = { tarih: durum.tarih, kisi: durum.kisi };
  if (durum.mod === 'gece') { if (durum.bitis) t.bitisTarih = durum.bitis; }
  else { if (durum.saat) { t.saat = durum.saat; t.donem = donemi(durum.saat); } t.sureSaat = durum.sure; }
  return t;
}

const takvim = $('r-takvim'), tDug = $('r-tarih'), tYazi = $('r-tarih-yazi');
let ay = durum.tarih ? tarihDen(durum.tarih) : bugun();
ay = new Date(ay.getFullYear(), ay.getMonth(), 1);
function takvimCiz() {
  const b = bugun(), ilk = new Date(ay.getFullYear(), ay.getMonth(), 1), son = new Date(ay.getFullYear(), ay.getMonth() + 1, 0);
  $('r-tk-ay').textContent = `${AYLAR[ay.getMonth()]} ${ay.getFullYear()}`;
  $('r-tk-geri').disabled = ilk <= new Date(b.getFullYear(), b.getMonth(), 1);
  $('r-tk-ileri').disabled = ilk >= new Date(b.getFullYear(), b.getMonth() + 18, 1);
  const izgara = $('r-tk-izgara');
  izgara.replaceChildren();
  for (let i = 0; i < (ilk.getDay() + 6) % 7; i++) izgara.append(document.createElement('span'));
  for (let g = 1; g <= son.getDate(); g++) {
    const d = new Date(ay.getFullYear(), ay.getMonth(), g), k = iso(d);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = String(g);
    btn.dataset.g = k;
    btn.setAttribute('aria-label', uzunTarih(k));
    if (d < b) btn.disabled = true;
    else if (gunDolu(k)) { btn.disabled = true; btn.classList.add('dolu'); btn.setAttribute('aria-label', `${uzunTarih(k)} · ${M.dolu}`); }
    if (k === iso(b)) btn.classList.add('bugun');
    if ((d.getDay() + 6) % 7 > 4) btn.classList.add('hs');
    if (k === durum.tarih || k === durum.bitis) btn.setAttribute('aria-pressed', 'true');
    if (durum.mod === 'gece' && durum.tarih && durum.bitis && k > durum.tarih && k < durum.bitis) btn.classList.add('ara');
    izgara.append(btn);
  }
  $('r-tk-not').textContent = durum.mod === 'gece' ? (!durum.tarih || durum.bitis ? M.binisIlk : M.binisSon) : '';
}
function takvimAc(ac) {
  takvim.hidden = !ac;
  tDug.setAttribute('aria-expanded', String(ac));
  if (ac) takvimCiz();
}
tDug.addEventListener('click', () => takvimAc(takvim.hidden));
$('r-tk-geri').addEventListener('click', () => { ay = new Date(ay.getFullYear(), ay.getMonth() - 1, 1); takvimCiz(); });
$('r-tk-ileri').addEventListener('click', () => { ay = new Date(ay.getFullYear(), ay.getMonth() + 1, 1); takvimCiz(); });
$('r-tk-izgara').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-g]');
  if (!b || b.disabled) return;
  const g = b.dataset.g;
  if (durum.mod === 'gece') {
    if (!durum.tarih || durum.bitis || g <= durum.tarih || geceDolu(durum.tarih, g)) { durum.tarih = g; durum.bitis = ''; }
    else durum.bitis = g;
    takvimCiz();
    if (durum.bitis) setTimeout(() => takvimAc(false), 220);
  } else {
    durum.tarih = g;
    takvimCiz();
    setTimeout(() => takvimAc(false), 200);
  }
  guncelle();
});
addEventListener('click', (e) => { if (!takvim.hidden && !e.target.closest('#r-takvim, #r-tarih, #r-gonder, .yd-mod')) takvimAc(false); });

document.querySelectorAll('.yd-mod button').forEach((b) => b.addEventListener('click', () => {
  durum.mod = b.dataset.mod;
  document.querySelectorAll('.yd-mod button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  durum.bitis = '';
  if (durum.mod === 'gece') takvimAc(true);
  guncelle();
}));
$('r-saat').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-s]');
  if (!b) return;
  durum.saat = durum.saat === b.dataset.s ? '' : b.dataset.s;
  guncelle();
});
document.querySelectorAll('.yd-sayac button').forEach((b) => b.addEventListener('click', () => {
  const n = Number(b.dataset.adim);
  if (b.dataset.hedef === 'sure') durum.sure = Math.min(12, Math.max(YAT.minSaat, durum.sure + n));
  else durum.kisi = Math.min(YAT.kapasite, Math.max(EN_AZ_KISI, durum.kisi + n));
  guncelle();
}));
$('r-ekstra')?.addEventListener('change', (e) => {
  const i = Number(e.target.dataset.i);
  if (e.target.checked) durum.ekstra.add(i);
  else durum.ekstra.delete(i);
  guncelle();
});

function satir(dl, a, b, sinif = '') {
  const dt = document.createElement('dt'), dd = document.createElement('dd');
  dt.textContent = a; dd.textContent = b;
  if (sinif) { dt.className = sinif; dd.className = sinif; }
  dl.append(dt, dd);
}
function guncelle() {
  const gece = durum.mod === 'gece';
  // Ana sayfadan / Kirala & Tur'dan konaklamalı gelindiğinde de seçili mod ve üst bilgi tutarlı görünsün.
  document.querySelectorAll('.yd-mod button').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.mod === durum.mod)));
  const enAz = document.querySelector('.yd-rez-min');
  if (enAz) enAz.hidden = gece;
  tYazi.textContent = durum.tarih ? (gece && durum.bitis ? `${kisaTarih(durum.tarih)} → ${kisaTarih(durum.bitis)}${M.gece(geceSay(durum.tarih, durum.bitis))}` : uzunTarih(durum.tarih)) : gece ? M.binisInis : M.tarihSec;
  tYazi.classList.toggle('bos', !durum.tarih);
  $('r-tarih-ad').textContent = gece ? M.binisAd : M.tarihAd;
  $('r-saat-alan').hidden = gece;
  $('r-sure-alan').hidden = gece || ORG;
  if (!gece && durum.tarih && durum.saat && saatDolu(durum.tarih, durum.saat, durum.sure)) durum.saat = '';
  document.querySelectorAll('#r-saat button').forEach((b) => {
    const dolu = !gece && !!durum.tarih && saatDolu(durum.tarih, b.dataset.s, durum.sure);
    b.disabled = dolu;
    b.classList.toggle('dolu', dolu);
    b.title = dolu ? M.dolu : '';
    b.setAttribute('aria-checked', String(b.dataset.s === durum.saat));
  });
  $('r-saat-not').hidden = gece || !durum.tarih || !document.querySelector('#r-saat button.dolu');
  $('r-sure').textContent = M.saat(durum.sure);
  $('r-kisi').textContent = M.kisi(durum.kisi);
  const kisiSiniri = gece ? Math.min(YAT.kapasite, YAT.konaklama?.kisi ?? YAT.kapasite) : YAT.kapasite;
  if (durum.kisi > kisiSiniri) durum.kisi = kisiSiniri;
  $('r-kisi').textContent = M.kisi(durum.kisi);
  document.querySelector('[data-hedef="sure"][data-adim="-1"]').disabled = durum.sure <= YAT.minSaat;
  document.querySelector('[data-hedef="sure"][data-adim="1"]').disabled = durum.sure >= 12;
  document.querySelector('[data-hedef="kisi"][data-adim="-1"]').disabled = durum.kisi <= EN_AZ_KISI;
  document.querySelector('[data-hedef="kisi"][data-adim="1"]').disabled = durum.kisi >= kisiSiniri;

  // Fiyat: ilandaki fiyat × seçim + ekstralar (kesin tutar kiralama sayfasında sunucuda yeniden hesaplanır).
  const dl = $('r-hesap');
  dl.replaceChildren();
  const ekstraSatirlari = () => {
    let t = 0;
    for (const i of [...durum.ekstra].sort((a, b) => a - b)) {
      const x = EKSTRALAR[i];
      if (!x) continue;
      const tutar = x.birim === 'kisi' ? x.tutar * durum.kisi : x.tutar;
      satir(dl, x.birim === 'kisi' ? `${x.gorunen} · ${M.kisi(durum.kisi)}` : x.gorunen, tl(tutar));
      t += tutar;
    }
    return t;
  };
  if (gece) {
    $('r-fiyat').textContent = tl(YAT.konaklama.gece);
    $('r-birim').textContent = M.geceB;
    if (durum.tarih && durum.bitis) {
      const n = geceSay(durum.tarih, durum.bitis);
      satir(dl, `${tl(YAT.konaklama.gece)} ${M.xGece(n)}`, tl(YAT.konaklama.gece * n));
      const ek = ekstraSatirlari();
      satir(dl, M.toplam, tl(YAT.konaklama.gece * n + ek), 'top');
    }
  } else if (ORG) {
    $('r-fiyat').textContent = tl(YAT.fiyat);
    if (durum.tarih) {
      satir(dl, M.paket, tl(YAT.fiyat));
      const ek = ekstraSatirlari();
      satir(dl, M.yatKira, M.haric);
      satir(dl, M.toplam, tl(YAT.fiyat + ek), 'top');
    }
  } else {
    const sf = saatlikFiyat(durum.saat);
    $('r-fiyat').textContent = tl(sf);
    $('r-birim').textContent = durum.saat ? M.saatB : M.saattenB;
    if (durum.tarih) {
      satir(dl, `${tl(sf)} × ${M.saat(durum.sure)}`, tl(sf * durum.sure));
      const ek = ekstraSatirlari();
      satir(dl, M.kaptan, M.dahil);
      satir(dl, M.toplam, tl(sf * durum.sure + ek), 'top');
    }
  }
  $('r-uyari')?.remove();

  // Sohbet bölümündeki "Talebiniz" özeti
  const liste = $('sohbet-talep-liste');
  liste.replaceChildren();
  const ekle = (ikonAd, metin) => {
    const li = document.createElement('li');
    const kaynak = { takvim: '.yd-sec .ik', saat: '.yd-olcu li:nth-child(6) .ik', kisi: '.yd-olcu li:nth-child(1) .ik', fiyat: '.yd-guvence li:nth-child(1) .ik' }[ikonAd];
    const svg = document.querySelector(kaynak)?.cloneNode(true);
    if (svg) li.append(svg);
    li.append(metin);
    liste.append(li);
  };
  const t = talep();
  if (!t) {
    const li = document.createElement('li');
    li.className = 'bos';
    li.textContent = M.bos;
    liste.append(li);
  } else {
    ekle('takvim', gece && durum.bitis ? `${kisaTarih(durum.tarih)} → ${kisaTarih(durum.bitis)}${M.geceP(geceSay(durum.tarih, durum.bitis))}` : uzunTarih(durum.tarih));
    if (!gece) ekle('saat', `${durum.saat ? `${durum.saat} ${M.kalkis} · ` : ''}${M.saat(durum.sure)}`);
    ekle('kisi', M.kisi(durum.kisi));
  }
  dinleyiciler.forEach((f) => f(t));
}
$('r-gonder').addEventListener('click', () => {
  const eksik = !durum.tarih ? M.onceTarih : durum.mod === 'gece' && !durum.bitis ? M.inis : durum.mod === 'saat' && !durum.saat ? M.saatSec : '';
  $('r-uyari')?.remove();
  if (eksik) {
    const p = document.createElement('p');
    p.id = 'r-uyari';
    p.className = 'yd-uyari';
    p.textContent = eksik;
    $('r-gonder').before(p);
    $('r-gonder').classList.remove('salla');
    void $('r-gonder').offsetWidth;
    $('r-gonder').classList.add('salla');
    if (!durum.tarih || (durum.mod === 'gece' && !durum.bitis)) takvimAc(true);
    return;
  }
  kirala();
});

/** Kiralama sayfasına (Hesabım) seçimle gider: giriş, fiyat onayı ve iyzico ödemesi orada. */
async function kirala() {
  const h = await hizmetKimligi();
  if (!/^[A-Za-z0-9_-]{10,40}:[A-Za-z0-9_-]{10,40}$/.test(h)) {
    const p = document.createElement('p');
    p.id = 'r-uyari';
    p.className = 'yd-uyari';
    p.textContent = M.ornekK;
    $('r-gonder').before(p);
    return;
  }
  const q = new URLSearchParams({ h, tarih: durum.tarih, kisi: String(durum.kisi), dil: DIL });
  if (durum.mod === 'gece') { q.set('mod', 'gece'); q.set('bitis', durum.bitis); }
  else { q.set('saat', durum.saat); if (!ORG) q.set('sure', String(durum.sure)); }
  for (const i of [...durum.ekstra].sort((a, b) => a - b)) if (EKSTRALAR[i]) q.append('e', EKSTRALAR[i].ad);
  const ref = araciKodu();
  if (ref) q.set('ref', ref);
  q.set('geri', location.pathname.split('/').pop() || '');
  $('r-gonder').disabled = true;
  location.href = `${REZ}/kirala.html?${q}`;
}
addEventListener('pageshow', () => { $('r-gonder').disabled = false; });
guncelle();

// Telefonda: rezervasyon kartı görünmüyorken altta fiyat ve "Tarih seç" çubuğu.
if ('IntersectionObserver' in window) {
  const cubuk = $('alt-cubuk');
  let kartGorunur = true, sohbetGorunur = false;
  const yaz = () => cubuk.classList.toggle('gor', !kartGorunur && !sohbetGorunur && scrollY > 400);
  new IntersectionObserver(([e]) => { kartGorunur = e.isIntersecting; yaz(); }).observe(document.querySelector('.yd-rez-kart'));
  new IntersectionObserver(([e]) => { sohbetGorunur = e.isIntersecting; yaz(); }).observe($('sohbet'));
}

// ---------------------------------------------------------------- sohbet kutusu
let kutu = null;
async function hizmetKimligi() {
  if (YAT.hizmet) return YAT.hizmet;
  // Yalnız yerel önizlemede: örnek ilanı taklit ortamındaki bir tekneye bağlar (veri/yerel-hizmet.json, depoda yok).
  if (!YEREL) return '';
  try {
    const r = await fetch('veri/yerel-hizmet.json', { cache: 'no-store' });
    return r.ok ? ((await r.json())[YAT.slug] ?? '') : '';
  } catch { return ''; }
}
function onizleme(el) {
  const svg = (sec) => document.querySelector(sec)?.cloneNode(true);
  const bas = document.createElement('div');
  bas.className = 'yd-onizle';
  bas.innerHTML = `<div class="yd-onizle-bas"><span class="yd-avatar" aria-hidden="true"></span><div><b></b><small></small></div></div>
    <div class="yd-onizle-akis"><div class="yd-onizle-not"><b></b><span></span></div></div>
    <div class="yd-onizle-yaz"><span></span><button type="button" class="yd-cta kucuk" disabled></button></div>`;
  bas.querySelector('.yd-onizle-not b').textContent = M.ornekB;
  bas.querySelector('.yd-onizle-not span').textContent = ORG ? M.ornekMOrg : M.ornekM;
  bas.querySelector('.yd-onizle-yaz span').textContent = M.yaz;
  bas.querySelector('.yd-onizle-yaz button').textContent = M.gonder;
  bas.querySelector('.yd-avatar').textContent = YAT.sahip.bas;
  bas.querySelector('.yd-onizle-bas b').textContent = YAT.sahip.ad;
  bas.querySelector('.yd-onizle-bas small').textContent = `${YAT.ad} · ${M.yanit}`;
  const ikon = svg('.yd-mini-sahip ~ .yd-talep .yd-link .ik') || svg('.yd-cta .ik');
  if (ikon) bas.querySelector('.yd-onizle-not').prepend(ikon);
  el.replaceChildren(bas);
}
(async () => {
  const el = $('sohbet-kutu');
  const h = await hizmetKimligi();
  const m = /^([A-Za-z0-9_-]{10,40}):([A-Za-z0-9_-]{10,40})$/.exec(h);
  if (!m) return onizleme(el);
  try {
    const mod = await import(`${REZ}/gomulu/sohbet-kutu.js`);
    kutu = await mod.kur(el, {
      ortakId: m[1],
      hizmetId: m[2],
      yatAd: YAT.ad,
      sahip: YAT.sahip,
      talep,
      talepDegisti,
      ref: araciKodu(),
      dil: DIL,
      karsi: ORG ? 'organizator' : 'yat',
    });
  } catch (e) {
    console.warn('Sohbet yüklenemedi', e);
    el.replaceChildren();
    const p = document.createElement('p');
    p.className = 'yd-onizle-not';
    p.textContent = M.yuklenmedi;
    el.append(p);
  }
})();

// ---------------------------------------------------------------- dolu zamanlar
// Takvimde dolu günler, kalkış saatlerinde dolu saatler seçilemez (kesin denetim yine kiralamada sunucuda).
$('r-saat-not').textContent = M.doluNot;
(async () => {
  const m = /^([A-Za-z0-9_-]{10,40}):([A-Za-z0-9_-]{10,40})$/.exec(await hizmetKimligi());
  if (!m) return;
  try {
    const { cagir } = await import(`${REZ}/uyg.js`);
    const { araliklar } = await cagir('m.dolu', { ortakId: m[1], hizmetId: m[2] });
    DOLU = Array.isArray(araliklar) ? araliklar.filter((x) => Array.isArray(x) && x.length === 2) : [];
    if (durum.mod === 'gece' && durum.tarih && durum.bitis && geceDolu(durum.tarih, durum.bitis)) durum.bitis = '';
    guncelle();
    if (!takvim.hidden) takvimCiz();
  } catch (e) {
    console.warn('Dolu zamanlar alınamadı', e);
  }
})();
