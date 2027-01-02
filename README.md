# Yılan

Eski tuşlu telefonların yılan oyunu. Tek dosya, kurulum gerekmez.

**Oyna:** https://onuryasar82-bit.github.io/Newest-Snake/

- **3** yukarı / sağa, **7** aşağı / sola. Klavye okları ve parmak kaydırma da çalışır.
- **ARKADAŞLA OYNA** bir link üretir, linki açan kişiyle aynı tahtada canlı oynanır. Hesap gerekmez.
- Canlı oyunda yalnızca yılanların yeri ve puan, herkese açık iki MQTT sunucusu (EMQX, HiveMQ) üzerinden gider.
- Rekorlar ve jetonlar yalnızca oynanan tarayıcıda saklanır.

## Kitap Kurdu

EPUB ve PDF kitapları piksel ekranda, oyun gibi okutan ayrı bir sayfa: `kitap/`

**Oku:** https://onuryasar82-bit.github.io/Newest-Snake/kitap/

- Okunan her sayfa (250 kelime) günlük kurdu uzatır ve kitabın tahtasında bir kare doldurur. Okunmadan geçilen sayfa sayılmaz.
- **Kurdu sal** seçilen hızda satırların üstünde yürür ve sayfayı kendi çevirir.
- Üstteki ince çubuk kitabın yüzde kaçında olduğunu, altındaki kurt günlük hedefi gösterir.
- **Sesli oku** kitabı cihazın kendi sesiyle okur, kurt okunan kelimeyi izler, sayfa kendi döner. Hız ayarı (1’er adım) sesin de hızıdır.
- Her 5 sayfa bir **Kelime avı** bileti verir: okunan kelimelerin harfleriyle yılan oyunu.
- **Biten kitaplar** başlangıç ve bitiş tarihiyle ana ekranda listelenir (en yeni üstte). Kitap silinse de kayıt, kullanıcı silene kadar kalır.
- Kitaplar ve ilerleme kullanılan tarayıcıda durur. Sayfa claude.ai içinde açılırsa okuma geçmişi ve kitapların yazısı kişinin kendi hesabındaki özel alana da kaydedilir (Ayarlar'dan kapatılır). Kopya korumalı (DRM) kitaplar açılmaz.
- Kurdun evi: okudukça büyüyen kurt, jetonla alınan kıyafet ve renkler, seriyi koruyan kalkan (en çok 3). Her güne bir görev ve sandık, son okunan günle yarışan hayalet kurt, her kitabın bir bölge olduğu macera haritası.
- "Kitap tara": basılı kitabın sayfaları kamerayla (izin olan yerde kamera kapanmadan art arda) çekilir ya da galeriden seçilir; gölge alınır, açık kitap ortadan iki sayfaya bölünür, hepsi cihazda PDF yapılıp yazıya çevrilir. Yarım tarama `tara` deposunda bekler.
- PDF'lerin yazısı okunur, başlık ve paragraflara ayrılır; resimler alınmaz. Taranmış (resimden oluşan) PDF'ler cihazda Türkçe yazı tanımayla (tesseract.js 6.0.1, Apache 2.0, `kitap/ocr/`) sayfa sayfa çevrilir; yarıda kalırsa sonraki açılışta sürer. Okuma pdf.js 5.4.296 ile yapılır (Apache 2.0, `kitap/pdf-LICENSE.txt`).
- Yazı tipi: Jersey 15, SIL Open Font License (`kitap/piksel-LICENSE.txt`).
