// Rezervasyon sitesinin dili (Türkçe, İngilizce ve ek diller: de, ru, ar, fa, fr, es).
//
// Dil: adresteki ?dil=tr|en (ana sitedeki Hesabım bağlantısı sayfanın diliyle gelir) → kayıtlı seçim →
// tarayıcı dili. Yönetim ve iş ortağı panelleri her zaman Türkçedir.
//
// Sayfalar Türkçe üretilir; İngilizcede bu modül ekrana gelen metni çevirir: sabit arayüz metinleri sözlükten,
// tarih, tutar, süre, kişi sayısı ve değişken içeren cümleler kurallarla. Kullanıcıların yazdığı mesajlar
// (.gk-balon), sözleşme maddeleri (.belge .madde: hukuki metin Türkçe kalır), giriş alanları ve
// [data-ceviri="yok"] işaretli yerler çevrilmez. Sunucudan gelen durum adları, sohbetteki sistem notları ve
// bilinen hata mesajları da aynı sözlükle çevrilir.
// Ek diller İngilizce üzerinden gider: Türkçe → İngilizce (bu dosya) → o dil (dil/<kod>.js: İngilizce metin → çeviri,
// cümle kuralları için şablonlar, tarih/tutar/sayı yazımı). Ek dilde karşılığı olmayan metin İngilizce görünür.

const ANAHTAR = 'vc.dil';
// Hesap sitesinin kökü (yayında /hesap/). Ana siteyle aynı alan adında olduğu için köken değil, yol karşılaştırılır.
const KOK_YOL = new URL('./', import.meta.url).pathname;
const TR_SAYFA = /^(yonetim|ortak|davet)/.test(location.pathname.slice(KOK_YOL.length));
// Modül ana sitedeki sohbet kutusuna da yüklenir; orada sayfaya dokunulmaz (kutunun kendi dili var).
const KENDI_SITEMIZ = new URL(import.meta.url).origin === location.origin && location.pathname.startsWith(KOK_YOL);

export const DILLER = ['tr', 'en', 'de', 'ru', 'ar', 'fa', 'fr', 'es'];
export const DIL_ADI = { tr: 'Türkçe', en: 'English', de: 'Deutsch', ru: 'Русский', ar: 'العربية', fa: 'فارسی', fr: 'Français', es: 'Español' };
const EK_DILLER = DILLER.slice(2);
function dilBul() {
  const p = new URLSearchParams(location.search).get('dil');
  if (DILLER.includes(p)) {
    try { localStorage.setItem(ANAHTAR, p); } catch { /* özel pencere */ }
    return p;
  }
  try {
    const k = localStorage.getItem(ANAHTAR);
    if (DILLER.includes(k)) return k;
  } catch { /* özel pencere */ }
  const t = (navigator.language || '').slice(0, 2).toLowerCase();
  return DILLER.includes(t) ? t : 'en';
}
export const DIL = TR_SAYFA || !KENDI_SITEMIZ ? 'tr' : dilBul();
/** Sayfa Türkçe değil (çeviri açık). Ek dillerde de doğru: "sözleşme Türkçe" notları vb. */
export const EN = DIL !== 'tr';
/** Ek dilin paketi (yoksa null): { S: İngilizce→çeviri, K: cümle şablonları, SAYI: tarih/tutar/sayı, BASLIK }. */
const X = EK_DILLER.includes(DIL) ? await import(`./dil/${DIL}.js`) : null;

/** Dili değiştirir ve sayfayı yeniden yükler (adresteki ?dil= de güncellenir). */
export function dilDegistir(d) {
  try { localStorage.setItem(ANAHTAR, d); } catch { /* özel pencere */ }
  const u = new URL(location.href);
  u.searchParams.set('dil', d);
  location.replace(u.href);
}

