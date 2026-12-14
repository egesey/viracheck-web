// Hesap sitesi · Rusça paket. Sözlük üretilir (dil/ru-sozluk.js); şablonlar ve tarih/tutar yazımı burada.
export { S } from './ru-sozluk.js';

/** Rusça çoğul: 1 гость, 2 гостя, 5 гостей. */
const ru = (n, bir, az, cok) => {
  const k = Math.abs(Number(n)) % 100, b = k % 10;
  return `${n} ${k > 10 && k < 20 ? cok : b === 1 ? bir : b > 1 && b < 5 ? az : cok}`;
};
const AY = { Ocak: 'января', Şubat: 'февраля', Mart: 'марта', Nisan: 'апреля', Mayıs: 'мая', Haziran: 'июня', Temmuz: 'июля', Ağustos: 'августа', Eylül: 'сентября', Ekim: 'октября', Kasım: 'ноября', Aralık: 'декабря' };

export const SAYI = {
  para: (tam, kurus) => `${tam.replace(/\./g, ' ')}${kurus ? `,${kurus.padEnd(2, '0')}` : ''} ₺`,
  den: (p) => `от ${p}`,
  AY,
  AY_YALIN: { Ocak: 'Январь', Şubat: 'Февраль', Mart: 'Март', Nisan: 'Апрель', Mayıs: 'Май', Haziran: 'Июнь', Temmuz: 'Июль', Ağustos: 'Август', Eylül: 'Сентябрь', Ekim: 'Октябрь', Kasım: 'Ноябрь', Aralık: 'Декабрь' },
  gunAy: (g, a) => `${g} ${AY[a]}`,
  AY_KISA: { Oca: 'янв.', Şub: 'февр.', Mar: 'мар.', Nis: 'апр.', May: 'мая', Haz: 'июн.', Tem: 'июл.', Ağu: 'авг.', Eyl: 'сент.', Eki: 'окт.', Kas: 'нояб.', Ara: 'дек.' },
  GUN: { Pazartesi: 'понедельник', Salı: 'вторник', Çarşamba: 'среда', Perşembe: 'четверг', Cuma: 'пятница', Cumartesi: 'суббота', Pazar: 'воскресенье' },
  kadar: (n) => `до ${n} чел.`,
  kisi: (n) => ru(n, 'гость', 'гостя', 'гостей'),
  saat: (n) => ru(n, 'час', 'часа', 'часов'),
  gun: (n) => ru(n, 'день', 'дня', 'дней'),
  gece: (n) => ru(n, 'ночь', 'ночи', 'ночей'),
};
const sure = (x) => x.replace(/(\d+) gün/, (m, n) => SAYI.gun(n)).replace(/(\d+) saat/, (m, n) => SAYI.saat(n));
const gunIcinde = (g) => `в течение ${ru(g, 'дня', 'дней', 'дней')}`;

