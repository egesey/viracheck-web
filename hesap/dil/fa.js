// Hesap sitesi · Farsça paket. Sözlük üretilir (dil/fa-sozluk.js); şablonlar ve tarih/tutar yazımı burada.
// Tarihler miladi (ay adları Farsça); rakamlar Latin; tutar İngilizce biçimde (₺1,500).
export { S } from './fa-sozluk.js';

const AY = { Ocak: 'ژانویه', Şubat: 'فوریه', Mart: 'مارس', Nisan: 'آوریل', Mayıs: 'مه', Haziran: 'ژوئن', Temmuz: 'ژوئیه', Ağustos: 'اوت', Eylül: 'سپتامبر', Ekim: 'اکتبر', Kasım: 'نوامبر', Aralık: 'دسامبر' };

export const SAYI = {
  para: (tam, kurus) => `₺${tam.replace(/\./g, ',')}${kurus ? `.${kurus.padEnd(2, '0')}` : ''}`,
  den: (p) => `از ${p}`,
  AY,
  gunAy: (g, a) => `${g} ${AY[a]}`,
  AY_KISA: AY,
  GUN: { Pazartesi: 'دوشنبه', Salı: 'سه‌شنبه', Çarşamba: 'چهارشنبه', Perşembe: 'پنجشنبه', Cuma: 'جمعه', Cumartesi: 'شنبه', Pazar: 'یکشنبه' },
  kadar: (n) => `تا ${n} نفر`,
  kisi: (n) => `${n} نفر`,
  saat: (n) => `${n} ساعت`,
  gun: (n) => `${n} روز`,
  gece: (n) => `${n} شب`,
};
const sure = (x) => x.replace(/(\d+) gün/, (m, n) => SAYI.gun(n)).replace(/(\d+) saat/, (m, n) => SAYI.saat(n));