// ------------------------------------------------------------------ sözlük (tam eşleşme)
const S = {
  // ortak / üst şerit / giriş
  'Bir hata oluştu. Lütfen yeniden deneyin.': 'Something went wrong. Please try again.',
  'Giriş yapılamadı. Lütfen yeniden deneyin.': 'Sign-in failed. Please try again.',
  'Devam etmek için giriş yapın. Şifre oluşturmanız gerekmez.': 'Sign in to continue. No password needed.',
  'Giriş': 'Sign in',
  'Tek dokunuşla giriş': 'One-tap sign-in',
  'Google ile devam et': 'Continue with Google',
  'Apple ile devam et': 'Continue with Apple',
  'Girişle yalnızca adınız ve e-postanız alınır; kart ya da şifre bilgisi istenmez.': 'Signing in shares only your name and email; no card or password is ever requested.',
  'KVKK aydınlatma metni': 'Privacy policy',
  'Kirala & Tur': 'Charter & Tours',
  'Organizasyon': 'Events',
  'Sahibinden yatlar': 'Yachts from owners',
  'Hava': 'Weather',
  'Koylar': 'Coves',
  'Mesajlar': 'Messages',
  'Hesabım': 'My account',
  'Çıkış': 'Sign out',
  'Giriş yap': 'Sign in',
  'Menü': 'Menu',
  '← ViraCheck ana sayfa': '← ViraCheck home',
  'ViraCheck ana sayfa': 'ViraCheck home',
  'Site': 'Site',
  'Yükleniyor…': 'Loading…',
  'Yat sahibinin telefonu': 'Owner’s phone',
  'Sözleşmedeki numara. Buluşma, rota ve hava durumu için arayabilirsiniz.': 'The number in your contract. Call about the meeting point, route or weather.',
  'Ara': 'Call',
  'Vazgeç': 'Cancel',
  'Evet': 'Yes',
  'Kapat': 'Close',
  'Gönder': 'Send',
  'Gönderiliyor…': 'Sending…',
  // durumlar (sunucu)
  'Onay bekliyor': 'Awaiting confirmation',
  'Onaylandı · ödeme bekleniyor': 'Confirmed · awaiting payment',
  'Müşteri ödemeyi bildirdi': 'Guest reported payment',
  'Ödeme alındı': 'Payment received',
  'Tamamlandı': 'Completed',
  'İptal edildi': 'Cancelled',
  'Teklif geri çekildi': 'Offer withdrawn',
  'Teklifin süresi doldu': 'Offer expired',
  'İade talebi hizmet verende': 'Refund request with the provider',
  'İptal edildi · iade bekleniyor': 'Cancelled · refund due',
  'Hizmet veren iadeyi yaptı': 'Provider sent the refund',
  'İptal edildi · iade tamamlandı': 'Cancelled · refunded',
  'İptal edildi · iade yok': 'Cancelled · no refund',
  'Uyuşmazlık · ViraCheck inceliyor': 'Under review by ViraCheck',
  'İptal edildi · ViraCheck kapattı': 'Cancelled · closed by ViraCheck',
  'Sohbet açık': 'Chat open',
  // zaman dilimleri
  'Gündüz': 'Daytime', 'Gün batımı': 'Sunset', 'Gece': 'Evening', 'Sabah': 'Morning', 'Öğleden sonra': 'Afternoon', 'Tam gün': 'Full day', 'Öğle': 'Midday', 'Akşam': 'Evening', 'Fark etmez': 'Any time',
  'Bugün': 'Today', 'Dün': 'Yesterday',
  // Hesabım
  'Yat kiralama': 'Yacht charter',
  'Sözleşme': 'Contract',
  'İptal / iade': 'Cancel / refund',
  'İade talebini yanıtla': 'Answer refund request',
  'İade belgesi': 'Refund document',
  'İncele ve onayla': 'Review and confirm',
  'Kiralamalarınız,': 'Your charters,',
  'tek yerde.': 'in one place.',
  'Yaklaşan ve geçmiş yat kiralamalarınız, organizasyonlarınız, onayladığınız sözleşmeler ve yat sahipleriyle mesajlarınız burada. Şifre oluşturmanız gerekmez.': 'Your upcoming and past yacht charters, events, confirmed contracts and messages with owners, all here. No password needed.',
  'Profilinizi görmek için giriş yapın.': 'Sign in to see your profile.',
  'Yat sahibi olarak': 'As yacht owner',
  'Kiralayan olarak': 'As guest',
  'Hangi taraf': 'Which side',
  'Yaklaşan': 'Upcoming',
  'Geçmiş kiralama': 'Past charters',
  'Geçmiş kiralamalar': 'Past charters',
  'Organizasyonlar': 'Events',
  'Sözleşmeler': 'Contracts',
  'Onayınızı bekliyor': 'Awaiting your confirmation',
  'İş ortağı paneli': 'Partner panel',
  'Yatlara göz at': 'Browse yachts',
  'Organizasyonlara bak': 'See events',
  'Yaklaşan rezervasyonunuz yok': 'No upcoming bookings',
  'Müşteri teklifinizi onayladığında rezervasyon burada görünür.': 'When a guest confirms your offer, the booking appears here.',
  'Henüz geçmiş kiralama yok': 'No past charters yet',
  'Gerçekleşen kiralamalarınız sözleşmeleriyle birlikte burada saklanır.': 'Completed charters are kept here with their contracts.',
  'Henüz organizasyon yok': 'No events yet',
  'Onaylanan organizasyon rezervasyonlarınız burada listelenir.': 'Your confirmed event bookings are listed here.',
  'Onaylanmış sözleşme yok': 'No confirmed contracts',
  'Müşterinin onayladığı sözleşmeler burada saklanır; istediğiniz zaman açıp yazdırabilirsiniz.': 'Contracts confirmed by guests are kept here; open or print them any time.',
  'Henüz mesaj yok': 'No messages yet',
  'Müşteriler yatınızın sayfasından yazdığında mesajlar burada görünür.': 'When guests write from your yacht’s page, their messages appear here.',
  'Bir yat seçip tarihinizi yazın; yat sahibiyle anlaştığınızda sözleşmeyi onaylarsınız ve rezervasyonunuz burada görünür.': 'Choose a yacht and your date; once you agree with the owner you confirm the contract and your booking appears here.',
  'Henüz geçmiş kiralamanız yok': 'No past charters yet',
  'Tamamlanan yat kiralamalarınız sözleşmeleriyle birlikte burada saklanır.': 'Your completed yacht charters are kept here with their contracts.',
  'Henüz organizasyonunuz yok': 'No events yet',
  'Teknede doğum günü, evlilik teklifi gibi organizasyonlarınız burada listelenir.': 'Events such as birthdays or proposals on board are listed here.',
  'Onaylanmış sözleşmeniz yok': 'No confirmed contracts yet',
  'Yat sahibinin teklifini onayladığınızda sözleşmeniz burada saklanır; istediğiniz zaman açıp yazdırabilirsiniz.': 'When you confirm an owner’s offer, the contract is kept here; open or print it any time.',
  'Henüz mesajınız yok': 'No messages yet',
  'Bir yatın sayfasında tarih seçip yat sahibine yazabilirsiniz.': 'Choose a date on a yacht’s page and write to the owner.',
  'Müşterinin onayladığı sözleşmeler numaralıdır ve değiştirilemez.': 'Contracts confirmed by guests are numbered and cannot be changed.',
  'Onayladığınız sözleşmeler numaralıdır ve değiştirilemez. Ödemeyi yalnızca sözleşmede yazan hesaba yapın.': 'Your confirmed contracts are numbered and cannot be changed. Pay only into the account written in the contract.',
  'Bütün mesajlar': 'All messages',
  'Yönetim': 'Admin',
  'Hesap': 'Account',
  'Google hesabınızla giriş yapıyorsunuz. Yat sahiplerine yalnızca adınız görünür; e-postanız yalnızca onayladığınız sözleşmede yer alır.': 'You are signed in with Google. Owners see only your name; your email appears only on contracts you confirm.',
  'Kişisel veriler': 'Privacy',
  'Çıkış yap': 'Sign out',
  'Hesabınızdan çıkış yapılsın mı?': 'Sign out of your account?',
  'Hesabım ve yat sayfalarındaki sohbetler bu cihazda kapanır. Mesajlarınız ve sözleşmeleriniz silinmez; yeniden giriş yapınca hepsi yerinde olur.': 'My account and the chats on yacht pages are closed on this device. Your messages and contracts are not deleted; they will all be there when you sign in again.',
  'Evet, çıkış yap': 'Yes, sign out',
  'Toplam': 'Total',
  'Kapora': 'Deposit',
  'Komisyon': 'Commission',
  'Organizasyon (yaklaşık)': 'Event (approx.)',
  // Mesajlar
  'Yazışmalarınız,': 'Your conversations,',
  'Yat sahipleri ve organizatörlerle ViraCheck üzerinden yazışırsınız; teklif ve rezervasyon sözleşmesi de aynı sohbete gelir.': 'You chat with owners and organisers on ViraCheck; the offer and the booking contract arrive in the same chat.',
  'Mesajlarınızı görmek için giriş yapın.': 'Sign in to see your messages.',
  'Tümü': 'All',
  'Okunmamış': 'Unread',
  'Ayrıntılar': 'Details',
  'Sohbetler': 'Chats',
  'Okunmamış mesaj yok.': 'No unread messages.',
  'Henüz bir sohbetiniz yok. Bir yatın sayfasında tarih seçip yat sahibine yazabilirsiniz.': 'No chats yet. Choose a date on a yacht’s page and write to the owner.',
  'Müşteri': 'Guest',
  'Bir sohbet seçin': 'Choose a chat',
  'Yat sahibiyle ya da müşterinizle yazışmalarınız, teklifler ve sözleşmeler burada.': 'Your chats with owners or guests, offers and contracts are here.',
  'Sohbet açılamadı': 'The chat could not be opened',
  'Mesajınızı yazın…': 'Write your message…',
  'Mesaj': 'Message',
  'Telefon, IBAN, e-posta ve bağlantı paylaşılamaz. Ödeme bilgisi yalnızca onaylanan sözleşmede yer alır.': 'Phone numbers, IBANs, email addresses and links cannot be shared. Payment details appear only in the confirmed contract.',
  'Müşteri talebi': 'Guest request',
  'Talep': 'Request',
  'Teklifler': 'Offers',
  'Yat': 'Yacht',
  'Kayıtlı yazışma': 'Chat on record',
  'Mesajlar şifreli saklanır; telefon ve IBAN paylaşılamaz.': 'Messages are stored encrypted; phone numbers and IBANs cannot be shared.',
  'Teklif onaylanınca numaralı, değiştirilemez sözleşme oluşur.': 'Once an offer is confirmed, a numbered contract is created that cannot be changed.',
  'Ödeme': 'Payment',
  'ViraCheck ödeme almaz; ödeme sözleşmedeki doğrulanmış hesaba yapılır.': 'ViraCheck takes no payments; you pay into the verified account in the contract.',
  'Teklif hazırla': 'Prepare offer',
  'Sözleşmeyi incele ve onayla': 'Review and confirm the contract',
  'Ödemeyi yaptım': 'I have paid',
  'Ödemeyi yaptınız mı?': 'Have you paid?',
  'Yalnızca sözleşmede yazan, doğrulanmış hesaba yapılan ödemeyi bildirin. Hizmet veren ödemenin geldiğini onaylar.': 'Report only a payment into the verified account written in the contract. The provider confirms receipt.',
  'Evet, ödedim': 'Yes, I have paid',
  'Geri çek': 'Withdraw',
  'Teklif geri çekilsin mi?': 'Withdraw this offer?',
  'Müşteri bu teklifi artık onaylayamaz. İsterseniz sonra yeni bir teklif hazırlayabilirsiniz.': 'The guest can no longer confirm this offer. You can prepare a new one later.',
  'Evet, geri çek': 'Yes, withdraw',
  'Ödeme geldi': 'Payment received',
  'Ödeme hesabınıza geldi mi?': 'Has the payment reached your account?',
  'Onaylayınca müşteriye ödemenin alındı bildirilir.': 'Once you confirm, the guest is told the payment was received.',
  'Onaylayınca müşteriye ödemenin alındığı bildirilir.': 'Once you confirm, the guest is told the payment was received.',
  'Evet, geldi': 'Yes, received',
  'Sözleşmeyi aç': 'Open contract',
  'Bu teklif artık geçerli değil.': 'This offer is no longer valid.',
  'Rezervasyon teklifi': 'Booking offer',
  'Anlaştığınızda teklifi buradan hazırlayın; sohbete kart olarak düşer.': 'When you agree, prepare the offer here; it appears in the chat as a card.',
  'Yat sahibi teklif gönderdiğinde burada ve sohbette görünür.': 'When the owner sends an offer, it appears here and in the chat.',
  'Sohbete dön': 'Back to chat',
  'Rezervasyon sözleşmesi': 'Booking contract',
  'Bu tekne ya da hizmet şu an pasif. ViraCheck ile iletişime geçin.': 'This yacht or service is currently inactive. Please contact ViraCheck.',
  'Sohbetteki tekne': 'Yacht in this chat',
  // belge
  'Belge numarası eksik.': 'Document number missing.',
  'Belgeyi görmek için giriş yapın.': 'Sign in to see the document.',
  'Belge hazırlanıyor…': 'Preparing the document…',
  'PDF olarak kaydet / yazdır': 'Save as PDF / print',
  'Ödeme hesabıma geçti': 'Payment received in my account',
  'Hizmet tamamlandı': 'Service completed',
  '← Rezervasyonlarım': '← My bookings',
  'Ödemeyi yalnızca aşağıda "Ödeme hesabı" maddesinde yazan IBAN’a yapın. Ödedikten sonra "Ödemeyi yaptım" düğmesine basın.': 'Pay only into the IBAN in the “Ödeme hesabı” (payment account) clause below. After paying, press “I have paid”.',
  'Rezervasyon Belgesi': 'Booking Document',
  'Belge no': 'Document no.',
  'Doğrulama kodu': 'Verification code',
  'Belge şablonu hukuki inceleme aşamasındadır (taslak sürüm).': 'The document template is under legal review (draft version).',
  'ViraCheck, tarafları buluşturan aracı hizmet sağlayıcıdır; bu sözleşmenin tarafı değildir ve ödeme almaz.': 'ViraCheck is an intermediary that brings the parties together; it is not a party to this contract and takes no payments.',
  '← Rezervasyon sözleşmesi': '← Booking contract',
  'İade Belgesi': 'Refund Document',
  'ViraCheck, tarafları buluşturan aracı hizmet sağlayıcıdır; ödeme almaz ve iadeye aracılık etmez.': 'ViraCheck is an intermediary that brings the parties together; it takes no payments and does not handle refunds.',
  // yeni mesaj
  'İlan bilgisi eksik. Lütfen ilandaki “Mesaj gönder” düğmesini yeniden kullanın.': 'Listing details are missing. Please use the “Send message” button on the listing again.',
  'Sahibinden yat': 'Yacht from owner',
  'Nasıl ilerler?': 'How it works',
  '1 · Yazışın': '1 · Chat',
  'Sorularınızı burada sorun; mesajlar kayıtlı kalır. Telefon ya da hesap numarası paylaşmanıza gerek yok.': 'Ask your questions here; messages stay on record. No need to share a phone or account number.',
  '2 · Teklifi onaylayın': '2 · Confirm the offer',
  'Anlaşınca hizmet veren teklifi sohbete gönderir. Belgeyi okuyup onayladığınızda rezervasyon kayıt altına girer.': 'Once you agree, the provider sends the offer in the chat. When you read and confirm the document, the booking is recorded.',
  '3 · Ödemeyi yapın': '3 · Pay',
  'Ödemeyi belgede yazan, ViraCheck’in doğruladığı hesaba doğrudan yaparsınız. ViraCheck ödeme almaz.': 'You pay directly into the account written in the document, verified by ViraCheck. ViraCheck takes no payments.',
  'Mesaj göndermek için giriş yapın. Hizmet verene yalnızca adınız görünür; e-postanız ve telefonunuz paylaşılmaz.': 'Sign in to send a message. The provider sees only your name; your email and phone are not shared.',
  'Çıkış günü seçin': 'Choose leaving day',
  'kişi': 'guests',
  'saat': 'hours',
  'gün': 'days',
  'Örn. Merhaba, 6 kişiyiz; gün batımında Boğaz turu düşünüyoruz. Yemek ve içecek seçenekleriniz neler?': 'E.g. Hello, we are 6 people and would like a sunset Bosphorus cruise. What food and drink options do you have?',
  'Örn. Merhaba, Haziran’da tekne üstünde evlilik teklifi planlıyoruz. Süsleme ve fotoğraf dahil neler sunuyorsunuz?': 'E.g. Hello, we are planning a proposal on a yacht in June. What do you offer, including decorations and photos?',
  'Çıkış tarihi': 'Leaving date',
  'Süre (saat)': 'Duration (hours)',
  'Organizasyon için süslemeye 1 saat ekleyin.': 'For events, add 1 hour for decorating.',
  'Hazırlık süresi dahil.': 'Including preparation time.',
  'Mesajı gönder': 'Send message',
  'Tarih seçin.': 'Choose a date.',
  'Hizmet verene kısa bir mesaj yazın.': 'Write a short message to the provider.',
  'Mesajınız': 'Your message',
  'Tarih': 'Date',
  'Saat (isteğe bağlı)': 'Time (optional)',
  'Zaman dilimi': 'Time of day',
  'Konaklamalı (gece teknede kalınacak)': 'Overnight (staying on board)',
  'Kişi sayısı': 'Number of guests',
  'Telefon, e-posta, IBAN ve bağlantı paylaşılamaz; bütün yazışma burada kayıtlı kalır.': 'Phone numbers, emails, IBANs and links cannot be shared; the whole chat stays on record here.',
  // giriş aktarımı
  'Hesabınızla devam ediliyor…': 'Continuing with your account…',
  'Bu pencere birazdan kendiliğinden kapanır.': 'This window will close by itself.',
  'Bu sayfa doğrudan açılmaz': 'This page is not opened directly',
  'Yat sayfasındaki sohbet kutusundan “Google ile devam et” düğmesine basın.': 'Use the “Continue with Google” button in the chat box on a yacht page.',
  'Google ile giriş yap': 'Sign in with Google',
  'ViraCheck hesabınızla devam edin': 'Continue with your ViraCheck account',
  'Bir kez giriş yaparsınız; Hesabım ve yat sayfalarındaki sohbetler aynı hesapla açılır. Şifre yok; yat sahibine yalnızca adınız görünür.': 'Sign in once; My account and the chats on yacht pages open with the same account. No password; owners see only your name.',
  'Giriş aktarılamadı': 'Sign-in could not be passed on',
  // iptal ve iade
  'İade tutarı': 'Refund amount',
  'İade': 'Refund',
  'yok': 'none',
  'Yanıt süreniz': 'Your reply deadline',
  'Hizmet veren yanıtı': 'Provider reply',
  'İade süresi': 'Refund deadline',
  'Komisyondan düşülen': 'Deducted from commission',
  'İptal ve iade': 'Cancellation and refund',
  'İptal ve iade talebi': 'Cancellation and refund request',
  'İptal / iade talebi': 'Cancel / refund request',
  'İade talebi': 'Refund request',
  'Talebi yanıtla': 'Answer request',
  'İadeyi yaptım': 'I have sent the refund',
  'İadeyi gönderdiniz mi?': 'Have you sent the refund?',
  'Evet, gönderdim': 'Yes, sent',
  'İade geldi': 'Refund received',
  'İade hesabınıza geçti mi?': 'Has the refund reached your account?',
  'İadeyle ilgili sorun': 'Problem with the refund',
  'Sorun bildir': 'Report a problem',
  'Örn. tarihimiz değişti, hastalandık': 'E.g. our date changed, we fell ill',
  'Hesabın kayıtlı olduğu ad soyad': 'Full name on the account',
  'İade talebini gönder': 'Send refund request',
  'Rezervasyonu iptal et': 'Cancel booking',
  'Evet, gönder': 'Yes, send',
  'Rezervasyon iptal edilsin mi?': 'Cancel this booking?',
  'Bu kurala göre iade hakkınız yok. İptal geri alınamaz.': 'Under this policy you are not entitled to a refund. Cancellation cannot be undone.',
  'Evet, iptal et': 'Yes, cancel',
  'Ödediğiniz': 'You paid',
  'İade hakkınız': 'Your refund',
  'Hizmete kalan': 'Time left',
  'İptal sebebi (isteğe bağlı)': 'Reason (optional)',
  'Hizmet veren görür.': 'The provider sees this.',
  'İade alacağınız IBAN': 'IBAN for your refund',
  'Sohbette IBAN paylaşılamaz; buraya yazdığınız hesap şifreli saklanır ve yalnızca iade belgesinde hizmet verene gösterilir.': 'IBANs cannot be shared in the chat; the account you enter here is stored encrypted and shown to the provider only on the refund document.',
  'Hesap sahibi': 'Account holder',
  'İade belgesi oluşur': 'Refund document',
  'Onaylanınca rezervasyon iptal olur, numaralı iade belgesi oluşur.': 'Once approved, the booking is cancelled and a numbered refund document is created.',
  'Onay': 'Confirmation',
  'Para gelince “İade geldi” dersiniz. Sorun olursa ViraCheck inceler.': 'When the money arrives, press “Refund received”. If there is a problem, ViraCheck reviews it.',
  'İptal': 'Cancellation',
  'Rezervasyon hemen iptal edilir; iki taraf da kaydı görür.': 'The booking is cancelled immediately; both sides see the record.',
  'ViraCheck ödeme almaz ve iadeye aracılık etmez; iade doğrudan hizmet verenden yapılır. Talebiniz, sözleşme ve yazışmalarla birlikte kayıtlıdır.': 'ViraCheck takes no payments and does not handle refunds; the refund comes directly from the provider. Your request is on record with the contract and the chat.',
  'Örn. iade 2 iş günü içinde yapılacak': 'E.g. the refund will be sent within 2 working days',
  'Onayla, iade belgesini oluştur': 'Approve and create the refund document',
  'Rezervasyon iptal olur, numaralı iade belgesi oluşur ve iadeyi 7 gün içinde müşterinin hesabına göndermeniz gerekir.': 'The booking is cancelled, a numbered refund document is created and you must send the refund to the guest’s account within 7 days.',
  'Evet, onayla': 'Yes, approve',
  'Reddet': 'Decline',
  'Talep reddedilsin mi?': 'Decline this request?',
  'Sebebiniz müşteriye gösterilir ve talep ViraCheck tarafından incelenir.': 'Your reason is shown to the guest and the request is reviewed by ViraCheck.',
  'Evet, reddet': 'Yes, decline',
  'Müşterinin iade talebi': 'Guest’s refund request',
  'Müşterinin ödediği': 'Guest paid',
  'Sözleşmeye göre iade': 'Refund per contract',
  'Müşterinin notu:': 'Guest’s note:',
  'İade edeceğiniz tutar (₺)': 'Amount you will refund (₺)',
  'Sözleşmedeki tutardan az iade edecekseniz notta sebebini yazın. Müşteri itiraz edebilir.': 'If you refund less than the contract amount, explain why in the note. The guest may dispute it.',
  'Not (müşteri görür)': 'Note (the guest sees it)',
  'Reddederseniz sebebini burada yazın; zorunlu.': 'If you decline, write the reason here; required.',
  'Onaylarsanız müşterinin iade hesabı iade belgesinde görünür. İade tamamlanınca bu rezervasyonun komisyonu iade oranında azalır.': 'If you approve, the guest’s refund account appears on the refund document. When the refund is completed, the commission for this booking is reduced in proportion to the refund.',
  'Örn. süre doldu, iade gelmedi / eksik geldi': 'E.g. the deadline passed, the refund did not arrive / arrived short',
  'ViraCheck’e bildir': 'Report to ViraCheck',
  'Sorun bildirilsin mi?': 'Report this problem?',
  'ViraCheck sözleşmeyi, iade belgesini ve yazışmaları inceleyip karar verir.': 'ViraCheck reviews the contract, the refund document and the chat, then decides.',
  'Evet, bildir': 'Yes, report',
  'Ne oldu?': 'What happened?',
  'Standart': 'Standard', 'Esnek': 'Flexible', 'Katı': 'Strict',
  'Müşteri, hizmet tarihinden en az 7 gün önce iptal ederse ödediği kapora iade edilir. Daha geç yapılan iptallerde kapora iade edilmez. Kalan tutar hizmet gerçekleşmeden istenemez.': 'If the guest cancels at least 7 days before the service date, the deposit paid is refunded. For later cancellations the deposit is not refunded. The balance cannot be requested before the service takes place.',
  'Müşteri, hizmet tarihinden en az 48 saat önce iptal ederse ödediği kapora iade edilir. Daha geç yapılan iptallerde kapora iade edilmez. Kalan tutar hizmet gerçekleşmeden istenemez.': 'If the guest cancels at least 48 hours before the service date, the deposit paid is refunded. For later cancellations the deposit is not refunded. The balance cannot be requested before the service takes place.',
  'Müşteri, hizmet tarihinden en az 14 gün önce iptal ederse kaporanın yarısı iade edilir; daha geç yapılan iptallerde kapora iade edilmez. Kalan tutar hizmet gerçekleşmeden istenemez.': 'If the guest cancels at least 14 days before the service date, half of the deposit is refunded; for later cancellations the deposit is not refunded. The balance cannot be requested before the service takes place.',
  // teklif görünümü / onay
  'Tür': 'Type',
  'Kaptanlı yat kiralama': 'Skippered yacht charter',
  'Kişi': 'Guests',
  'Tam IBAN, belgeyi onayladığınızda belgede görünür. Ödemeyi yalnızca o hesaba yapın.': 'The full IBAN appears on the document once you confirm it. Pay only into that account.',
  'Belge önizlemesi': 'Document preview',
  'Belgeyi onayla': 'Confirm document',
  'Adınızı ve soyadınızı girin.': 'Enter your full name.',
  'Devam etmek için koşulları onaylayın.': 'Accept the terms to continue.',
  'Onaylanıyor…': 'Confirming…',
  'Belgeyi onaylayın': 'Confirm the document',
  'ViraCheck ödeme almaz. Ödemeyi yalnızca onaydan sonra belgede yazan hesaba yapın; başka bir hesap, bağlantı ya da kişi isteyen olursa ödeme yapmayın ve bize bildirin.': 'ViraCheck takes no payments. After confirming, pay only into the account in the document; if anyone asks for another account, link or person, do not pay and tell us.',
  'Belgeye yazılacak adınız ve soyadınız': 'Your full name for the document',
  'Belgedeki hizmet, bedel, ödeme hesabı, iptal ve hava koşulu maddelerini okudum; bu koşullarla rezervasyonu onaylıyorum.': 'I have read the service, price, payment account, cancellation and weather clauses and confirm the booking on these terms.',
  'Belge koşulları Türkçe hukuki metindir; onaylamadan önce dikkatle okuyun.': 'The document terms are a legal text in Turkish; read them carefully before confirming.',
  'Kalkış / buluşma yeri': 'Departure / meeting point',
  'Kalan': 'Balance',
  'Kalan ödeme': 'Balance payment',
  'İptal kuralı': 'Cancellation policy',
  'Hizmet günü, kalkıştan önce': 'On the day, before departure',
  'Hizmetten sonra, aynı gün': 'After the service, same day',
  'Tamamı peşin': 'All paid in advance',
  'hizmet günü, kalkıştan önce': 'on the day, before departure',
  'hizmetten sonra, aynı gün': 'after the service, same day',
  'peşin': 'in advance',
  // seçiciler
  'Seçin': 'Choose',
  'Tarih seçin': 'Choose a date',
  'Saat seçin': 'Choose a time',
  'Önceki ay': 'Previous month',
  'Sonraki ay': 'Next month',
  'Temizle': 'Clear',
  'Tamam': 'Done',
  'Saat': 'Hour',
  'Dakika': 'Minute',
  'Azalt': 'Decrease',
  'Artır': 'Increase',
  'Takvim': 'Calendar',
  'Pt': 'Mo', 'Sa': 'Tu', 'Ça': 'We', 'Pe': 'Th', 'Cu': 'Fr', 'Ct': 'Sa', 'Pz': 'Su',
  // sunucu hataları ve sistem notları
  'Devam etmek için giriş yapın.': 'Please sign in to continue.',
  'Sohbet bulunamadı.': 'Chat not found.',
  'Rezervasyon bulunamadı.': 'Booking not found.',
  'Bu rezervasyon için zaten bir iptal kaydı var.': 'There is already a cancellation record for this booking.',
  'Bu rezervasyon şu anki durumunda iptal edilemez.': 'This booking cannot be cancelled in its current state.',
  'Hizmet saati geçtiği için iptal talebi oluşturulamaz. Bir sorun yaşadıysanız hizmet verenle yazışın.': 'The service time has passed, so a cancellation cannot be requested. If something went wrong, write to the provider.',
  'İade alacağınız IBAN geçersiz (TR ile başlayan 26 karakter, kontrol hanesi tutmalı).': 'The refund IBAN is invalid (26 characters starting with TR, with a valid check digit).',
  'IBAN’ın kayıtlı olduğu hesap sahibinin adını yazın.': 'Write the name of the account holder.',
  'Onaylanmış bir iade yok.': 'There is no approved refund.',
  'Sorunu kısaca yazın (örn. iade gelmedi, eksik geldi).': 'Describe the problem briefly (e.g. refund not received, received short).',
  'Bu iade için şu an sorun bildirilemez.': 'A problem cannot be reported for this refund right now.',
  'Belge bulunamadı.': 'Document not found.',
  'Bu rezervasyon için iade belgesi oluşmadı.': 'No refund document exists for this booking.',
  'Saklama süresi dolduğu için bu belgenin kişisel bilgileri silindi.': 'The personal details on this document were deleted after the retention period.',
  'Belge bütünlük denetiminden geçemedi. Lütfen bizimle iletişime geçin.': 'The document failed its integrity check. Please contact us.',
  'Rezervasyon bulunamadı ya da bu işlem için uygun değil.': 'Booking not found or not eligible for this action.',
  'Bağlantı geçersiz.': 'Invalid link.',
  'Teklif bulunamadı. Bağlantıyı hizmet verenden yeniden isteyin.': 'Offer not found. Ask the provider for the link again.',
  'Giriş bağlantısı geçersiz.': 'Invalid sign-in link.',
  'Giriş süresi doldu; yeniden deneyin.': 'Sign-in expired; please try again.',
  'Bu teklif henüz onaylanmadı; belge oluşmadı.': 'This offer has not been confirmed yet; no document exists.',
  'Belge koşullarını onaylamanız gerekiyor.': 'You need to accept the document terms.',
  'Belgeye yazılacak adınızı ve soyadınızı girin.': 'Enter your full name for the document.',
  'Bu teklif artık onaylanamaz.': 'This offer can no longer be confirmed.',
  'Teklifin süresi dolmuş. Hizmet verenden yeni bir teklif isteyin.': 'The offer has expired. Ask the provider for a new one.',
  'Kendi teklifinizi müşteri olarak onaylayamazsınız.': 'You cannot confirm your own offer as a guest.',
  'Bu teklif başka bir müşteri için hazırlanmış.': 'This offer was prepared for another guest.',
  'Hizmet verenin hesabı şu an aktif değil.': 'The provider’s account is not active right now.',
  'Hizmet verenin ödeme hesabı değişti. Yeni bir teklif isteyin.': 'The provider’s payment account has changed. Ask for a new offer.',
  'Bu teklif şu an onaylanamıyor; hizmet verenle iletişime geçin.': 'This offer cannot be confirmed right now; please contact the provider.',
  'Bu ilan şu an mesaj kabul etmiyor.': 'This listing is not accepting messages right now.',
  'Bu hizmet veren şu an mesaj kabul etmiyor.': 'This provider is not accepting messages right now.',
  'Bu tekne ya da hizmet şu an mesaj kabul etmiyor.': 'This yacht or service is not accepting messages right now.',
  'Kendi teknenize mesaj gönderemezsiniz.': 'You cannot message your own yacht.',
  'Bugün çok sayıda yeni sohbet başlattınız; yarın yeniden deneyin.': 'You have started many new chats today; please try again tomorrow.',
  'Boş mesaj gönderilemez.': 'You cannot send an empty message.',
  'Çok hızlı mesaj gönderiyorsunuz; biraz bekleyin.': 'You are sending messages too quickly; please wait a moment.',
  'Teklif bulunamadı.': 'Offer not found.',
  'Teklifi yalnızca müşteri onaylayabilir.': 'Only the guest can confirm the offer.',
  'Tarih geçersiz.': 'Invalid date.',
  'Geçmiş bir tarih seçilemez.': 'You cannot choose a past date.',
  'Çıkış tarihi girişten sonra olmalı.': 'The leaving date must be after the boarding date.',
  'Süre 1 ile 24 saat arasında olmalı.': 'Duration must be between 1 and 24 hours.',
  'Kişi sayısı geçersiz.': 'Invalid number of guests.',
  'Saat geçersiz.': 'Invalid time.',
  'Bu işlem rezervasyonun şu anki durumunda yapılamaz.': 'This cannot be done in the booking’s current state.',
  'Beklenmeyen bir hata oluştu. Lütfen yeniden deneyin.': 'An unexpected error occurred. Please try again.',
  'Güvenliğiniz için mesajlarda telefon numarası, IBAN, kart numarası, e-posta ve bağlantı paylaşılamaz. Ödeme bilgisi yalnızca onaylanan rezervasyon belgesinde yer alır.': 'For your safety, phone numbers, IBANs, card numbers, email addresses and links cannot be shared in messages. Payment details appear only in the confirmed booking document.',
  'Hizmet veren teklifi geri çekti.': 'The provider withdrew the offer.',
  'Müşteri ödemeyi yaptığını bildirdi. Hizmet veren hesabını kontrol edip "Ödeme geldi" ile onaylamalı.': 'The guest reported the payment. The provider should check their account and confirm with “Payment received”.',
  'Hizmet veren ödemenin hesabına geldiğini onayladı. Rezervasyon kesinleşti.': 'The provider confirmed the payment arrived. The booking is final.',
  'Hizmet tamamlandı olarak işaretlendi. İyi eğlenceler dileriz.': 'The service was marked as completed. We hope you enjoyed it.',
  'Rezervasyon ViraCheck tarafından iptal edildi.': 'The booking was cancelled by ViraCheck.',
  'Rezervasyon belgesi onaylandı. Ödemeyi yalnızca belgede yazan hesaba yapın; ödedikten sonra belgedeki "Ödemeyi yaptım" düğmesine basın.': 'The booking document was confirmed. Pay only into the account in the document; after paying, press “I have paid”.',
  'Müşteri rezervasyonu iptal etti. Sözleşmedeki iptal kuralına göre iade hakkı doğmadı.': 'The guest cancelled the booking. Under the contract’s cancellation policy no refund is due.',
  'Hizmet veren iptali onayladı; iade tutarı yok. Rezervasyon iptal edildi.': 'The provider approved the cancellation; no refund is due. The booking is cancelled.',
  'Hizmet veren iade talebini reddetti. Talep ViraCheck tarafından incelenecek.': 'The provider declined the refund request. ViraCheck will review it.',
  'Hizmet veren iadeyi yaptığını bildirdi. Para hesabınıza geçince “İade geldi” ile onaylayın.': 'The provider reported sending the refund. When the money reaches your account, confirm with “Refund received”.',
  'Müşteri iadenin hesabına geçtiğini onayladı. İptal tamamlandı.': 'The guest confirmed the refund arrived. The cancellation is complete.',
  'Müşteri iadeyle ilgili sorun bildirdi. Konu ViraCheck tarafından incelenecek.': 'The guest reported a problem with the refund. ViraCheck will review it.',
  'ViraCheck incelemeyi tamamladı: iade yapılmış kabul edildi.': 'ViraCheck completed its review: the refund is considered made.',
  'ViraCheck incelemeyi tamamladı ve iade kaydını kapattı.': 'ViraCheck completed its review and closed the refund record.',
};

