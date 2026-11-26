// CikarimPenceresi.jsx - Belgeden veri çıkarma penceresi (Hafta 7).
//
// 1) Kullanıcı şema seçer (fiş / fatura / kartvizit / kendi şeması)
// 2) "Verileri çıkar" -> backend: OCR -> alan eşleme -> doğrulama -> kayıt
// 3) Sonuç tablosu: her alanın değeri, güveni ve doğrulama sonucu + iş kuralları
//
// Bu ekran hiçbir kontrolü kendisi yapmaz; hepsi backend'de yapılır, burada sadece gösterilir.
//
// Hafta 10: Yöntem seçimi -> "Kural tabanlı" veya "Yapay zekâ (Gemini)".
//   ŞEFFAFLIK: hangi yöntem / model / istem sürümü kullanıldı yazılır, modelin ham JSON
//   çıktısı açılabilir. Düşük güvenli alanlar ⚠ ile işaretlenir (kullanıcı kontrol etmeli).

import { useEffect, useState } from "react";
import { belgeIsle, cikarimGetir, semalariGetir } from "../api/client.js";
import KorumaliGorsel from "./KorumaliGorsel.jsx";

// Hafta 9: OCR motorlarının ekranda görünen adları
const MOTOR_ADLARI = { tesseract: "Tesseract (bilgisayarda)", ocr_space: "OCR.space (harici API)",
                       yapay_zeka: "OCR yapılamadı" };
const YONTEM_ADLARI = { kural: "Kural tabanlı", yapay_zeka: "Yapay zekâ" };

// Alan adlarının ekranda okunacak hâli: toplam_tutar -> "Toplam tutar"
const okunakli = (ad) => ad.charAt(0).toUpperCase() + ad.slice(1).replaceAll("_", " ");

// Değerleri veri tipine göre Türkçe gösterir: 247.50 -> "247,50 TL", 2026-10-12 -> "12.10.2026"
function goster(alan) {
  if (alan.deger == null) return <span className="muted">— bulunamadı</span>;
  if (alan.veri_tipi === "para")
    return Number(alan.deger).toLocaleString("tr-TR", { minimumFractionDigits: 2 }) + " TL";
  if (alan.veri_tipi === "tarih") return new Date(alan.deger).toLocaleDateString("tr-TR");
  if (alan.alan_adi === "kdv_orani") return `%${alan.deger}`;
  return alan.deger;
}

