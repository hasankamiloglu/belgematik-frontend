// YoneticiSayfasi.jsx - SADECE yöneticinin gördüğü sayfa.
// Veriler GET /api/yonetici/kullanicilar adresinden gelir; bu adres backend'de
// @yetki_gerekli("yonetici") ile korunur. Yönetici olmayan biri istek atarsa 403 alır.
//
// Hafta 9: "Harici OCR API" bölümü -> GET /api/yonetici/api-cagrilari
// Hafta 10: aynı bölümde yapay zekâ (Gemini) modeli, maskeli anahtarı ve çağrıları da görünür.
//   Seçili motor, MASKELİ anahtar (gerçek anahtar tarayıcıya hiç gelmez),
//   son 24 saatin özeti ve son API çağrıları (hata türü, HTTP kodu, deneme, süre).

import { useEffect, useState } from "react";
import { apiCagrilari, yoneticiOzeti } from "../api/client.js";

// Hata türlerinin Türkçe açıklaması (backend: app/services/ocr/harici_api.py)
const HATA_TURLERI = {
  anahtar_yok: "Anahtar tanımlı değil",
  kimlik: "Anahtar geçersiz",
  hiz_siniri: "Hız sınırı",
  zaman_asimi: "Zaman aşımı",
  baglanti: "Bağlantı yok",
  sunucu: "Servis hatası",
  yanit: "Bozuk cevap",
  dosya: "Dosya sorunu",
  guvenlik: "Güvenlik engeli",   // Hafta 10
  cikti: "Geçersiz AI çıktısı",  // Hafta 10
};

function ApiBolumu() {
  const [veri, setVeri] = useState(null);
  const [hata, setHata] = useState("");

  const yenile = () => {
    setHata("");
    apiCagrilari()
      .then(setVeri)
      .catch((h) => setHata(`${h.durum}: ${h.message}`));
  };
  useEffect(yenile, []);

  if (hata) return <p className="error" role="alert">{hata}</p>;
  if (!veri) return <p className="muted">Yükleniyor…</p>;

  const ozet = veri.son_24_saat;
  return (
    <>
      <h2>
        Harici API'ler (OCR + yapay zekâ){" "}
        <button className="btn btn-light btn-kucuk" onClick={yenile}>Yenile</button>
      </h2>
      <div className="grid">
        <div className="card stat"><span>Seçili motor</span><b>{veri.secili_motor}</b></div>
        <div className="card stat"><span>API anahtarı</span><b>{veri.anahtar || "tanımlı değil"}</b></div>
        <div className="card stat"><span>Dakika sınırı</span><b>{veri.dakika_siniri} çağrı</b></div>
        {/* Hafta 10: yapay zekâ servisi */}
        <div className="card stat"><span>Yapay zekâ modeli</span><b>{veri.yapay_zeka.model}</b></div>
        <div className="card stat"><span>Yapay zekâ anahtarı</span><b>{veri.yapay_zeka.anahtar || "tanımlı değil"}</b></div>
        <div className="card stat">
          <span>Son 24 saat</span>
          <b>
            {ozet.toplam} çağrı · <span className="ok-text">{ozet.basarili} başarılı</span> ·{" "}
            <span className="err-text">{ozet.hatali} hatalı</span>
          </b>
        </div>
        <div className="card stat"><span>Ortalama süre</span><b>{ozet.ort_sure_ms} ms</b></div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Zaman</th><th>Servis</th><th>Kullanıcı</th><th>Belge</th><th>Sonuç</th><th>HTTP</th><th>Deneme</th><th>Süre</th><th>Mesaj</th></tr>
          </thead>
          <tbody>
            {veri.cagrilar.length === 0 && (
              <tr><td colSpan="9" className="muted">Henüz API çağrısı yok.</td></tr>
            )}
            {veri.cagrilar.map((c) => (
              <tr key={c.id}>
                <td>{tarih(c.tarih)}</td>
                <td>{c.servis}</td>
                <td>{c.email || "—"}</td>
                <td>{c.belge_id ?? "—"}</td>
                <td>
                  {c.durum === "basarili"
                    ? <span className="ok-text">Başarılı</span>
                    : <span className="err-text">{HATA_TURLERI[c.hata_turu] || c.hata_turu}</span>}
                </td>
                <td>{c.http_kodu ?? "—"}</td>
                <td>{c.deneme_sayisi}</td>
                <td>{c.sure_ms} ms</td>
                <td className="small">{c.hata_mesaji || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

const tarih = (t) => (t ? new Date(t).toLocaleString("tr-TR") : "—");

export default function YoneticiSayfasi() {
  const [veri, setVeri] = useState(null);
  const [hata, setHata] = useState("");

  useEffect(() => {
    yoneticiOzeti()
      .then(setVeri)
      .catch((h) => setHata(`${h.durum}: ${h.message}`));
  }, []);

  if (hata) return <p className="error" role="alert">{hata}</p>;
  if (!veri) return <p className="muted">Yükleniyor…</p>;

  return (
    <section>
      <h1>Yönetici paneli</h1>

      <h2>Kullanıcılar ({veri.kullanicilar.length})</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>#</th><th>Ad soyad</th><th>E-posta</th><th>Hesap türü</th><th>Yetki</th><th>Son giriş</th></tr>
          </thead>
          <tbody>
            {veri.kullanicilar.map((k) => (
              <tr key={k.id}>
                <td>{k.id}</td>
                <td>{k.ad_soyad}</td>
                <td>{k.email}</td>
                <td>{k.rol}</td>
                <td><span className={`badge ${k.yetki}`}>{k.yetki}</span></td>
                <td>{tarih(k.son_giris)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ApiBolumu />

      <h2>Son giriş denemeleri</h2>
      <p className="muted small">Başarısız denemeler de kaydedilir. Parola asla kaydedilmez.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Zaman</th><th>E-posta</th><th>Sonuç</th><th>IP</th></tr>
          </thead>
          <tbody>
            {veri.son_giris_denemeleri.map((d, i) => (
              <tr key={i}>
                <td>{tarih(d.tarih)}</td>
                <td>{d.email}</td>
                <td>{d.basarili ? <span className="ok-text">Başarılı</span> : <span className="err-text">Başarısız</span>}</td>
                <td>{d.ip_adresi}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