const AY = { Ocak: 'January', Şubat: 'February', Mart: 'March', Nisan: 'April', Mayıs: 'May', Haziran: 'June', Temmuz: 'July', Ağustos: 'August', Eylül: 'September', Ekim: 'October', Kasım: 'November', Aralık: 'December' };
const AY_KISA = { Oca: 'Jan', Şub: 'Feb', Mar: 'Mar', Nis: 'Apr', May: 'May', Haz: 'Jun', Tem: 'Jul', Ağu: 'Aug', Eyl: 'Sep', Eki: 'Oct', Kas: 'Nov', Ara: 'Dec' };
const GUN = { Pazartesi: 'Monday', Salı: 'Tuesday', Çarşamba: 'Wednesday', Perşembe: 'Thursday', Cuma: 'Friday', Cumartesi: 'Saturday', Pazar: 'Sunday' };

const para = (tam, kurus) => `₺${tam.replace(/\./g, ',')}${kurus ? `.${kurus.padEnd(2, '0')}` : ''}`;
const cogul = (n, tek, cok) => `${n} ${Number(n) === 1 ? tek : cok}`;
const TL = String.raw`(\d{1,3}(?:\.\d{3})*)(?:,(\d{1,2}))?\s?₺`;

// ------------------------------------------------------------------ kurallar (değişken içeren metin)
// Sıra önemlidir: önce bütün cümleler, sonra tarih/tutar/sayı parçaları.
const K = [
  // cümleler
  [/^(\d+) teklifiniz müşterinin onayını bekliyor\. Onaylanınca burada ve sözleşmelerde görünür\.$/, (m, n) => `${cogul(n, 'offer is', 'offers are')} awaiting the guest’s confirmation. Once confirmed, they appear here and under contracts.`, 'teklifBekliyor'],
  [/^Ödeme alındı, rezervasyon kesin\. Hizmet (.+) tarihinde gerçekleştikten sonra buradan “Hizmet tamamlandı” olarak işaretleyebilirsiniz\.$/, (m, t) => `Payment received; the booking is final. After the service on ${t}, you can mark it here as “Service completed”.`, 'odemeAlindi'],
  [/^Bu belgenin değiştirilmediği, belge numarası ve doğrulama koduyla (\S+) adresinden kontrol edilebilir\.$/, (m, u) => `That this document has not been changed can be checked at ${u} with the document number and verification code.`, 'belgeDogrula'],
  [/^Parmak izi \(SHA-256\): /, 'Fingerprint (SHA-256): ', 'parmakIzi'],
  [/^Müşteri rezervasyonu iptal etmek ve (.+) iade almak istiyor\. Hizmet veren (\d+) gün içinde talebi onaylamalı ya da sebebini yazarak reddetmeli\.$/, (m, t, g) => `The guest wants to cancel and receive a refund of ${t}. The provider should approve the request or decline it with a reason within ${g} days.`, 'iadeIstiyor'],
  [/^Hizmet veren iade talebini onayladı; (.+) iade belgesi oluştu\. İade (\d+) gün içinde müşterinin bildirdiği hesaba yapılacak\.$/, (m, t, g) => `The provider approved the refund request; a refund document for ${t} was created. The refund will be sent to the guest’s account within ${g} days.`, 'iadeOnayladi'],
  [/^Hizmet veren iade talebini (\d+) gün içinde yanıtlamadı\. Talep ViraCheck tarafından incelenecek\.$/, (m, g) => `The provider did not answer the refund request within ${g} days. ViraCheck will review it.`, 'iadeYanitsiz'],
  [/^İade (\d+) günlük süre içinde bildirilmedi\. Konu ViraCheck tarafından incelenecek\.$/, (m, g) => `The refund was not reported within ${g} days. ViraCheck will review it.`, 'iadeBildirilmedi'],
  [/^ViraCheck hizmet verene iade için (\d+) gün ek süre verdi\./, (m, g) => `ViraCheck gave the provider ${g} more days for the refund.`, 'ekSure'],
  [/ Sebep: /, ' Reason: ', 'sebep'],
  [/ Not: /, ' Note: ', 'not'],
  [/^Müşterinin notu: /, 'Guest’s note: ', 'musteriNotu'],
  [/^Hizmet veren reddetti: /, 'Provider declined: ', 'reddetti'],
  [/^Müşteri: (.+)$/, (m, a) => `Guest: ${a}`, 'musteri'],
  [/^(.+) iade talebi gönderilsin mi\?$/, (m, t) => `Send a refund request for ${t}?`, 'iadeTalepSoru'],
  [/^(.+) iade edilsin mi\?$/, (m, t) => `Refund ${t}?`, 'iadeSoru'],
  [/^Bu tutar iade edilsin mi\?$/, 'Refund this amount?', 'buTutarSoru'],
  [/^(.+) tutarı iade belgesinde yazan hesaba gönderdiyseniz onaylayın\. Müşteri parayı alınca kapanır\.$/, (m, t) => `Confirm if you sent ${t} to the account in the refund document. It closes when the guest receives it.`, 'iadeGonderdiysen'],
  [/^(.+) hesabınıza geldiyse onaylayın; iptal tamamlanır\.$/, (m, t) => `Confirm if ${t} reached your account; the cancellation will be completed.`, 'iadeGeldiyse'],
  [/^Hizmet veren (\d+) gün içinde yanıtlar\. Onaylarsa rezervasyon iptal olur ve iade belgesi oluşur\.$/, (m, g) => `The provider replies within ${g} days. If approved, the booking is cancelled and a refund document is created.`, 'yanitIptal'],
  [/^Hizmet veren (\d+) gün içinde yanıtlar\.$/, (m, g) => `The provider replies within ${g} days.`, 'yanitGun'],
  [/^Hizmet veren (\d+) gün içinde hesabınıza gönderir\.$/, (m, g) => `The provider sends it to your account within ${g} days.`, 'gonderirGun'],
  [/^Sözleşmedeki iptal kuralı · (\S+)$/, (m, k) => `Cancellation policy in the contract · ${S[k] ?? k}`, 'iptalKurali'],
  [/^(Standart|Esnek|Katı) kural: hizmetten en az (.+?) önce iptal edilirse kaporanın (tamamı|yarısı) iade edilir\.(.*)$/, (m, k, sure, oran, ek) => `${S[k]} policy: if cancelled at least ${sure.replace(/(\d+) gün/, '$1 days').replace(/(\d+) saat/, '$1 hours')} before the service, ${oran === 'tamamı' ? 'the full deposit' : 'half of the deposit'} is refunded.${ek ? ' ' + ek.trim().replace(/^Hizmete (.+) kaldığı için iade hakkı doğmuyor\.$/, (x, k2) => `With ${k2.replace(/(\d+) gün/, '$1 days').replace(/(\d+) saat/, '$1 hours').replace('çok az süre', 'very little time')} left, no refund is due.`) : ''}`, 'kuralCumle'],
  [/^Ödeme bildirilmediği için iade edilecek bir tutar yok\.$/, 'No payment has been reported, so there is nothing to refund.', 'odemeYok'],
  [/^Bu rezervasyonda kapora alınmadı; iade edilecek bir tutar yok\.$/, 'No deposit was taken for this booking, so there is nothing to refund.', 'kaporaYok'],
  [/^İade tutarı (.+) · son tarih (.+)$/, (m, t, s) => `Refund ${t} · deadline ${s}`, 'iadeTutari'],
  [/^en geç /, 'by ', 'enGec'],
  [/^Yat sahibi olarak · /, 'As yacht owner · ', 'yatSahibiOlarak'],
  [/^(.+) ile yazışın$/, (m, a) => `Chat with ${a}`, 'yazisin'],
  [/^(.+) için$/, (m, a) => `For ${a}`, 'icin'],
  [/ · ViraCheck iş ortağı$/, ' · ViraCheck partner', 'isOrtagi'],
  [/ · müşteri$/, ' · guest', 'musteriEk'],
  [/Belgeleri ViraCheck tarafından görüldü \((.+)\)/, (m, t) => `Documents seen by ViraCheck (${t})`, 'belgeGoruldu'],
  [/^Ruhsatlı kapasite:? (\d+) kişi$/, (m, n) => `Licensed capacity: ${n} guests`, 'ruhsatli'],
  [/^En fazla (\d+) kişi \(ruhsat\)\. Teknede kalacak organizasyon ekibi de sayılır\.$/, (m, n) => `Up to ${n} guests (licensed). Event team members staying on board also count.`, 'enFazla'],
  [/^Doğrulanmış hesap /, 'Verified account ', 'dogrulanmis'],
  [/^Teklif (.+) tarihine kadar geçerli\. Hizmet tarihi: (.+)\.$/, (m, a, b) => `Offer valid until ${a}. Service date: ${b}.`, 'teklifGecerli'],
  [/’den beri üye$/, ' member since', 'uyeBeri'],
  [/^(· )?(\S+ \d{4}) member since$/, (m, o, t) => `${o ?? ''}member since ${t}`, 'uyeBeri2'],
  [/^Bu teknenin ruhsatlı kapasitesi (\d+) kişi\.$/, (m, n) => `This yacht’s licensed capacity is ${n} guests.`, 'kapasite'],
  [/ \(konaklamalı\)/, ' (overnight)', 'konakli'],
  [/\bonay (\d)/, 'confirmed $1', 'onay'],
  // tutarlar
  [new RegExp(TL + '’den', 'g'), (m, a, b) => `from ${para(a, b)}`, 'paraDen'],
  [new RegExp(TL, 'g'), (m, a, b) => para(a, b), 'para'],
  // tarih ve gün adları
  [new RegExp(`(\\d{1,2}) (${Object.keys(AY).join('|')})`, 'g'), (m, g, a) => `${g} ${AY[a]}`, 'ay'],
  [new RegExp(`(^|[\\s·(])(${Object.keys(AY).join('|')}) (\\d{4})`, 'g'), (m, o, a, y) => `${o}${AY[a]} ${y}`, 'ayYil'],
  [new RegExp(`(\\d{1,2}) (${Object.keys(AY_KISA).join('|')})\\b`, 'g'), (m, g, a) => `${g} ${AY_KISA[a]}`, 'ayKisa'],
  [new RegExp(`\\b(${Object.keys(GUN).join('|')})\\b`, 'g'), (m, g) => GUN[g], 'gunAdi'],
  // sayılar
  [/(\d+) kişiye kadar/g, (m, n) => `up to ${n} guests`, 'kadar'],
  [/(\d+) kişi\b/g, (m, n) => cogul(n, 'guest', 'guests'), 'kisi'],
  [/(\d+) saat\b/g, (m, n) => cogul(n, 'hour', 'hours'), 'saat'],
  [/(\d+) gün\b/g, (m, n) => cogul(n, 'day', 'days'), 'gun'],
  [/(\d+) gece\b/g, (m, n) => cogul(n, 'night', 'nights'), 'gece'],
];

