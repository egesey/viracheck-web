// Hesap sitesi · Almanca paket. Sözlük üretilir (dil/de-sozluk.js); şablonlar ve tarih/tutar yazımı burada.
// K: ceviri.js'teki kural kimlikleri; işlevler String.replace geri çağrısıdır (ilk bağımsız değişken eşleşmenin tamamı).
export { S } from './de-sozluk.js';

const say = (n, bir, cok) => `${n} ${Number(n) === 1 ? bir : cok}`;
const AY = { Ocak: 'Januar', Şubat: 'Februar', Mart: 'März', Nisan: 'April', Mayıs: 'Mai', Haziran: 'Juni', Temmuz: 'Juli', Ağustos: 'August', Eylül: 'September', Ekim: 'Oktober', Kasım: 'November', Aralık: 'Dezember' };

export const SAYI = {
  para: (tam, kurus) => `${tam}${kurus ? `,${kurus.padEnd(2, '0')}` : ''} ₺`,
  den: (p) => `ab ${p}`,
  AY,
  gunAy: (g, a) => `${g}. ${AY[a]}`,
  AY_KISA: { Oca: 'Jan.', Şub: 'Feb.', Mar: 'März', Nis: 'Apr.', May: 'Mai', Haz: 'Juni', Tem: 'Juli', Ağu: 'Aug.', Eyl: 'Sep.', Eki: 'Okt.', Kas: 'Nov.', Ara: 'Dez.' },
  GUN: { Pazartesi: 'Montag', Salı: 'Dienstag', Çarşamba: 'Mittwoch', Perşembe: 'Donnerstag', Cuma: 'Freitag', Cumartesi: 'Samstag', Pazar: 'Sonntag' },
  kadar: (n) => `bis zu ${n} Gäste`,
  kisi: (n) => say(n, 'Gast', 'Gäste'),
  saat: (n) => say(n, 'Stunde', 'Stunden'),
  gun: (n) => say(n, 'Tag', 'Tage'),
  gece: (n) => say(n, 'Nacht', 'Nächte'),
};
const sure = (x) => x.replace(/(\d+) gün/, (m, n) => SAYI.gun(n)).replace(/(\d+) saat/, (m, n) => SAYI.saat(n));

