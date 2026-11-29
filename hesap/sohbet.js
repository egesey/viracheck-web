// Eski adres: sohbetler artık Mesajlar'da. Aynı klasördeki mesajlar sayfasına (yayında /hesap/mesajlar) yönlenir.
location.replace(new URL('mesajlar', location.href).pathname + location.hash);