// Ek dilde kurallar: aynı Türkçe kalıp, o dilin şablonu (yoksa İngilizcesi). Tarih/tutar/sayı kuralları SAYI'dan.
// Şablonlar fabrikayla kurulur (dil dosyası bu modülü içe aktarmaz: döngü olur); sözlük yardımcısı verilir.
const XK = X ? X.K(sozluk) : null;
const KX = !X ? K : K.map(([re, f, id]) => {
  const N = X.SAYI;
  const ozel = {
    paraDen: (m, a, b) => N.den(N.para(a, b)),
    para: (m, a, b) => N.para(a, b),
    ay: (m, g, a) => N.gunAy(g, a),
    ayYil: (m, o, a, y) => `${o}${(N.AY_YALIN ?? N.AY)[a]} ${y}`,
    ayKisa: (m, g, a) => `${g} ${N.AY_KISA[a]}`,
    gunAdi: (m, g) => N.GUN[g],
    kadar: (m, n) => N.kadar(n),
    kisi: (m, n) => N.kisi(n),
    saat: (m, n) => N.saat(n),
    gun: (m, n) => N.gun(n),
    gece: (m, n) => N.gece(n),
  }[id];
  return [re, ozel ?? XK[id] ?? f, id];
});
/** İngilizce sözlük karşılığı → ek dilde o dilin karşılığı (yoksa İngilizce). */
function sx(en) { return X ? X.S[en] ?? en : en; }