export default function CikarimPenceresi({ belge, kapat, islendi }) {
  const [semalar, setSemalar] = useState([]);
  const [semaId, setSemaId] = useState("");
  const [sonuc, setSonuc] = useState(null);
  const [calisiyor, setCalisiyor] = useState(false);
  const [hata, setHata] = useState("");
  const [yontem, setYontem] = useState("kural"); // Hafta 10

  useEffect(() => {
    // Şema listesini al; belge daha önce işlendiyse son sonucu da getir
    semalariGetir()
      .then((v) => {
        setSemalar(v.semalar);
        if (v.semalar.length) setSemaId((onceki) => onceki || v.semalar[0].id);
      })
      .catch((h) => setHata(h.message));
    if (belge.durum === "islendi") {
      cikarimGetir(belge.id)
        .then((v) => {
          setSonuc(v);
          setSemaId(v.sema.id);
          if (v.yontem) setYontem(v.yontem);
        })
        .catch(() => {}); // henüz sonuç yoksa sessizce geç
    }
  }, [belge.id, belge.durum]);

  async function isle() {
    setCalisiyor(true);
    setHata("");
    try {
      const v = await belgeIsle(belge.id, Number(semaId), yontem);
      setSonuc(v);
      islendi(); // listeyi yenile (belge durumu "İşlendi" olur)
    } catch (h) {
      setHata(h.message);
    } finally {
      setCalisiyor(false);
    }
  }

  const sorunlu = sonuc
    ? sonuc.alanlar.filter((a) => !a.gecerli_mi).length + sonuc.kural_sonuclari.filter((k) => !k.gecerli).length
    : 0;
  // Hafta 10: kurallar geçse bile güveni düşük alanlar kontrol edilmeli
  const dusukGuvenli = sonuc ? sonuc.alanlar.filter((a) => a.dusuk_guven).length : 0;

  return (
    <div className="modal-arka" onClick={kapat}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-baslik">
          <h2>{belge.dosya_adi}</h2>
          <button className="btn btn-light" onClick={kapat}>Kapat</button>
        </div>

        <div className="isle-satiri">
          <label>
            Şema
            <select value={semaId} onChange={(e) => setSemaId(e.target.value)}>
              {semalar.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.ad} {s.sistem_semasi_mi ? "" : "(benim)"}
                </option>
              ))}
            </select>
          </label>
          <label>
            Yöntem
            <select value={yontem} onChange={(e) => setYontem(e.target.value)}>
              <option value="kural">Kural tabanlı</option>
              <option value="yapay_zeka">Yapay zekâ (Gemini)</option>
            </select>
          </label>
          <button className="btn" onClick={isle} disabled={calisiyor || !semaId}>
            {calisiyor ? "Okunuyor…" : sonuc ? "Tekrar çıkar" : "Verileri çıkar"}
          </button>
        </div>
        {hata && <p className="error">{hata}</p>}

        {sonuc && (
          <div className="cikarim">
            <div className="cikarim-gorsel">
              <KorumaliGorsel belgeId={belge.id} tur="islenmis" alt="Ön işlenmiş görsel" />
            </div>

            <div className="cikarim-sonuc">
              <div className={`sonuc ${sorunlu || dusukGuvenli ? "uyari" : "basari"}`}>
                {sorunlu ? (
                  <b>⚠ {sorunlu} sorun bulundu — kontrol edin</b>
                ) : dusukGuvenli ? (
                  <b>⚠ Kurallar geçti ama {dusukGuvenli} alanın güveni düşük — kontrol edin</b>
                ) : (
                  <b>✓ Tüm alanlar ve kurallar doğrulandı</b>
                )}
                <span className="small">
                  Şema: {sonuc.sema.ad} · Yöntem: {YONTEM_ADLARI[sonuc.yontem] || sonuc.yontem}
                  {sonuc.yontem === "yapay_zeka" && ` (${sonuc.ai_model}, istem ${sonuc.istem_surumu})`}
                  {" "}· OCR: {MOTOR_ADLARI[sonuc.ocr_motoru] || sonuc.ocr_motoru} · okuma güveni %
                  {Math.round(sonuc.ocr_guveni * 100)}
                </span>
              </div>

              {/* Hafta 10: yapay zekâ kullanılamadıysa (anahtar yok, bozuk çıktı...) nedeni */}
              {sonuc.ai_notu && <p className="info small">ℹ {sonuc.ai_notu}</p>}

              {/* Hafta 9: harici API çalışmadıysa ve yedek motor (Tesseract) kullanıldıysa nedeni */}
              {sonuc.ocr_notu && <p className="info small">ℹ {sonuc.ocr_notu}</p>}

              <div className="table-wrap">
                <table>
                  <thead>
                    <tr><th>Alan</th><th>Değer</th><th>Güven</th><th>Doğrulama</th></tr>
                  </thead>
                  <tbody>
                    {sonuc.alanlar.map((a) => (
                      <tr key={a.alan_adi}
                          className={!a.gecerli_mi ? "satir-hatali" : a.dusuk_guven ? "satir-dusuk" : ""}>
                        <td>
                          {okunakli(a.alan_adi)}
                          {a.zorunlu_mu && <span className="zorunlu" title="Zorunlu alan">*</span>}
                        </td>
                        <td><b>{goster(a)}</b></td>
                        <td>
                          {a.guven_skoru != null ? `%${Math.round(a.guven_skoru * 100)}` : "—"}
                          {a.dusuk_guven && <span className="uyari-yazi" title="Düşük güven"> ⚠</span>}
                        </td>
                        <td className="hucre-uzun">
                          {a.gecerli_mi ? <span className="ok-text">✓</span>
                            : <span className="err-text">✗ {a.hata_mesaji}</span>}
                          {a.dusuk_guven && <div className="uyari-yazi">Düşük güven — kontrol edin</div>}
                          {a.kaynak_notu && <div className="uyari-yazi">{a.kaynak_notu}</div>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {sonuc.kural_sonuclari.length > 0 && (
                <>
                  <h3>İş kuralları</h3>
                  <ul className="kurallar">
                    {sonuc.kural_sonuclari.map((k) => (
                      <li key={k.kural} className={k.gecerli ? "ok-text" : "err-text"}>
                        {k.gecerli ? "✓" : "✗"} <b>{k.kural}</b> — {k.mesaj}
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {/* details -> tıklayınca açılan bölüm */}
              <details>
                <summary>OCR'ın okuduğu ham metin</summary>
                <pre className="ham-metin">{sonuc.ham_metin}</pre>
              </details>
              {/* Hafta 10 - ŞEFFAFLIK: yapay zekânın doğrulanmadan önceki ham cevabı */}
              {sonuc.ai_ham_cikti && (
                <details>
                  <summary>Yapay zekânın ham JSON çıktısı</summary>
                  <pre className="ham-metin">{JSON.stringify(sonuc.ai_ham_cikti, null, 2)}</pre>
                </details>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