export const K = (s) => ({
  teklifBekliyor: (m, n) => `${n} پیشنهاد شما در انتظار تأیید مهمان است. پس از تأیید، اینجا و در قراردادها نمایش داده می‌شود.`,
  odemeAlindi: (m, t) => `پرداخت دریافت شد؛ رزرو قطعی است. پس از انجام خدمت در ${t} می‌توانید اینجا «خدمت انجام شد» را علامت بزنید.`,
  belgeDogrula: (m, u) => `اینکه این سند تغییر نکرده، با شمارهٔ سند و کد تأیید در ${u} قابل بررسی است.`,
  parmakIzi: 'اثر انگشت (SHA-256): ',
  iadeIstiyor: (m, t, g) => `مهمان می‌خواهد رزرو را لغو کند و ${t} بازپرداخت بگیرد. ارائه‌دهنده باید ظرف ${g} روز درخواست را تأیید کند یا با ذکر دلیل رد کند.`,
  iadeOnayladi: (m, t, g) => `ارائه‌دهنده درخواست بازپرداخت را تأیید کرد؛ سند بازپرداخت ${t} ساخته شد. مبلغ ظرف ${g} روز به حسابی که مهمان اعلام کرده فرستاده می‌شود.`,
  iadeYanitsiz: (m, g) => `ارائه‌دهنده ظرف ${g} روز به درخواست بازپرداخت پاسخ نداد. ViraCheck آن را بررسی می‌کند.`,
  iadeBildirilmedi: (m, g) => `بازپرداخت ظرف ${g} روز اعلام نشد. ViraCheck موضوع را بررسی می‌کند.`,
  ekSure: (m, g) => `ViraCheck برای بازپرداخت ${g} روز مهلت بیشتر به ارائه‌دهنده داد.`,
  sebep: ' دلیل: ',
  not: ' یادداشت: ',
  musteriNotu: 'یادداشت مهمان: ',
  reddetti: 'ارائه‌دهنده رد کرد: ',
  musteri: (m, a) => `مهمان: ${a}`,
  iadeTalepSoru: (m, t) => `درخواست بازپرداخت ${t} فرستاده شود؟`,
  iadeSoru: (m, t) => `${t} بازگردانده شود؟`,
  buTutarSoru: 'این مبلغ بازگردانده شود؟',
  iadeGonderdiysen: (m, t) => `اگر ${t} را به حساب درج‌شده در سند بازپرداخت فرستاده‌اید، تأیید کنید. وقتی مهمان پول را دریافت کند بسته می‌شود.`,
  iadeGeldiyse: (m, t) => `اگر ${t} به حسابتان رسیده، تأیید کنید؛ لغو کامل می‌شود.`,
  yanitIptal: (m, g) => `ارائه‌دهنده ظرف ${g} روز پاسخ می‌دهد. در صورت تأیید، رزرو لغو و سند بازپرداخت ساخته می‌شود.`,
  yanitGun: (m, g) => `ارائه‌دهنده ظرف ${g} روز پاسخ می‌دهد.`,
  gonderirGun: (m, g) => `ارائه‌دهنده ظرف ${g} روز مبلغ را به حسابتان می‌فرستد.`,
  iptalKurali: (m, k) => `شرایط لغو در قرارداد · ${s(k)}`,
  kuralCumle: (m, k, su, oran, ek) => `شرایط ${s(k)}: اگر دست‌کم ${sure(su)} پیش از خدمت لغو شود، ${oran === 'tamamı' ? 'کل بیعانه' : 'نیمی از بیعانه'} بازگردانده می‌شود.${ek ? ' ' + ek.trim().replace(/^Hizmete (.+) kaldığı için iade hakkı doğmuyor\.$/, (x, k2) => `چون تا خدمت ${k2 === 'çok az süre' ? 'زمان بسیار کمی' : sure(k2)} مانده، حق بازپرداخت وجود ندارد.`) : ''}`,
  odemeYok: 'پرداختی اعلام نشده است، پس مبلغی برای بازپرداخت وجود ندارد.',
  kaporaYok: 'برای این رزرو بیعانه‌ای گرفته نشده است، پس مبلغی برای بازپرداخت وجود ندارد.',
  iadeTutari: (m, t, d) => `بازپرداخت ${t} · مهلت ${d}`,
  enGec: 'حداکثر تا ',
  yatSahibiOlarak: 'به‌عنوان مالک یات · ',
  yazisin: (m, a) => `گفتگو با ${a}`,
  icin: (m, a) => `برای ${a}`,
  isOrtagi: ' · همکار ViraCheck',
  musteriEk: ' · مهمان',
  belgeGoruldu: (m, t) => `مدارک را ViraCheck دیده است (${t})`,
  ruhsatli: (m, n) => `ظرفیت مجاز: ${n} نفر`,
  enFazla: (m, n) => `حداکثر ${n} نفر (طبق مجوز). اعضای تیم رویداد که روی یات می‌مانند هم حساب می‌شوند.`,
  dogrulanmis: 'حساب تأییدشده ',
  teklifGecerli: (m, a, b) => `پیشنهاد تا ${a} معتبر است. تاریخ خدمت: ${b}.`,
  uyeBeri2: (m, o, t) => `${o ?? ''}عضو از ${t}`,
  kapasite: (m, n) => `ظرفیت مجاز این یات ${n} نفر است.`,
  konakli: ' (با اقامت شبانه)',
  onay: 'تأییدشده $1',
});

export const BASLIK = {
  'Hesabım · ViraCheck': 'حساب من · ViraCheck',
  'Mesajlarım · ViraCheck': 'پیام‌های من · ViraCheck',
  'Mesaj gönder · ViraCheck': 'ارسال پیام · ViraCheck',
  'Rezervasyon belgesi · ViraCheck': 'سند رزرو · ViraCheck',
  'Hesabınızla devam edin · ViraCheck': 'ادامه با حساب شما · ViraCheck',
};
