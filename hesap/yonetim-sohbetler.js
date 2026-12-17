// Yönetim 2026-11-29'dan beri yönetici panelinde (dashboard → Rezervasyon): iş ortakları, hesap bağlama,
// doğrulama, ilanlar, komisyon tahsilatı, iptal, iade uyuşmazlıkları ve sohbet incelemesi. Bu sayfa oraya yönlendirir.
import { h, bosalt, ustSerit, kullanici } from './uyg.js?v=9de552b0aa';

const PANEL = 'https://viracheck-app.web.app/#rezervasyon';
(async () => {
  ustSerit(await kullanici());
  bosalt(document.getElementById('ana')).append(
    h('section', { sinif: 'kart' },
      h('span', { sinif: 'etiket', metin: 'Yönetim' }),
      h('h1', { metin: 'Yönetim panele taşındı' }),
      h('p', { metin: 'İş ortakları, ilanlar, sözleşmeler, komisyonlar, iptal ve iade kararları ve sohbetler artık ViraCheck yönetim panelinde.' }),
      h('p', {}, h('a', { sinif: 'dug altin', href: PANEL, metin: 'Yönetim paneline git' })),
    ),
  );
})();
