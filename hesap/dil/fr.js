// Hesap sitesi · Fransızca paket. Sözlük üretilir (dil/fr-sozluk.js); şablonlar ve tarih/tutar yazımı burada.
export { S } from './fr-sozluk.js';

const say = (n, bir, cok) => `${n} ${Number(n) <= 1 ? bir : cok}`;
const AY = { Ocak: 'janvier', Şubat: 'février', Mart: 'mars', Nisan: 'avril', Mayıs: 'mai', Haziran: 'juin', Temmuz: 'juillet', Ağustos: 'août', Eylül: 'septembre', Ekim: 'octobre', Kasım: 'novembre', Aralık: 'décembre' };
const B = ' '; // ? ! : ; öncesi bölünmez boşluk

export const SAYI = {
  para: (tam, kurus) => `${tam.replace(/\./g, ' ')}${kurus ? `,${kurus.padEnd(2, '0')}` : ''}${B}₺`,
  den: (p) => `dès ${p}`,
  AY,
  gunAy: (g, a) => `${g} ${AY[a]}`,
  AY_KISA: { Oca: 'janv.', Şub: 'févr.', Mar: 'mars', Nis: 'avr.', May: 'mai', Haz: 'juin', Tem: 'juil.', Ağu: 'août', Eyl: 'sept.', Eki: 'oct.', Kas: 'nov.', Ara: 'déc.' },
  GUN: { Pazartesi: 'lundi', Salı: 'mardi', Çarşamba: 'mercredi', Perşembe: 'jeudi', Cuma: 'vendredi', Cumartesi: 'samedi', Pazar: 'dimanche' },
  kadar: (n) => `jusqu’à ${n} personnes`,
  kisi: (n) => say(n, 'personne', 'personnes'),
  saat: (n) => say(n, 'heure', 'heures'),
  gun: (n) => say(n, 'jour', 'jours'),
  gece: (n) => say(n, 'nuit', 'nuits'),
};
const sure = (x) => x.replace(/(\d+) gün/, (m, n) => SAYI.gun(n)).replace(/(\d+) saat/, (m, n) => SAYI.saat(n));

export const K = (s) => ({
  teklifBekliyor: (m, n) => `${Number(n) === 1 ? '1 offre attend' : `${n} offres attendent`} la confirmation du client. Une fois confirmées, elles apparaissent ici et dans les contrats.`,
  odemeAlindi: (m, t) => `Paiement reçu${B}; la réservation est définitive. Après la prestation du ${t}, vous pourrez la marquer ici comme «${B}Prestation effectuée${B}».`,
  belgeDogrula: (m, u) => `L’absence de modification de ce document peut être vérifiée sur ${u} avec le numéro de document et le code de vérification.`,
  parmakIzi: `Empreinte (SHA-256)${B}: `,
  iadeIstiyor: (m, t, g) => `Le client souhaite annuler et être remboursé de ${t}. Le prestataire doit approuver la demande ou la refuser en indiquant un motif sous ${g} jours.`,
  iadeOnayladi: (m, t, g) => `Le prestataire a approuvé la demande de remboursement${B}; un document de remboursement de ${t} a été créé. Le remboursement sera envoyé sur le compte du client sous ${g} jours.`,
  iadeYanitsiz: (m, g) => `Le prestataire n’a pas répondu à la demande de remboursement sous ${g} jours. ViraCheck va l’examiner.`,
  iadeBildirilmedi: (m, g) => `Le remboursement n’a pas été signalé sous ${g} jours. ViraCheck va examiner la situation.`,
  ekSure: (m, g) => `ViraCheck a accordé au prestataire ${g} jours supplémentaires pour le remboursement.`,
  sebep: ` Motif${B}: `,
  not: ` Note${B}: `,
  musteriNotu: `Note du client${B}: `,
  reddetti: `Refus du prestataire${B}: `,
  musteri: (m, a) => `Client${B}: ${a}`,
  iadeTalepSoru: (m, t) => `Envoyer une demande de remboursement de ${t}${B}?`,
  iadeSoru: (m, t) => `Rembourser ${t}${B}?`,
  buTutarSoru: `Rembourser ce montant${B}?`,
  iadeGonderdiysen: (m, t) => `Confirmez si vous avez envoyé ${t} sur le compte du document de remboursement. Le dossier se clôt quand le client reçoit l’argent.`,
  iadeGeldiyse: (m, t) => `Confirmez si ${t} est arrivé sur votre compte${B}; l’annulation sera alors terminée.`,
  yanitIptal: (m, g) => `Le prestataire répond sous ${g} jours. En cas d’accord, la réservation est annulée et un document de remboursement est créé.`,
  yanitGun: (m, g) => `Le prestataire répond sous ${g} jours.`,
  gonderirGun: (m, g) => `Le prestataire l’envoie sur votre compte sous ${g} jours.`,
  iptalKurali: (m, k) => `Conditions d’annulation du contrat · ${s(k)}`,
  kuralCumle: (m, k, su, oran, ek) => `Conditions ${s(k).toLowerCase()}${B}: en cas d’annulation au moins ${sure(su)} avant la prestation, ${oran === 'tamamı' ? 'la totalité de l’acompte est remboursée' : 'la moitié de l’acompte est remboursée'}.${ek ? ' ' + ek.trim().replace(/^Hizmete (.+) kaldığı için iade hakkı doğmuyor\.$/, (x, k2) => `Comme il ne reste que ${k2 === 'çok az süre' ? 'très peu de temps' : sure(k2)} avant la prestation, aucun remboursement n’est dû.`) : ''}`,
  odemeYok: 'Aucun paiement n’a été signalé, il n’y a donc rien à rembourser.',
  kaporaYok: 'Aucun acompte n’a été versé pour cette réservation, il n’y a donc rien à rembourser.',
  iadeTutari: (m, t, d) => `Remboursement ${t} · échéance ${d}`,
  enGec: 'au plus tard le ',
  yatSahibiOlarak: 'En tant que propriétaire · ',
  yazisin: (m, a) => `Discuter avec ${a}`,
  icin: (m, a) => `Pour ${a}`,
  isOrtagi: ' · partenaire ViraCheck',
  musteriEk: ' · client',
  belgeGoruldu: (m, t) => `Documents vus par ViraCheck (${t})`,
  ruhsatli: (m, n) => `Capacité autorisée${B}: ${n} personnes`,
  enFazla: (m, n) => `Jusqu’à ${n} personnes (selon licence). Les membres de l’équipe de l’événement restant à bord comptent aussi.`,
  dogrulanmis: 'Compte vérifié ',
  teklifGecerli: (m, a, b) => `Offre valable jusqu’au ${a}. Date de la prestation${B}: ${b}.`,
  uyeBeri2: (m, o, t) => `${o ?? ''}membre depuis ${t}`,
  kapasite: (m, n) => `La capacité autorisée de ce yacht est de ${n} personnes.`,
  konakli: ' (avec nuitée)',
  onay: 'confirmé $1',
});

export const BASLIK = {
  'Hesabım · ViraCheck': 'Mon compte · ViraCheck',
  'Mesajlarım · ViraCheck': 'Mes messages · ViraCheck',
  'Mesaj gönder · ViraCheck': 'Envoyer un message · ViraCheck',
  'Rezervasyon belgesi · ViraCheck': 'Document de réservation · ViraCheck',
  'Hesabınızla devam edin · ViraCheck': 'Continuer avec votre compte · ViraCheck',
};
