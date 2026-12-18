// Pencere.jsx - Ortak açılır pencere (modal) bileşeni (Hafta 14: erişilebilirlik).
//
// Eskiden her pencere (Karsilastirma, CikarimPenceresi) kendi <div className="modal">'ını
// yazıyordu ve klavyeyle kullanılamıyordu. Artık hepsi bu bileşeni kullanır:
//   - Esc tuşu pencereyi kapatır
//   - Pencere açılınca klavye odağı (focus) pencereye gelir, kapanınca eski yerine döner
//   - Ekran okuyucu için role="dialog" + aria-modal + başlık (aria-labelledby)
//   - Pencere açıkken arkadaki sayfa kaymaz
//   - Arka plana tıklamak da kapatır (eskisi gibi)

import { useEffect, useId, useRef } from "react";

export default function Pencere({ baslik, kapat, children }) {
  const kutu = useRef(null);
  const baslikId = useId(); // her pencereye benzersiz id (aria-labelledby için)
  // kapat fonksiyonu her çizimde yeniden oluşabilir. useEffect'e doğrudan verseydik efekt her
  // seferinde yeniden çalışır ve odağı kullanıcının yazdığı kutudan çalardı. Ref ile tutuyoruz.
  const kapatRef = useRef(kapat);
  kapatRef.current = kapat;

  useEffect(() => {
    const oncekiOdak = document.activeElement; // pencere açılmadan önce odak neredeydi?
    kutu.current?.focus();

    function tus(e) {
      if (e.key === "Escape") kapatRef.current();
    }
    document.addEventListener("keydown", tus);
    const eskiTasma = document.body.style.overflow;
    document.body.style.overflow = "hidden"; // arkadaki sayfa kaymasın

    return () => {
      // Pencere kapanınca: dinleyiciyi kaldır, kaydırmayı aç, odağı geri ver
      document.removeEventListener("keydown", tus);
      document.body.style.overflow = eskiTasma;
      oncekiOdak?.focus?.();
    };
  }, []); // sadece açılışta bir kez

  return (
    // Arka plana tıklayınca kapanır; içeriğe tıklama kapatmasın diye stopPropagation
    <div className="modal-arka" onClick={kapat}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby={baslikId}
           tabIndex={-1} ref={kutu} onClick={(e) => e.stopPropagation()}>
        <div className="modal-baslik">
          <h2 id={baslikId}>{baslik}</h2>
          <button className="btn btn-light" onClick={kapat} aria-label="Pencereyi kapat (Esc)">
            Kapat
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
