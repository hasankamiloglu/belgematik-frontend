// RaporSayfasi.jsx - Çıkarım Kalitesi Raporu (Hafta 12).
//
// Bütün hesaplar BACKEND'de yapılır (app/services/rapor_servisi.py); bu sayfa sadece gösterir.
// Böylece ekrandaki sayı ile CSV'deki sayı her zaman aynıdır.
//
//   Süzgeçler  -> başlangıç / bitiş tarihi, şema, (yönetici) tüm kullanıcılar
//   Bildirimler -> backend'in ürettiği uyarılar (düşük doğruluklu alan, bekleyen kayıt...)
//   Kartlar    -> alan doğruluğu, belge doğruluğu, onay oranı, en çok düzeltilen alan
//   Grafikler  -> alan bazında doğruluk, güven kalibrasyonu, yöntem karşılaştırma, günlük
//   CSV indir  -> aynı rapor, Excel'de açılır

import { useEffect, useState } from "react";
import { kaliteRaporu, kaliteRaporuCsv, semalariGetir } from "../api/client.js";
import { useOturum } from "../auth/OturumContext.jsx";
import { GunlukGrafik, YuzdeCubuklari, yuzde } from "../components/Grafikler.jsx";

// Tarihler YEREL saate göre (toISOString UTC verir: Türkiye'de gece 00:00-03:00 arası bir gün geri kalırdı)
const yerelTarih = (t) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
const bugun = () => yerelTarih(new Date());
const gunOnce = (n) => { const t = new Date(); t.setDate(t.getDate() - n); return yerelTarih(t); };
const okunakli = (ad) => ad.charAt(0).toUpperCase() + ad.slice(1).replaceAll("_", " ");
const YONTEM = { kural: "Kural tabanlı", yapay_zeka: "Yapay zekâ" };

function Kart({ baslik, metrik, aciklama }) {
  return (
    <div className="card stat" title={aciklama}>
      <span>{baslik}</span>
      <b className="kpi">{yuzde(metrik.oran)}</b>
      <span className="small muted">
        n = {metrik.n}{metrik.az_veri && <span className="etiket-az"> · az veri</span>}
      </span>
    </div>
  );
}

