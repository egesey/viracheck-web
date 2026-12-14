// Hesap sitesi · Arapça paket. Sözlük üretilir (dil/ar-sozluk.js); şablonlar ve tarih/tutar yazımı burada.
// Rakamlar Latin; tutar İngilizce biçimde (₺1,500).
export { S } from './ar-sozluk.js';

const AY = { Ocak: 'يناير', Şubat: 'فبراير', Mart: 'مارس', Nisan: 'أبريل', Mayıs: 'مايو', Haziran: 'يونيو', Temmuz: 'يوليو', Ağustos: 'أغسطس', Eylül: 'سبتمبر', Ekim: 'أكتوبر', Kasım: 'نوفمبر', Aralık: 'ديسمبر' };
/** Arapça sayı + ad: 1 → tekil, 2 → ikil, 3–10 → çoğul, 11+ → tekil (mansub). */
const ar = (n, bir, iki, cok, onBir) => {
  const k = Number(n);
  return k === 1 ? bir : k === 2 ? iki : k >= 3 && k <= 10 ? `${n} ${cok}` : `${n} ${onBir}`;
};

export const SAYI = {
  para: (tam, kurus) => `₺${tam.replace(/\./g, ',')}${kurus ? `.${kurus.padEnd(2, '0')}` : ''}`,
  den: (p) => `من ${p}`,
  AY,
  gunAy: (g, a) => `${g} ${AY[a]}`,
  AY_KISA: AY,
  GUN: { Pazartesi: 'الاثنين', Salı: 'الثلاثاء', Çarşamba: 'الأربعاء', Perşembe: 'الخميس', Cuma: 'الجمعة', Cumartesi: 'السبت', Pazar: 'الأحد' },
  kadar: (n) => `حتى ${n} أشخاص`,
  kisi: (n) => ar(n, 'شخص واحد', 'شخصان', 'أشخاص', 'شخصًا'),
  saat: (n) => ar(n, 'ساعة واحدة', 'ساعتان', 'ساعات', 'ساعة'),
  gun: (n) => ar(n, 'يوم واحد', 'يومان', 'أيام', 'يومًا'),
  gece: (n) => ar(n, 'ليلة واحدة', 'ليلتان', 'ليالٍ', 'ليلة'),
};
const sure = (x) => x.replace(/(\d+) gün/, (m, n) => SAYI.gun(n)).replace(/(\d+) saat/, (m, n) => SAYI.saat(n));
const gunIcinde = (g) => `خلال ${SAYI.gun(g)}`;

