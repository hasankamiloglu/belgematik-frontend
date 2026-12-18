// App.jsx - Ana bileşen. Adrese (rota) göre hangi sayfanın gösterileceğine karar verir.
//
// Bileşen (component) nedir? Sayfanın tekrar kullanılabilir bir parçası.
// Her bileşen bir JavaScript fonksiyonudur ve ekranda ne görüneceğini döndürür.
//
// Sayfalar ve erişim kuralları:
//   #/          -> Ana sayfa          (herkes)
//   #/giris     -> Giriş              (herkes)
//   #/kayit     -> Kayıt              (herkes)
//   #/panel     -> Kişisel panel      (giriş yapmış herkes)
//   #/belgeler  -> Belge yükleme      (giriş yapmış herkes)  [Hafta 6]
//   #/semalar   -> Şema tanımı        (giriş yapmış herkes)  [Hafta 7]
//   #/rapor     -> Kalite raporu      (giriş yapmış herkes)  [Hafta 12]
//   #/yonetici  -> Yönetici paneli    (sadece yönetici)

import { useEffect } from "react";
import { useOturum } from "./auth/OturumContext.jsx";
import Header from "./components/Header.jsx";
import Hero from "./components/Hero.jsx";
import KorumaliSayfa from "./components/KorumaliSayfa.jsx";
import ModuleList from "./components/ModuleList.jsx";
import { useHashRota } from "./hooks/useHashRota.js";
import BelgelerSayfasi from "./pages/BelgelerSayfasi.jsx";
import GirisSayfasi from "./pages/GirisSayfasi.jsx";
import KayitSayfasi from "./pages/KayitSayfasi.jsx";
import PanelSayfasi from "./pages/PanelSayfasi.jsx";
import RaporSayfasi from "./pages/RaporSayfasi.jsx";
import SemalarSayfasi from "./pages/SemalarSayfasi.jsx";
import YoneticiSayfasi from "./pages/YoneticiSayfasi.jsx";

// Hafta 14: her sayfanın sekme başlığı. Tarayıcı sekmesinde, geçmişte ve ekran okuyucuda
// "Belgematik" yerine hangi sayfada olunduğu görünür.
const BASLIKLAR = {
  "/": "Ana sayfa",
  "/giris": "Giriş",
  "/kayit": "Kayıt ol",
  "/panel": "Panelim",
  "/belgeler": "Belgelerim",
  "/semalar": "Şemalar",
  "/rapor": "Kalite raporu",
  "/yonetici": "Yönetici paneli",
};

function Sayfa({ rota }) {
  switch (rota) {
    case "/giris":
      return <GirisSayfasi />;
    case "/kayit":
      return <KayitSayfasi />;
    case "/panel":
      return (
        <KorumaliSayfa>
          <PanelSayfasi />
        </KorumaliSayfa>
      );
    case "/belgeler":
      return (
        <KorumaliSayfa>
          <BelgelerSayfasi />
        </KorumaliSayfa>
      );
    case "/semalar":
      return (
        <KorumaliSayfa>
          <SemalarSayfasi />
        </KorumaliSayfa>
      );
    case "/rapor":
      return (
        <KorumaliSayfa>
          <RaporSayfasi />
        </KorumaliSayfa>
      );
    case "/yonetici":
      return (
        <KorumaliSayfa yetki="yonetici">
          <YoneticiSayfasi />
        </KorumaliSayfa>
      );
    case "/":
      return (
        <>
          <Hero />
          <ModuleList />
        </>
      );
    default:
      return (
        <section className="card center">
          <div className="big-code">404</div>
          <h2>Sayfa bulunamadı</h2>
          <a className="btn" href="#/">Ana sayfa</a>
        </section>
      );
  }
}

export default function App() {
  const rota = useHashRota(); // adres çubuğundaki #/... kısmı
  const { setBilgiMesaji } = useOturum();

  // Hafta 8 hata düzeltmesi: "Çıkış yapıldı" gibi bilgi mesajı hafızada kalıyor ve
  // kullanıcı daha sonra giriş sayfasına döndüğünde ilgisiz şekilde tekrar görünüyordu.
  // Ana sayfaya veya kayıt sayfasına geçilince eski mesaj silinir.
  useEffect(() => {
    if (rota === "/" || rota === "/kayit") setBilgiMesaji("");
  }, [rota, setBilgiMesaji]);

  // Hafta 14: sayfa değişince sekme başlığını güncelle ve sayfanın en üstüne çık
  useEffect(() => {
    document.title = `${BASLIKLAR[rota] || "Sayfa bulunamadı"} · Belgematik`;
    window.scrollTo(0, 0);
  }, [rota]);

  return (
    <>
      {/* Hafta 14: klavye kullanıcıları için "menüyü atla" bağlantısı (Tab'a basınca görünür) */}
      <a className="atla-link" href="#icerik" onClick={(e) => {
        e.preventDefault(); // hash rotayı bozmasın; sadece odağı içeriğe taşı
        document.getElementById("icerik")?.focus();
      }}>İçeriğe geç</a>
      <Header />
      <main className="container" id="icerik" tabIndex={-1}>
        <Sayfa rota={rota} />
      </main>
      <footer className="footer">
        Görüntüden Yapılandırılmış Veri Çıkarma · Bilgisayar Uygulamaları I Projesi
      </footer>
    </>
  );
}