/** Tek bir metni çevirir (tam eşleşme, " · " ile ayrılmış parçalar, sonra kurallar). */
export function cevir(metin) {
  if (!EN || !metin) return metin;
  const bas = metin.match(/^\s*/)[0];
  const son = metin.match(/\s*$/)[0];
  const t = metin.trim();
  if (!t) return metin;
  if (Object.hasOwn(S, t)) return bas + sx(S[t]) + son;
  let y = t;
  if (t.includes(' · ')) y = t.split(' · ').map((p) => (Object.hasOwn(S, p) ? sx(S[p]) : p)).join(' · ');
  for (const [re, f] of KX) y = y.replace(re, f);
  return y === t ? metin : bas + y + son;
}
/** Türkçe sözlük anahtarının seçili dildeki karşılığı (dil paketlerindeki şablonlar için). */
export function sozluk(tr) { return Object.hasOwn(S, tr) ? sx(S[tr]) : tr; }

// ------------------------------------------------------------------ DOM
// Metni çevrilmeyenler; giriş alanlarının yalnız ipucu/etiket nitelikleri çevrilir, yazılan değer değil.
const ATLA = '.gk-balon, .madde, textarea, input, script, style, code, [data-ceviri="yok"]';
const NITELIK_ATLA = '.gk-balon, .madde, [data-ceviri="yok"]';
const NITELIK = ['placeholder', 'aria-label', 'title'];