export const K = (s) => ({
  teklifBekliyor: (m, n) => `عروض بانتظار تأكيد الضيف: ${n}. بعد التأكيد تظهر هنا وفي العقود.`,
  odemeAlindi: (m, t) => `تم استلام الدفعة؛ الحجز نهائي. بعد تقديم الخدمة في ${t} يمكنك وضع علامة «اكتملت الخدمة» هنا.`,
  belgeDogrula: (m, u) => `يمكن التحقق من أن هذا المستند لم يُغيَّر عبر ${u} باستخدام رقم المستند ورمز التحقق.`,
  parmakIzi: 'البصمة (SHA-256): ',
  iadeIstiyor: (m, t, g) => `يريد الضيف إلغاء الحجز واسترداد ${t}. على مقدّم الخدمة الموافقة على الطلب أو رفضه مع ذكر السبب ${gunIcinde(g)}.`,
  iadeOnayladi: (m, t, g) => `وافق مقدّم الخدمة على طلب الاسترداد؛ وأُنشئ مستند استرداد بمبلغ ${t}. سيُرسَل المبلغ إلى حساب الضيف ${gunIcinde(g)}.`,
  iadeYanitsiz: (m, g) => `لم يرد مقدّم الخدمة على طلب الاسترداد ${gunIcinde(g)}. ستراجعه ViraCheck.`,
  iadeBildirilmedi: (m, g) => `لم يُبلَّغ عن الاسترداد ${gunIcinde(g)}. ستراجع ViraCheck الأمر.`,
  ekSure: (m, g) => `منحت ViraCheck مقدّم الخدمة مهلة إضافية للاسترداد: ${SAYI.gun(g)}.`,
  sebep: ' السبب: ',
  not: ' ملاحظة: ',
  musteriNotu: 'ملاحظة الضيف: ',
  reddetti: 'رفض مقدّم الخدمة: ',
  musteri: (m, a) => `الضيف: ${a}`,
  iadeTalepSoru: (m, t) => `إرسال طلب استرداد بمبلغ ${t}؟`,
  iadeSoru: (m, t) => `إعادة ${t}؟`,
  buTutarSoru: 'إعادة هذا المبلغ؟',
  iadeGonderdiysen: (m, t) => `أكّد إذا أرسلت ${t} إلى الحساب الوارد في مستند الاسترداد. يُغلق السجل عندما يستلم الضيف المبلغ.`,
  iadeGeldiyse: (m, t) => `أكّد إذا وصل ${t} إلى حسابك؛ وعندها يكتمل الإلغاء.`,
  yanitIptal: (m, g) => `يرد مقدّم الخدمة ${gunIcinde(g)}. وإن وافق يُلغى الحجز ويُنشأ مستند استرداد.`,
  yanitGun: (m, g) => `يرد مقدّم الخدمة ${gunIcinde(g)}.`,
  gonderirGun: (m, g) => `يرسل مقدّم الخدمة المبلغ إلى حسابك ${gunIcinde(g)}.`,
  iptalKurali: (m, k) => `سياسة الإلغاء في العقد · ${s(k)}`,
  kuralCumle: (m, k, su, oran, ek) => `سياسة ${s(k)}: عند الإلغاء قبل الخدمة بمدة ${sure(su)} على الأقل يُعاد ${oran === 'tamamı' ? 'العربون كاملًا' : 'نصف العربون'}.${ek ? ' ' + ek.trim().replace(/^Hizmete (.+) kaldığı için iade hakkı doğmuyor\.$/, (x, k2) => `لم يتبقَّ على الخدمة سوى ${k2 === 'çok az süre' ? 'وقت قليل جدًا' : sure(k2)}، لذا لا يستحق استرداد.`) : ''}`,
  odemeYok: 'لم يُبلَّغ عن أي دفعة، لذا لا يوجد مبلغ للاسترداد.',
  kaporaYok: 'لم يُدفع عربون لهذا الحجز، لذا لا يوجد مبلغ للاسترداد.',
  iadeTutari: (m, t, d) => `الاسترداد ${t} · الموعد النهائي ${d}`,
  enGec: 'في موعد أقصاه ',
  yatSahibiOlarak: 'بصفتي مالك يخت · ',
  yazisin: (m, a) => `راسل ${a}`,
  icin: (m, a) => `لـ${a}`,
  isOrtagi: ' · شريك ViraCheck',
  musteriEk: ' · ضيف',
  belgeGoruldu: (m, t) => `اطّلعت ViraCheck على الوثائق (${t})`,
  ruhsatli: (m, n) => `السعة المرخّصة: ${n} أشخاص`,
  enFazla: (m, n) => `حتى ${n} أشخاص (حسب الترخيص). يُحتسب أفراد فريق الفعالية الباقون على المتن أيضًا.`,
  dogrulanmis: 'حساب موثَّق ',
  teklifGecerli: (m, a, b) => `العرض ساري حتى ${a}. تاريخ الخدمة: ${b}.`,
  uyeBeri2: (m, o, t) => `${o ?? ''}عضو منذ ${t}`,
  kapasite: (m, n) => `السعة المرخّصة لهذا اليخت ${n} أشخاص.`,
  konakli: ' (مع المبيت)',
  onay: 'مؤكَّد $1',
});

export const BASLIK = {
  'Hesabım · ViraCheck': 'حسابي · ViraCheck',
  'Mesajlarım · ViraCheck': 'رسائلي · ViraCheck',
  'Mesaj gönder · ViraCheck': 'إرسال رسالة · ViraCheck',
  'Rezervasyon belgesi · ViraCheck': 'مستند الحجز · ViraCheck',
  'Hesabınızla devam edin · ViraCheck': 'المتابعة بحسابك · ViraCheck',
};
