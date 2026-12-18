// Karsilastirma.jsx - Orijinal görsel ile ön işlenmiş görseli yan yana gösteren pencere.
// Ön işlemenin ne yaptığını (döndürme, gri ton, kontrast) gözle görmeyi sağlar.

import KorumaliGorsel from "./KorumaliGorsel.jsx";
import Pencere from "./Pencere.jsx";

export default function Karsilastirma({ belge, kapat }) {
  return (
    // Hafta 14: ortak Pencere bileşeni (Esc ile kapanır, klavye odağı, ekran okuyucu)
    <Pencere baslik={belge.dosya_adi} kapat={kapat}>

      <div className="kiyas">
        <figure>
          <figcaption>Orijinal</figcaption>
          <KorumaliGorsel belgeId={belge.id} tur="orijinal" alt="Orijinal görsel" />
        </figure>
        <figure>
          <figcaption>Ön işlenmiş (OCR'a gidecek)</figcaption>
          <KorumaliGorsel belgeId={belge.id} tur="islenmis" alt="Ön işlenmiş görsel" />
        </figure>
      </div>

      <p className="muted small">
        Yapılanlar: yön düzeltme (EXIF) · gri tonlama · en fazla 2000 piksele küçültme ·
        otomatik kontrast · keskinleştirme. Boyut: {belge.genislik}×{belge.yukseklik} px ·
        Kalite: {belge.kalite_puani}/100
      </p>
    </Pencere>
  );
}