export default function RaporSayfasi() {
  const { kullanici } = useOturum();
  const [filtre, setFiltre] = useState({ baslangic: gunOnce(29), bitis: bugun(), sema_id: "", kapsam: "kendi" });
  const [semalar, setSemalar] = useState([]);
  const [rapor, setRapor] = useState(null);
  const [hata, setHata] = useState("");
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => { semalariGetir().then((v) => setSemalar(v.semalar)).catch(() => {}); }, []);

  useEffect(() => {
    setYukleniyor(true);
    setHata("");
    kaliteRaporu(filtre)
      .then(setRapor)
      .catch((h) => setHata(h.message))
      .finally(() => setYukleniyor(false));
  }, [filtre]);

  const degistir = (alan) => (e) =>
    setFiltre({ ...filtre, [alan]: e.target.type === "checkbox" ? (e.target.checked ? "tum" : "kendi") : e.target.value });

  async function csvIndir() {
    try {
      const blob = await kaliteRaporuCsv(filtre);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `belgematik-kalite-raporu-${filtre.baslangic}_${filtre.bitis}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (h) {
      setHata(h.message);
    }
  }

  const o = rapor?.ozet;
  return (
    <section className="rapor">
      <h1>Çıkarım Kalitesi Raporu</h1>
      <p className="muted small">
        Doğruluk, <b>onaylanmış</b> kayıtlardan hesaplanır: onaylı kayıtta kullanıcının düzeltmediği alan
        "doğru", düzelttiği alan "yanlış" sayılır. Her belgenin yalnızca <b>son</b> çıkarımı sayılır.
      </p>

      {/* SÜZGEÇLER: hepsi tek satırda, grafiklerin üstünde */}
      <div className="card rapor-suzgec">
        <label>Başlangıç <input type="date" value={filtre.baslangic} max={filtre.bitis}
                                onChange={degistir("baslangic")} /></label>
        <label>Bitiş <input type="date" value={filtre.bitis} min={filtre.baslangic} max={bugun()}
                            onChange={degistir("bitis")} /></label>
        <label>Şema
          <select value={filtre.sema_id} onChange={degistir("sema_id")}>
            <option value="">Tümü</option>
            {semalar.map((s) => <option key={s.id} value={s.id}>{s.ad}</option>)}
          </select>
        </label>
        {kullanici?.yetki === "yonetici" && (
          <label className="onay-kutusu">
            <input type="checkbox" checked={filtre.kapsam === "tum"} onChange={degistir("kapsam")} />
            Tüm kullanıcılar
          </label>
        )}
        <button className="btn" onClick={csvIndir} disabled={!rapor}>⬇ CSV indir (Excel)</button>
      </div>

      {hata && <p className="error" role="alert">{hata}</p>}
      {yukleniyor && !rapor && <p className="muted">Rapor hazırlanıyor…</p>}

      {rapor && (
        <div className={yukleniyor ? "soluk" : ""} aria-busy={yukleniyor}>
          {/* BİLDİRİMLER */}
          {rapor.uyarilar.length > 0 && (
            <div className="rapor-uyarilar" role="status">
              {rapor.uyarilar.map((u) => (
                <p key={u.mesaj} className={u.seviye === "uyari" ? "sonuc uyari" : "info"}>
                  {u.seviye === "uyari" ? "⚠ " : "ℹ "}{u.mesaj}
                </p>
              ))}
            </div>
          )}

          {/* ÖZET KARTLARI */}
          <div className="grid">
            <Kart baslik="Alan doğruluğu" metrik={o.alan_dogrulugu}
                  aciklama="Onaylı kayıtlarda düzeltilmeden kabul edilen alanların oranı" />
            <Kart baslik="Belge doğruluğu" metrik={o.belge_dogrulugu}
                  aciklama="Hiç düzeltme gerekmeden onaylanan belgelerin oranı" />
            <Kart baslik="Onay oranı" metrik={o.onay_orani} aciklama="Onaylanan / toplam çıkarım" />
            <div className="card stat">
              <span>Çıkarım</span>
              <b className="kpi">{o.cikarim}</b>
              <span className="small muted">{o.onaylanan} onaylı · {o.bekleyen} bekliyor</span>
            </div>
            <div className="card stat">
              <span>En çok düzeltilen alan</span>
              <b className="kpi kpi-yazi">
                {rapor.en_cok_duzeltilen ? okunakli(rapor.en_cok_duzeltilen.alan_adi) : "—"}
              </b>
              <span className="small muted">
                {rapor.en_cok_duzeltilen
                  ? `${rapor.en_cok_duzeltilen.duzeltilen} kez · doğruluk ${yuzde(rapor.en_cok_duzeltilen.dogruluk.oran)}`
                  : "düzeltme yok"}
              </span>
            </div>
          </div>

          {/* ALAN BAZINDA */}
          <div className="card rapor-bolum">
            <h2>Alan bazında doğruluk</h2>
            <p className="small muted">Onaylı kayıtlarda düzeltilmeden kabul edilen değer oranı. Ölçek 0–100.</p>
            <YuzdeCubuklari baslik="Alan bazında doğruluk" satirlar={rapor.alanlar.map((a) => ({
              ad: `${okunakli(a.alan_adi)}${semalar.length && !filtre.sema_id ? ` (${a.sema})` : ""}`,
              metrik: a.dogruluk,
              uyari: a.dogruluk.oran != null && !a.dogruluk.az_veri && a.dogruluk.oran < 0.8,
            }))} />
            <details>
              <summary>Tablo olarak göster</summary>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Alan</th><th>Şema</th><th>Çıkarım</th><th>Onaylı</th><th>Düzeltilen</th>
                    <th>Doğruluk</th><th>Bulunamadı</th><th>Ort. ilk güven</th></tr></thead>
                  <tbody>
                    {rapor.alanlar.map((a) => (
                      <tr key={a.sema + a.alan_adi}>
                        <td>{okunakli(a.alan_adi)}</td><td>{a.sema}</td><td>{a.toplam}</td><td>{a.onayli}</td>
                        <td>{a.duzeltilen}</td><td>{yuzde(a.dogruluk.oran)}</td>
                        <td>{a.bulunamadi} ({yuzde(a.bulunamama.oran)})</td><td>{yuzde(a.ort_ilk_guven)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>

          <div className="rapor-iki">
            {/* GÜVEN KALİBRASYONU */}
            <div className="card rapor-bolum">
              <h2>Güven skoru ne kadar doğru?</h2>
              <p className="small muted">
                Sistemin ilk güvenine göre gruplanan alanların gerçekte doğru çıkma oranı.
                İyi bir sistemde güven arttıkça doğruluk da artar.
              </p>
              <YuzdeCubuklari baslik="Güven aralığına göre gerçek doğruluk" satirlar={rapor.guven_araliklari.map((g) => ({
                ad: `Güven ${g.aralik.replace(/\./g, ",")}`, metrik: g.dogruluk, uyari: false,
              }))} />
              {rapor.guven_araliklari.length === 0 && <p className="muted small">Onaylı kayıt yok.</p>}
            </div>

            {/* YÖNTEM KARŞILAŞTIRMA */}
            <div className="card rapor-bolum">
              <h2>Yöntem karşılaştırması</h2>
              <p className="small muted">Kural tabanlı (Hafta 7) ve yapay zekâ (Hafta 10) yöntemlerinin alan doğruluğu.</p>
              <YuzdeCubuklari baslik="Yönteme göre doğruluk" satirlar={rapor.yontemler.map((y) => ({
                ad: `${YONTEM[y.yontem] || y.yontem} (${y.cikarim} belge)`, metrik: y.dogruluk, uyari: false,
              }))} />
              {rapor.yontemler.length === 0 && <p className="muted small">Bu aralıkta çıkarım yok.</p>}
            </div>
          </div>

          {/* GÜNLÜK */}
          <div className="card rapor-bolum">
            <h2>Günlük işlenen ve onaylanan belge</h2>
            <GunlukGrafik gunler={rapor.gunluk} />
            <details>
              <summary>Tablo olarak göster</summary>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Gün</th><th>İşlenen</th><th>Onaylanan</th></tr></thead>
                  <tbody>
                    {rapor.gunluk.filter((g) => g.islenen).map((g) => (
                      <tr key={g.gun}><td>{new Date(g.gun).toLocaleDateString("tr-TR")}</td>
                        <td>{g.islenen}</td><td>{g.onaylanan}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </div>
      )}
    </section>
  );
}