function nitelikler(e) {
  if (e.closest(NITELIK_ATLA)) return;
  for (const a of NITELIK) {
    const v = e.getAttribute(a);
    if (v) { const y = cevir(v); if (y !== v) e.setAttribute(a, y); }
  }
}
function dugum(n) {
  if (n.nodeType === 3) {
    const ust = n.parentElement;
    if (!ust || ust.closest(ATLA)) return;
    // Hesabım'daki tarih rozetindeki kısa ay adı ("Ara" = Aralık; başka yerde "Ara" = ara/çağır).
    const kisa = ust.closest('.pf-tarih') ? (X?.SAYI.AY_KISA ?? AY_KISA)[n.nodeValue.trim()] : null;
    const y = kisa ?? cevir(n.nodeValue);
    if (y !== n.nodeValue) n.nodeValue = y;
    return;
  }
  if (n.nodeType !== 1) return;
  nitelikler(n);
  if (n.closest(ATLA)) return;
  const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  for (let x = w.nextNode(); x; x = w.nextNode()) {
    if (x.nodeType === 1) nitelikler(x);
    else dugum(x);
  }
}

if (EN && typeof document !== 'undefined') {
  document.documentElement.lang = DIL;
  if (DIL === 'ar' || DIL === 'fa') document.documentElement.dir = 'rtl';
  const basliklar = X?.BASLIK ?? { 'Hesabım · ViraCheck': 'My account · ViraCheck', 'Mesajlarım · ViraCheck': 'My messages · ViraCheck', 'Mesaj gönder · ViraCheck': 'Send message · ViraCheck', 'Rezervasyon belgesi · ViraCheck': 'Booking document · ViraCheck', 'Hesabınızla devam edin · ViraCheck': 'Continue with your account · ViraCheck' };
  if (basliklar[document.title]) document.title = basliklar[document.title];
  const basla = () => {
    dugum(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'characterData') dugum(m.target);
        else if (m.type === 'attributes') dugum(m.target);
        else m.addedNodes.forEach(dugum);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: NITELIK });
  };
  if (document.body) basla();
  else addEventListener('DOMContentLoaded', basla, { once: true });
}
