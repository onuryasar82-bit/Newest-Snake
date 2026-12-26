# Yılan

Eski tuşlu telefonların yılan oyunu. Tek dosya, kurulum gerekmez.

**Oyna:** https://onuryasar82-bit.github.io/Newest-Snake/

- **3** yukarı / sağa, **7** aşağı / sola. Klavye okları ve parmak kaydırma da çalışır.
- **ARKADAŞLA OYNA** bir link üretir, linki açan kişiyle aynı tahtada canlı oynanır. Hesap gerekmez.
- Canlı oyunda yalnızca yılanların yeri ve puan, herkese açık iki MQTT sunucusu (EMQX, HiveMQ) üzerinden gider.
- Rekorlar ve jetonlar yalnızca oynanan tarayıcıda saklanır.

## Kitap Kurdu

EPUB kitapları piksel ekranda, oyun gibi okutan ayrı bir sayfa: `kitap/`

**Oku:** https://onuryasar82-bit.github.io/Newest-Snake/kitap/

- Okunan her sayfa (250 kelime) günlük kurdu uzatır ve kitabın tahtasında bir kare doldurur. Okunmadan geçilen sayfa sayılmaz.
- **Kurdu sal** seçilen hızda satırların üstünde yürür ve sayfayı kendi çevirir.
- Her 5 sayfa bir **Kelime avı** bileti verir: okunan kelimelerin harfleriyle yılan oyunu.
- Kitaplar ve ilerleme yalnızca kullanılan tarayıcıda durur, hiçbir yere gönderilmez. Kopya korumalı (DRM) kitaplar açılmaz.
- Yazı tipi: Jersey 15, SIL Open Font License (`kitap/piksel-LICENSE.txt`).
