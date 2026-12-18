// Hero.jsx - Ana sayfanın üstündeki tanıtım bölümü (başlık + açıklama + akış).

// İşlem adımları: map() ile her biri için bir etiket oluşturulur.
// Hafta 15 (H15-2): son adım "Dışa aktar" yerine gerçekte olan "Onayla" + "Rapor".
// Belge verisini Excel/JSON indirme henüz yok; ana sayfa olmayan bir özelliği vaat etmesin.
const ADIMLAR = ["Yükle", "OCR", "Alan eşleme", "Doğrula", "Düzelt", "Onayla", "Rapor"];

export default function Hero() {
  return (
    <section className="hero">
      <h1>Fişin fotoğrafını çek, verisi tabloya gelsin.</h1>
      <p className="lead">
        Belgematik; fiş, fatura ve kartvizit fotoğraflarından firma adı, vergi no,
        tarih, KDV ve toplam gibi alanları otomatik çıkarır ve doğrular; siz kontrol edip
        onaylarsınız, kalite raporu Excel'e (CSV) aktarılır. KOBİ'ler ve muhasebeciler için.
      </p>
      <div className="flow">
        {ADIMLAR.map((adim, i) => (
          // key -> React'in listedeki her elemanı ayırt etmesi için benzersiz değer
          <span key={adim} className="flow-item">
            {i > 0 && <i>→</i>}
            <span className="pill">{adim}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
