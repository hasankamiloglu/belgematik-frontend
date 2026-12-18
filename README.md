# Belgematik – Frontend (React)

**Fiş, fatura ve kartvizit fotoğraflarından yapılandırılmış veri çıkaran uygulamanın kullanıcı arayüzü.**

> Proje iki ayrı depodan oluşur:
> - **belgematik-frontend** (bu depo): React + Vite arayüzü
> - **[belgematik-backend](https://github.com/hasankamiloglu/belgematik-backend)**: Python + Flask API
>
> Frontend, verileri backend'den **HTTP istekleriyle (JSON)** alır.
> Durum: **v1.0.0 – FİNAL SÜRÜM (Hafta 15)** 🏷️ Git etiketi `v1.0.0` · [CHANGELOG.md](CHANGELOG.md) · Her push'ta derleme GitHub Actions'ta kontrol edilir
>
> Final raporu ve demo: [final-rapor.md](https://github.com/hasankamiloglu/belgematik-backend/blob/main/docs/final-rapor.md) · [demo-senaryosu.md](https://github.com/hasankamiloglu/belgematik-backend/blob/main/docs/demo-senaryosu.md)
>
> Backend'in teknik dokümanı ve API belgesi: [teknik-dokuman.md](https://github.com/hasankamiloglu/belgematik-backend/blob/main/docs/teknik-dokuman.md) · [api.md](https://github.com/hasankamiloglu/belgematik-backend/blob/main/docs/api.md)

## Teknolojiler

React 19 · Vite · JavaScript (JSX) · CSS · fetch API

## Mimari

![Mimari şema](docs/mimari-sema.png)

```
src/
├── main.jsx            # Başlangıç noktası
├── App.jsx             # Rotaya göre sayfa seçer, sekme başlığı, "İçeriğe geç" bağlantısı
├── styles.css          # Ortak stiller (odak çerçevesi, azaltılmış hareket dahil)
├── api/client.js       # Backend ile konuşan TEK dosya (fetch + token + Türkçe hata mesajları)
├── auth/OturumContext.jsx # Giriş yapan kullanıcı, token, otomatik çıkış
├── hooks/useHashRota.js   # Basit sayfa yönlendirme (#/giris, #/panel ...)
├── pages/              # Sayfalar
│   ├── GirisSayfasi.jsx · KayitSayfasi.jsx
│   ├── PanelSayfasi.jsx      # giriş yapmış herkes
│   ├── BelgelerSayfasi.jsx   # yükleme + belgelerim (Hafta 6)
│   ├── SemalarSayfasi.jsx    # şema tanımlama (Hafta 7)
│   ├── RaporSayfasi.jsx      # kalite raporu, grafikler, CSV (Hafta 12)
│   └── YoneticiSayfasi.jsx   # sadece yönetici
└── components/         # Ekran parçaları
    ├── Header.jsx · HealthBadge.jsx · Hero.jsx · ModuleList.jsx
    ├── KorumaliSayfa.jsx · KorumaliGorsel.jsx  # giriş/yetki kontrolü, token'lı görsel
    ├── Pencere.jsx           # ortak açılır pencere: Esc, odak yönetimi, ekran okuyucu (Hafta 14)
    ├── YuklemeAlani.jsx      # sürükle-bırak / tıkla / klavye ile yükleme
    ├── Karsilastirma.jsx     # orijinal ve ön işlenmiş görsel
    ├── CikarimPenceresi.jsx  # şema + yöntem seç → verileri çıkar (Hafta 7, 10)
    ├── AlanSatiri.jsx · OnayBolumu.jsx  # düzeltme ve onay (Hafta 11)
    └── Grafikler.jsx         # kütüphanesiz yüzde çubukları ve SVG grafik (Hafta 12)
```

## Sayfalar ve erişim

| Adres | Sayfa | Kim girebilir? |
|---|---|---|
| `#/` | Ana sayfa | Herkes |
| `#/giris`, `#/kayit` | Giriş / Kayıt | Herkes |
| `#/panel` | Panelim | Giriş yapmış herkes |
| `#/belgeler` | Belgelerim: yükleme, veri çıkarma, düzeltme, onay | Giriş yapmış herkes, sadece kendi belgeleri |
| `#/semalar` | Şemalar | Giriş yapmış herkes; sistem şemaları + kendi şemaları |
| `#/rapor` | Kalite raporu | Giriş yapmış herkes (yönetici tüm kullanıcıları seçebilir) |
| `#/yonetici` | Yönetici paneli | Sadece yönetici (değilse 403 ekranı) |

Frontend'deki kontrol sadece görüntü içindir; asıl yetki kontrolü backend'de yapılır.
Bileşenler backend'e doğrudan istek atmaz, `api/client.js`'i kullanır.

## Erişilebilirlik ve kullanılabilirlik (Hafta 14)

| İyileştirme | Nasıl denenir? |
|---|---|
| Klavyeyle gezinme, belirgin odak çerçevesi | Sayfada **Tab** tuşuna basın |
| "İçeriğe geç" bağlantısı | Sayfa açılınca ilk **Tab** |
| Yükleme alanı klavyeyle | Tab ile alana gelip **Enter** |
| Pencereler **Esc** ile kapanır, odak geri döner | Belgelerim → "Verileri çıkar" → Esc |
| Düzeltmede Esc = iptal (pencere kapanmaz) | Düzelt → Esc |
| Her sayfanın kendi sekme başlığı, menüde bulunulan sayfa işaretli | Sekme adına bakın |
| Hata mesajları ekran okuyucuya okunur (`role="alert"`) | – |
| Backend kapalıysa Türkçe ve yol gösteren mesaj | Backend'i durdurup giriş yapmayı deneyin |
| Hareket hassasiyeti ayarına uyum (`prefers-reduced-motion`) | – |

## Kurulum (Windows)

Gerekenler: **Node.js (LTS)** ve çalışan **belgematik-backend**.

```powershell
git clone https://github.com/hasankamiloglu/belgematik-frontend.git
cd belgematik-frontend
npm install
copy .env.example .env
npm run dev
```

Tarayıcıda aç: http://localhost:5173

Sağ üstte **"API bağlı"** yazıyorsa frontend backend'e ulaşabiliyor demektir.
`.env` içindeki `VITE_API_URL` backend'in adresidir; varsayılanı `http://127.0.0.1:5000/api`.
**"API'ye ulaşılamadı"** yazıyorsa önce backend'i başlatın (`python run.py`).

## Komutlar

| Komut | Ne yapar? |
|---|---|
| `npm install` | `package.json`'daki kütüphaneleri `node_modules` klasörüne kurar |
| `npm run dev` | Geliştirme sunucusunu başlatır (kod değişince sayfa anında yenilenir) |
| `npm run build` | Canlıya alınacak, küçültülmüş sürümü `dist/` klasörüne üretir |

## Canlıya alma (dağıtım hazırlığı)

1. `npm run build` → `dist/` klasörü (sadece statik dosyalar: HTML, JS, CSS)
2. Vercel / Netlify: Build komutu `npm run build`, çıktı klasörü `dist`
3. Ortam değişkeni: `VITE_API_URL=https://<backend-adresi>/api`. **Dikkat:** bu değer derleme anında koda gömülür; değişirse yeniden derleyin.
4. Backend'in `CORS_ORIGINS` ayarına frontend'in adresini ekleyin.

Rotalar `#/rapor` gibi **hash** ile çalıştığı için sunucuda ek yönlendirme kuralı gerekmez (sayfa yenilense de 404 olmaz).
Ayrıntılar ve olası sorunlar: backend [docs/dagitim.md](https://github.com/hasankamiloglu/belgematik-backend/blob/main/docs/dagitim.md)

## Lisans

Bu proje Bilgisayar Uygulamaları I dersi kapsamında geliştirilmektedir.
