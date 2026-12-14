// Hesap sitesi · İspanyolca paket. Sözlük üretilir (dil/es-sozluk.js); şablonlar ve tarih/tutar yazımı burada.
export { S } from './es-sozluk.js';

const say = (n, bir, cok) => `${n} ${Number(n) === 1 ? bir : cok}`;
const AY = { Ocak: 'enero', Şubat: 'febrero', Mart: 'marzo', Nisan: 'abril', Mayıs: 'mayo', Haziran: 'junio', Temmuz: 'julio', Ağustos: 'agosto', Eylül: 'septiembre', Ekim: 'octubre', Kasım: 'noviembre', Aralık: 'diciembre' };

export const SAYI = {
  para: (tam, kurus) => `${tam}${kurus ? `,${kurus.padEnd(2, '0')}` : ''} ₺`,
  den: (p) => `desde ${p}`,
  AY,
  gunAy: (g, a) => `${g} de ${AY[a]}`,
  AY_KISA: { Oca: 'ene.', Şub: 'feb.', Mar: 'mar.', Nis: 'abr.', May: 'may.', Haz: 'jun.', Tem: 'jul.', Ağu: 'ago.', Eyl: 'sept.', Eki: 'oct.', Kas: 'nov.', Ara: 'dic.' },
  GUN: { Pazartesi: 'lunes', Salı: 'martes', Çarşamba: 'miércoles', Perşembe: 'jueves', Cuma: 'viernes', Cumartesi: 'sábado', Pazar: 'domingo' },
  kadar: (n) => `hasta ${n} personas`,
  kisi: (n) => say(n, 'persona', 'personas'),
  saat: (n) => say(n, 'hora', 'horas'),
  gun: (n) => say(n, 'día', 'días'),
  gece: (n) => say(n, 'noche', 'noches'),
};
const sure = (x) => x.replace(/(\d+) gün/, (m, n) => SAYI.gun(n)).replace(/(\d+) saat/, (m, n) => SAYI.saat(n));

export const K = (s) => ({
  teklifBekliyor: (m, n) => `${Number(n) === 1 ? '1 oferta espera' : `${n} ofertas esperan`} la confirmación del cliente. Una vez confirmadas, aparecen aquí y en los contratos.`,
  odemeAlindi: (m, t) => `Pago recibido; la reserva es firme. Después del servicio del ${t}, puedes marcarla aquí como «Servicio completado».`,
  belgeDogrula: (m, u) => `Que este documento no se ha modificado puede comprobarse en ${u} con el número de documento y el código de verificación.`,
  parmakIzi: 'Huella (SHA-256): ',
  iadeIstiyor: (m, t, g) => `El cliente quiere cancelar y recibir un reembolso de ${t}. El proveedor debe aprobar la solicitud o rechazarla indicando el motivo en un plazo de ${g} días.`,
  iadeOnayladi: (m, t, g) => `El proveedor aprobó la solicitud de reembolso; se creó un documento de reembolso por ${t}. El reembolso se enviará a la cuenta del cliente en un plazo de ${g} días.`,
  iadeYanitsiz: (m, g) => `El proveedor no respondió a la solicitud de reembolso en ${g} días. ViraCheck la revisará.`,
  iadeBildirilmedi: (m, g) => `El reembolso no se notificó en el plazo de ${g} días. ViraCheck lo revisará.`,
  ekSure: (m, g) => `ViraCheck dio al proveedor ${g} días más para el reembolso.`,
  sebep: ' Motivo: ',
  not: ' Nota: ',
  musteriNotu: 'Nota del cliente: ',
  reddetti: 'El proveedor rechazó: ',
  musteri: (m, a) => `Cliente: ${a}`,
  iadeTalepSoru: (m, t) => `¿Enviar una solicitud de reembolso de ${t}?`,
  iadeSoru: (m, t) => `¿Reembolsar ${t}?`,
  buTutarSoru: '¿Reembolsar este importe?',
  iadeGonderdiysen: (m, t) => `Confirma si enviaste ${t} a la cuenta del documento de reembolso. Se cierra cuando el cliente recibe el dinero.`,
  iadeGeldiyse: (m, t) => `Confirma si ${t} llegó a tu cuenta; la cancelación se completará.`,
  yanitIptal: (m, g) => `El proveedor responde en un plazo de ${g} días. Si lo aprueba, la reserva se cancela y se crea un documento de reembolso.`,
  yanitGun: (m, g) => `El proveedor responde en un plazo de ${g} días.`,
  gonderirGun: (m, g) => `El proveedor lo envía a tu cuenta en un plazo de ${g} días.`,
  iptalKurali: (m, k) => `Política de cancelación del contrato · ${s(k)}`,
  kuralCumle: (m, k, su, oran, ek) => `Política ${s(k).toLowerCase()}: si se cancela al menos ${sure(su)} antes del servicio, se devuelve ${oran === 'tamamı' ? 'toda la señal' : 'la mitad de la señal'}.${ek ? ' ' + ek.trim().replace(/^Hizmete (.+) kaldığı için iade hakkı doğmuyor\.$/, (x, k2) => `Como ${k2 === 'çok az süre' ? 'falta muy poco tiempo' : /^1 /.test(sure(k2)) ? `falta ${sure(k2)}` : `faltan ${sure(k2)}`} para el servicio, no corresponde reembolso.`) : ''}`,
  odemeYok: 'No se ha notificado ningún pago, así que no hay nada que reembolsar.',
  kaporaYok: 'En esta reserva no se cobró señal, así que no hay nada que reembolsar.',
  iadeTutari: (m, t, d) => `Reembolso ${t} · fecha límite ${d}`,
  enGec: 'como tarde el ',
  yatSahibiOlarak: 'Como propietario · ',
  yazisin: (m, a) => `Chatea con ${a}`,
  icin: (m, a) => `Para ${a}`,
  isOrtagi: ' · socio de ViraCheck',
  musteriEk: ' · cliente',
  belgeGoruldu: (m, t) => `Documentos vistos por ViraCheck (${t})`,
  ruhsatli: (m, n) => `Capacidad autorizada: ${n} personas`,
  enFazla: (m, n) => `Hasta ${n} personas (según licencia). También cuentan los miembros del equipo del evento que se quedan a bordo.`,
  dogrulanmis: 'Cuenta verificada ',
  teklifGecerli: (m, a, b) => `Oferta válida hasta el ${a}. Fecha del servicio: ${b}.`,
  uyeBeri2: (m, o, t) => `${o ?? ''}miembro desde ${t}`,
  kapasite: (m, n) => `La capacidad autorizada de este yate es de ${n} personas.`,
  konakli: ' (con noche a bordo)',
  onay: 'confirmado $1',
});

export const BASLIK = {
  'Hesabım · ViraCheck': 'Mi cuenta · ViraCheck',
  'Mesajlarım · ViraCheck': 'Mis mensajes · ViraCheck',
  'Mesaj gönder · ViraCheck': 'Enviar mensaje · ViraCheck',
  'Rezervasyon belgesi · ViraCheck': 'Documento de reserva · ViraCheck',
  'Hesabınızla devam edin · ViraCheck': 'Continuar con tu cuenta · ViraCheck',
};
