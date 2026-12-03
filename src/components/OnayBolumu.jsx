// OnayBolumu.jsx - Onay akışı + düzeltme geçmişi (Hafta 11).
//
// Onaylanmamış kayıt:  [Onayla] butonu. Sorun varsa buton kapalıdır ve nedenleri listelenir
//                      (backend'den gelen onay_engelleri: geçersiz alan, tutmayan kural,
//                       kontrol edilmemiş düşük güvenli alan).
// Onaylanmış kayıt:    "✓ Onaylandı" + [Onayı kaldır]. Kayıt kilitlidir: düzeltilemez,
//                      yeniden işlenemez, silinemez (kurallar backend'de).
// Düzeltme geçmişi:    kim, ne zaman, hangi alanı neyden neye değiştirdi.

import { useEffect, useState } from "react";
import { duzeltmeGecmisi } from "../api/client.js";

const tarih = (t) => new Date(t).toLocaleString("tr-TR");
const okunakli = (ad) => ad.charAt(0).toUpperCase() + ad.slice(1).replaceAll("_", " ");

export default function OnayBolumu({ belgeId, sonuc, onayla, onayiKaldir }) {
  const [gecmis, setGecmis] = useState([]);
  const [bekliyor, setBekliyor] = useState(false);
  const onayli = sonuc.durum === "onaylandi";

  // Sonuç her değiştiğinde (düzeltme, onay) geçmişi yeniden al
  useEffect(() => {
    duzeltmeGecmisi(belgeId).then((v) => setGecmis(v.gecmis)).catch(() => setGecmis([]));
  }, [belgeId, sonuc]);

  async function calistir(islem) {
    setBekliyor(true);
    try {
      await islem();
    } finally {
      setBekliyor(false);
    }
  }

  return (
    <div className="onay-bolumu">
      {onayli ? (
        <div className="sonuc basari">
          <b>✓ Onaylandı — {tarih(sonuc.onay_tarihi)}</b>
          <span className="small">Kayıt kilitli: düzeltilemez, yeniden işlenemez, silinemez.</span>
          <div>
            <button className="btn btn-light btn-kucuk" disabled={bekliyor}
                    onClick={() => calistir(onayiKaldir)}>Onayı kaldır</button>
          </div>
        </div>
      ) : (
        <div className="onay-satiri">
          <button className="btn" disabled={!sonuc.onaylanabilir || bekliyor}
                  onClick={() => calistir(onayla)}>
            {bekliyor ? "Onaylanıyor…" : "Sonucu onayla"}
          </button>
          {sonuc.onay_engelleri.length > 0 && (
            <div className="small">
              <b>Onaylamadan önce düzeltin:</b>
              <ul className="kurallar">
                {sonuc.onay_engelleri.map((e) => <li key={e} className="err-text">✗ {e}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      <details>
        <summary>Düzeltme geçmişi ({gecmis.length})</summary>
        {gecmis.length === 0 ? (
          <p className="muted small">Henüz düzeltme yapılmadı.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Zaman</th><th>Alan</th><th>İşlem</th><th>Eski</th><th>Yeni</th><th>Kim</th></tr>
              </thead>
              <tbody>
                {gecmis.map((g) => (
                  <tr key={g.id}>
                    <td>{tarih(g.tarih)}</td>
                    <td>{okunakli(g.alan_adi)}</td>
                    <td>{g.islem === "duzeltme" ? "Düzeltme" : "Kontrol (doğru)"}</td>
                    <td>{g.eski_deger ?? "—"}</td>
                    <td><b>{g.yeni_deger ?? "—"}</b></td>
                    <td className="small">{g.email || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </details>
    </div>
  );
}
