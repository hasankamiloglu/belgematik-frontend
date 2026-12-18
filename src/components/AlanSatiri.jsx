// AlanSatiri.jsx - Çıkarım tablosunda TEK bir alanın satırı (Hafta 11: düzeltme arayüzü).
//
// Normal görünüm:  Alan | Değer | Güven | Doğrulama | [Düzelt] (+ düşük güvenliyse [✓ Doğru])
// Düzenleme:       Alan | [ metin kutusu ] | ... | [Kaydet] [İptal]
//
// Kontrolün HİÇBİRİ burada yapılmaz. Kullanıcının yazdığı değer backend'e gider;
// backend biçimi düzeltir ("247,50 TL" -> "247.50"), alan kurallarıyla doğrular
// (VKN kontrol hanesi, tarih, zorunlu alan...) ve geçersizse 400 hatasıyla reddeder.
// Hata mesajı satırın altında gösterilir.

import { useState } from "react";

const okunakli = (ad) => ad.charAt(0).toUpperCase() + ad.slice(1).replaceAll("_", " ");

// Değerleri veri tipine göre Türkçe gösterir: 247.50 -> "247,50 TL", 2026-10-12 -> "12.10.2026"
export function goster(alan) {
  if (alan.deger == null) return <span className="muted">— bulunamadı</span>;
  if (alan.veri_tipi === "para")
    return Number(alan.deger).toLocaleString("tr-TR", { minimumFractionDigits: 2 }) + " TL";
  if (alan.veri_tipi === "tarih") return new Date(alan.deger).toLocaleDateString("tr-TR");
  if (alan.alan_adi === "kdv_orani") return `%${alan.deger}`;
  return alan.deger;
}

// Düzenleme kutusuna konacak ilk değer (kullanıcının alıştığı Türkçe biçimde)
function duzenlemeMetni(alan) {
  if (alan.deger == null) return "";
  if (alan.veri_tipi === "para") return String(alan.deger).replace(".", ",");
  if (alan.veri_tipi === "tarih") {
    const [y, a, g] = String(alan.deger).split("-");
    return `${g}.${a}.${y}`;
  }
  return String(alan.deger);
}

const IPUCU = { para: "ör. 247,50", tarih: "ör. 12.10.2026", sayi: "ör. 20", metin: "" };

export default function AlanSatiri({ alan, kilitli, kaydet }) {
  const [duzenleniyor, setDuzenleniyor] = useState(false);
  const [metin, setMetin] = useState("");
  const [hata, setHata] = useState("");
  const [bekliyor, setBekliyor] = useState(false);

  function duzenlemeyiAc() {
    setMetin(duzenlemeMetni(alan));
    setHata("");
    setDuzenleniyor(true);
  }

  // deger -> kaydedilecek metin. "✓ Doğru" butonu mevcut değeri olduğu gibi gönderir
  // (backend bunu "kontrol edildi" olarak işaretler, değeri değiştirmez).
  async function gonder(deger) {
    setBekliyor(true);
    setHata("");
    try {
      await kaydet(alan.alan_id, deger);
      setDuzenleniyor(false);
    } catch (h) {
      setHata(h.message); // ör. "vergi_no: Vergi numarasının kontrol hanesi tutmuyor"
    } finally {
      setBekliyor(false);
    }
  }

  const sinif = !alan.gecerli_mi ? "satir-hatali"
    : alan.dusuk_guven && !alan.kontrol_edildi ? "satir-dusuk" : "";

  return (
    <tr className={sinif}>
      <td>
        {okunakli(alan.alan_adi)}
        {alan.zorunlu_mu && <span className="zorunlu" title="Zorunlu alan">*</span>}
      </td>

      <td>
        {duzenleniyor ? (
          <form className="duzelt-form" onSubmit={(e) => { e.preventDefault(); gonder(metin); }}>
            {/* Hafta 14: Esc düzenlemeyi iptal eder (pencereyi kapatmaz: stopPropagation)
                Hafta 15 (H15-1, demo provasında bulundu): kutu açılınca eski değer SEÇİLİ gelir;
                yazmaya başlayınca eskisinin yerine geçer. Eskiden imleç sona konuyordu ve
                "25,00" yazılı kutuya "15,00" yazınca "25,0015,00" oluyordu. */}
            <input autoFocus onFocus={(e) => e.target.select()}
                   value={metin} placeholder={IPUCU[alan.veri_tipi] || ""}
                   aria-label={`${okunakli(alan.alan_adi)} için yeni değer`}
                   onKeyDown={(e) => {
                     if (e.key === "Escape") { e.stopPropagation(); setDuzenleniyor(false); setHata(""); }
                   }}
                   onChange={(e) => setMetin(e.target.value)} disabled={bekliyor} />
          </form>
        ) : (
          <b>{goster(alan)}</b>
        )}
        {alan.duzeltildi_mi && !duzenleniyor && (
          <span className="rozet-duzeltildi" title="Kullanıcı düzeltti"> ✎ düzeltildi</span>
        )}
        {hata && duzenleniyor && <div className="err-text small" role="alert">{hata}</div>}
      </td>

      <td>
        {alan.guven_skoru != null ? `%${Math.round(alan.guven_skoru * 100)}` : "—"}
        {alan.dusuk_guven && !alan.kontrol_edildi && <span className="uyari-yazi" title="Düşük güven"> ⚠</span>}
      </td>

      <td className="hucre-uzun">
        {alan.gecerli_mi ? <span className="ok-text">✓</span>
          : <span className="err-text">✗ {alan.hata_mesaji}</span>}
        {alan.dusuk_guven && !alan.kontrol_edildi && (
          <div className="uyari-yazi">Düşük güven — kontrol edin</div>
        )}
        {alan.kaynak_notu && <div className="uyari-yazi">{alan.kaynak_notu}</div>}
      </td>

      <td className="hucre-islem">
        {kilitli ? null : duzenleniyor ? (
          <>
            <button className="btn btn-kucuk" onClick={() => gonder(metin)} disabled={bekliyor}>
              {bekliyor ? "…" : "Kaydet"}
            </button>
            <button className="btn btn-light btn-kucuk" disabled={bekliyor}
                    onClick={() => { setDuzenleniyor(false); setHata(""); }}>İptal</button>
          </>
        ) : (
          <>
            <button className="btn btn-light btn-kucuk" onClick={duzenlemeyiAc}>Düzelt</button>
            {alan.dusuk_guven && !alan.kontrol_edildi && alan.deger != null && (
              <button className="btn btn-light btn-kucuk" title="Değer doğru, değiştirmeden onayla"
                      onClick={() => gonder(duzenlemeMetni(alan))} disabled={bekliyor}>✓ Doğru</button>
            )}
          </>
        )}
      </td>
    </tr>
  );
}
