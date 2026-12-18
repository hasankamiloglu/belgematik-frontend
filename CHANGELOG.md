# Değişiklik Günlüğü (CHANGELOG) – belgematik-frontend

Sürümler **Anlamsal Sürümleme** (`MAJOR.MINOR.PATCH`) kuralına uyar. Ayrıntı: backend deposundaki CHANGELOG.
Ara sürümde (vize) iki depo da **aynı numarayla** etiketlendi: `v0.7.0`. Böylece hangi frontend'in hangi backend ile çalıştığı bellidir.

## [1.0.0] – Hafta 15 · FİNAL SÜRÜM 🏷️ `v1.0.0`
Yeni özellik yok; demo provasında bulunan iki küçük düzeltme.
- **H15-1** Düzelt kutusu açılınca eski değer seçili geliyor; yeni yazılan onun yerine geçiyor (eskiden "25,0015,00" oluyordu)
- **H15-2** Ana sayfa artık olmayan "Excel/JSON indirme" özelliğini vaat etmiyor; adımlar: … → Onayla → Rapor
- Sürüm 1.0.0, README final durumu

## [0.13.0] – Hafta 14 · Erişilebilirlik, dokümantasyon, dağıtım hazırlığı 🏷️ `v0.13.0`
### Eklendi
- Ortak **Pencere** bileşeni (`Pencere.jsx`): Esc ile kapanır, açılınca odak pencereye gelir ve kapanınca geri döner, `role="dialog"`, arka sayfa kaymaz
- Yükleme alanı klavyeyle kullanılabiliyor (Tab + Enter / Boşluk)
- Her sayfanın sekme başlığı; menüde bulunulan sayfa `aria-current` ile işaretli
- "İçeriğe geç" bağlantısı, `:focus-visible` odak çerçevesi, `prefers-reduced-motion`
- Düzeltme kutusunda Esc = iptal; düzeltme kutusuna ekran okuyucu etiketi
### Değişti
- Hata mesajları `role="alert"`, bilgi mesajları `role="status"` (ekran okuyucu okur)
- Backend kapalıyken "Failed to fetch" yerine Türkçe, yol gösteren mesaj
- Boş belge listesi ne yapılacağını anlatıyor
- README yeniden yazıldı (sayfalar, bileşenler, erişilebilirlik, canlıya alma); `.env.example`'a canlı adres notu

## [0.12.0] – Hafta 13 · Test ve hata ayıklama 🏷️ `v0.12.0`
- Frontend'de kod değişikliği yok; iki depo aynı sürümde kalsın diye etiketlendi.

## [0.11.0] – Hafta 12 · Çıkarım kalitesi raporu 🏷️ `v0.11.0`
### Eklendi
- **Rapor** sayfası (`#/rapor`, menüde "Rapor"): süzgeçler (tarih aralığı, şema, yönetici için tüm kullanıcılar), uyarılar, özet kartları
- Grafikler (kütüphanesiz, `Grafikler.jsx`): alan bazında doğruluk, güven kalibrasyonu, yöntem karşılaştırması (yatay yüzde çubukları, sabit 0–100 ölçek), günlük işlenen/onaylanan (SVG sütun grafiği, fareyle ipucu)
- Her grafiğin "Tablo olarak göster" görünümü; her oranda n ve "az veri" etiketi
- **CSV indir (Excel)** butonu
### Düzeltildi
- Varsayılan tarihler yerel saate göre (UTC kullanılsaydı Türkiye'de gece yarısından sonra bir gün geri kalırdı)

## [0.10.0] – Hafta 11 · Düzeltme arayüzü 🏷️ `v0.10.0`
### Eklendi
- Çıkarım tablosunda her alan için **Düzelt** (satır içinde düzenleme, Enter ile kaydet); düşük güvenli alanda **✓ Doğru**
- Backend'in doğrulama hatası ilgili satırın altında gösteriliyor (ör. "Vergi numarasının kontrol hanesi tutmuyor")
- **Sonucu onayla** butonu; onaylanamıyorsa nedenleri listeleniyor. Onaylı kayıtta **Onayı kaldır**
- **Düzeltme geçmişi**: zaman, alan, işlem, eski/yeni değer, kullanıcı
- Yeni bileşenler: `AlanSatiri.jsx`, `OnayBolumu.jsx`
### Değişti
- Onaylı sonuçta "Tekrar çıkar" kapalı; düzeltilen alanda "✎ düzeltildi" rozeti

## [0.9.0] – Hafta 10 · Yapay zekâ ile veri çıkarımı 🏷️ `v0.9.0`
### Eklendi
- Veri çıkarma penceresinde **Yöntem** seçimi: Kural tabanlı / Yapay zekâ (Gemini)
- Şeffaflık: kullanılan yöntem, model ve istem sürümü; yapay zekânın ham JSON çıktısı (açılır bölüm)
- Düşük güvenli alanlar ⚠ ile işaretleniyor ve satır vurgulanıyor; alan notu (ör. "OCR metninde doğrulanamadı")
- Yapay zekâ kullanılamadıysa nedeni bilgi kutusunda gösteriliyor
- Yönetici paneli: yapay zekâ modeli, maskeli anahtar, çağrılarda servis sütunu, yeni hata türleri

## [0.8.0] – Hafta 9 · Harici OCR API 🏷️ `v0.8.0`
### Eklendi
- Veri çıkarma penceresi hangi OCR motorunun kullanıldığını gösteriyor: "OCR.space (harici API)" veya "Tesseract (bilgisayarda)"
- Harici API çalışmayıp Tesseract'a geçildiyse nedeni bilgi kutusunda gösteriliyor
- Yönetici paneline "Harici OCR API" bölümü: seçili motor, maskeli anahtar, dakika sınırı, son 24 saat özeti, son çağrılar (hata türü, HTTP kodu, deneme, süre)

## [0.7.0] – Hafta 8 · Ara sürüm (vize) 🏷️ `v0.7.0`
### Eklendi
- GitHub Actions: her `git push`ta `npm run build` ile derlemenin bozulmadığı kontrol edilir
### Düzeltildi
- "Çıkış yapıldı" gibi bilgi mesajları hafızada kalıp sonradan ilgisiz yerde görünüyordu → ana sayfa veya kayıt sayfasına geçince temizleniyor
- Panelim sayfası girişteki eski kredi bilgisini gösteriyordu → sayfa açılınca güncel bilgi alınıyor

## [0.5.0] – Hafta 7
- "Verileri çıkar" penceresi (alanlar, güven, doğrulama, iş kuralları, ham metin), Şemalar sayfası

## [0.4.0] – Hafta 6
- Belgelerim sayfası, sürükle-bırak yükleme, kalite rozetleri, orijinal/işlenmiş karşılaştırma

## [0.3.0] – Hafta 5
- Giriş, kayıt, korumalı sayfalar, yönetici paneli, oturum süresi, otomatik çıkış

## [0.2.0] – Hafta 3
- React + Vite iskeleti, backend bağlantısı, modül listesi