export const K = (s) => ({
  teklifBekliyor: (m, n) => `${n} ${Number(n) === 1 ? 'Angebot wartet' : 'Angebote warten'} auf die Bestätigung des Gastes. Nach der Bestätigung erscheinen sie hier und unter Verträge.`,
  odemeAlindi: (m, t) => `Zahlung erhalten; die Buchung ist verbindlich. Nach der Leistung am ${t} können Sie sie hier als „Leistung erbracht“ markieren.`,
  belgeDogrula: (m, u) => `Dass dieses Dokument nicht verändert wurde, lässt sich unter ${u} mit Dokumentnummer und Prüfcode kontrollieren.`,
  parmakIzi: 'Fingerabdruck (SHA-256): ',
  iadeIstiyor: (m, t, g) => `Der Gast möchte stornieren und ${t} erstattet bekommen. Der Anbieter sollte den Antrag innerhalb von ${g} Tagen genehmigen oder mit Begründung ablehnen.`,
  iadeOnayladi: (m, t, g) => `Der Anbieter hat den Erstattungsantrag genehmigt; ein Erstattungsdokument über ${t} wurde erstellt. Die Erstattung geht innerhalb von ${g} Tagen auf das vom Gast angegebene Konto.`,
  iadeYanitsiz: (m, g) => `Der Anbieter hat den Erstattungsantrag nicht innerhalb von ${g} Tagen beantwortet. ViraCheck prüft den Fall.`,
  iadeBildirilmedi: (m, g) => `Die Erstattung wurde nicht innerhalb von ${g} Tagen gemeldet. ViraCheck prüft den Fall.`,
  ekSure: (m, g) => `ViraCheck hat dem Anbieter ${g} weitere Tage für die Erstattung gegeben.`,
  sebep: ' Grund: ',
  not: ' Notiz: ',
  musteriNotu: 'Notiz des Gastes: ',
  reddetti: 'Anbieter hat abgelehnt: ',
  musteri: (m, a) => `Gast: ${a}`,
  iadeTalepSoru: (m, t) => `Erstattungsantrag über ${t} senden?`,
  iadeSoru: (m, t) => `${t} erstatten?`,
  buTutarSoru: 'Diesen Betrag erstatten?',
  iadeGonderdiysen: (m, t) => `Bestätigen Sie, wenn Sie ${t} auf das Konto im Erstattungsdokument gesendet haben. Der Vorgang endet, sobald der Gast das Geld erhält.`,
  iadeGeldiyse: (m, t) => `Bestätigen Sie, wenn ${t} auf Ihrem Konto eingegangen ist; die Stornierung wird dann abgeschlossen.`,
  yanitIptal: (m, g) => `Der Anbieter antwortet innerhalb von ${g} Tagen. Bei Genehmigung wird die Buchung storniert und ein Erstattungsdokument erstellt.`,
  yanitGun: (m, g) => `Der Anbieter antwortet innerhalb von ${g} Tagen.`,
  gonderirGun: (m, g) => `Der Anbieter sendet sie innerhalb von ${g} Tagen auf Ihr Konto.`,
  iptalKurali: (m, k) => `Stornobedingungen im Vertrag · ${s(k)}`,
  kuralCumle: (m, k, su, oran, ek) => `${s(k)}: Bei Stornierung mindestens ${sure(su)} vor der Leistung wird ${oran === 'tamamı' ? 'die gesamte Anzahlung' : 'die Hälfte der Anzahlung'} erstattet.${ek ? ' ' + ek.trim().replace(/^Hizmete (.+) kaldığı için iade hakkı doğmuyor\.$/, (x, k2) => `Bis zur Leistung verbleibt ${k2 === 'çok az süre' ? 'nur sehr wenig Zeit' : `nur noch: ${sure(k2)}`}; daher besteht kein Erstattungsanspruch.`) : ''}`,
  odemeYok: 'Es wurde keine Zahlung gemeldet, daher gibt es nichts zu erstatten.',
  kaporaYok: 'Für diese Buchung wurde keine Anzahlung geleistet, daher gibt es nichts zu erstatten.',
  iadeTutari: (m, t, d) => `Erstattung ${t} · Frist ${d}`,
  enGec: 'spätestens ',
  yatSahibiOlarak: 'Als Eigner · ',
  yazisin: (m, a) => `Mit ${a} chatten`,
  icin: (m, a) => `Für ${a}`,
  isOrtagi: ' · ViraCheck-Partner',
  musteriEk: ' · Gast',
  belgeGoruldu: (m, t) => `Dokumente von ViraCheck gesehen (${t})`,
  ruhsatli: (m, n) => `Zugelassene Kapazität: ${n} Gäste`,
  enFazla: (m, n) => `Bis zu ${n} Gäste (laut Zulassung). Mitglieder des Eventteams, die an Bord bleiben, zählen mit.`,
  dogrulanmis: 'Verifiziertes Konto ',
  teklifGecerli: (m, a, b) => `Angebot gültig bis ${a}. Leistungsdatum: ${b}.`,
  uyeBeri2: (m, o, t) => `${o ?? ''}Mitglied seit ${t}`,
  kapasite: (m, n) => `Die zugelassene Kapazität dieser Yacht beträgt ${n} Gäste.`,
  konakli: ' (mit Übernachtung)',
  onay: 'bestätigt $1',
});

export const BASLIK = {
  'Hesabım · ViraCheck': 'Mein Konto · ViraCheck',
  'Mesajlarım · ViraCheck': 'Meine Nachrichten · ViraCheck',
  'Mesaj gönder · ViraCheck': 'Nachricht senden · ViraCheck',
  'Rezervasyon belgesi · ViraCheck': 'Buchungsdokument · ViraCheck',
  'Hesabınızla devam edin · ViraCheck': 'Weiter mit Ihrem Konto · ViraCheck',
};