export const K = (s) => ({
  teklifBekliyor: (m, n) => `Ждут подтверждения гостя: ${ru(n, 'предложение', 'предложения', 'предложений')}. После подтверждения они появятся здесь и в разделе договоров.`,
  odemeAlindi: (m, t) => `Оплата получена; бронирование окончательное. После оказания услуги (${t}) здесь можно отметить «Услуга оказана».`,
  belgeDogrula: (m, u) => `Что документ не изменялся, можно проверить на ${u} по номеру документа и коду проверки.`,
  parmakIzi: 'Отпечаток (SHA-256): ',
  iadeIstiyor: (m, t, g) => `Гость хочет отменить бронирование и получить возврат ${t}. Исполнитель должен одобрить запрос или отклонить его с указанием причины ${gunIcinde(g)}.`,
  iadeOnayladi: (m, t, g) => `Исполнитель одобрил запрос на возврат; создан документ о возврате на ${t}. Возврат будет отправлен на счёт гостя ${gunIcinde(g)}.`,
  iadeYanitsiz: (m, g) => `Исполнитель не ответил на запрос о возврате ${gunIcinde(g)}. ViraCheck рассмотрит его.`,
  iadeBildirilmedi: (m, g) => `Возврат не был подтверждён ${gunIcinde(g)}. ViraCheck рассмотрит вопрос.`,
  ekSure: (m, g) => `ViraCheck дал исполнителю ещё ${ru(g, 'день', 'дня', 'дней')} на возврат.`,
  sebep: ' Причина: ',
  not: ' Комментарий: ',
  musteriNotu: 'Комментарий гостя: ',
  reddetti: 'Исполнитель отклонил: ',
  musteri: (m, a) => `Гость: ${a}`,
  iadeTalepSoru: (m, t) => `Отправить запрос на возврат ${t}?`,
  iadeSoru: (m, t) => `Вернуть ${t}?`,
  buTutarSoru: 'Вернуть эту сумму?',
  iadeGonderdiysen: (m, t) => `Подтвердите, если отправили ${t} на счёт из документа о возврате. Запись закроется, когда гость получит деньги.`,
  iadeGeldiyse: (m, t) => `Подтвердите, если ${t} поступили на ваш счёт; отмена будет завершена.`,
  yanitIptal: (m, g) => `Исполнитель ответит ${gunIcinde(g)}. При одобрении бронирование отменяется и создаётся документ о возврате.`,
  yanitGun: (m, g) => `Исполнитель ответит ${gunIcinde(g)}.`,
  gonderirGun: (m, g) => `Исполнитель отправит деньги на ваш счёт ${gunIcinde(g)}.`,
  iptalKurali: (m, k) => `Условия отмены в договоре · ${s(k)}`,
  kuralCumle: (m, k, su, oran, ek) => `${s(k)} условия: при отмене не позднее чем за ${sure(su)} до услуги возвращается ${oran === 'tamamı' ? 'весь задаток' : 'половина задатка'}.${ek ? ' ' + ek.trim().replace(/^Hizmete (.+) kaldığı için iade hakkı doğmuyor\.$/, (x, k2) => `До услуги осталось ${k2 === 'çok az süre' ? 'слишком мало времени' : sure(k2)}, поэтому возврат не положен.`) : ''}`,
  odemeYok: 'Об оплате не сообщалось, поэтому возвращать нечего.',
  kaporaYok: 'Задаток по этому бронированию не вносился, поэтому возвращать нечего.',
  iadeTutari: (m, t, d) => `Возврат ${t} · срок ${d}`,
  enGec: 'не позднее ',
  yatSahibiOlarak: 'Как владелец яхты · ',
  yazisin: (m, a) => `Переписка: ${a}`,
  icin: (m, a) => `Для: ${a}`,
  isOrtagi: ' · партнёр ViraCheck',
  musteriEk: ' · гость',
  belgeGoruldu: (m, t) => `Документы видел ViraCheck (${t})`,
  ruhsatli: (m, n) => `Вместимость по лицензии: ${n} чел.`,
  enFazla: (m, n) => `Не более ${n} чел. (по лицензии). Члены команды мероприятия, остающиеся на борту, тоже учитываются.`,
  dogrulanmis: 'Проверенный счёт ',
  teklifGecerli: (m, a, b) => `Предложение действует до ${a}. Дата услуги: ${b}.`,
  uyeBeri2: (m, o, t) => `${o ?? ''}дата регистрации: ${t}`,
  kapasite: (m, n) => `Вместимость этой яхты по лицензии — ${n} чел.`,
  konakli: ' (с ночёвкой)',
  onay: 'подтверждено $1',
});

export const BASLIK = {
  'Hesabım · ViraCheck': 'Мой аккаунт · ViraCheck',
  'Mesajlarım · ViraCheck': 'Мои сообщения · ViraCheck',
  'Mesaj gönder · ViraCheck': 'Отправить сообщение · ViraCheck',
  'Rezervasyon belgesi · ViraCheck': 'Документ бронирования · ViraCheck',
  'Hesabınızla devam edin · ViraCheck': 'Продолжить с аккаунтом · ViraCheck',
};
