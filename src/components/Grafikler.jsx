// Grafikler.jsx - Rapor sayfasının grafikleri (Hafta 12). Hiçbir grafik kütüphanesi
// kullanılmadı: çubuklar HTML, günlük grafik SVG. Böylece ek paket kurulmadı ve her
// çizginin neden orada olduğu kodda görülüyor.
//
// YANILTICI OLMAMASI İÇİN KURALLAR:
//   - Yüzde çubukları HER ZAMAN 0-100 ölçeğindedir (en düşük değerden başlatılmaz;
//     yoksa %88 ile %92 arasındaki fark çok büyük görünür).
//   - Her çubuğun yanında değer ve örnek sayısı (n) yazar; az veride "az veri" etiketi çıkar.
//   - Veri yoksa çubuk çizilmez, "—" yazılır (0 çizmek "hepsi yanlış" demek olurdu).
//   - Renk tek başına anlam taşımaz: uyarı ⚠ işareti + yazıyla da belirtilir.
//   - Her grafiğin altında aynı verinin tablosu vardır (ekran okuyucu / renk körlüğü için).

import { useState } from "react";

export const yuzde = (x) => (x == null ? "—" : `%${(x * 100).toFixed(1).replace(".", ",")}`);

/**
 * Yatay yüzde çubukları.
 * satirlar: [{ ad, metrik: {oran, n, az_veri}, uyari: bool }]
 */
export function YuzdeCubuklari({ satirlar, baslik }) {
  return (
    <div className="cubuklar" role="list" aria-label={baslik}>
      {satirlar.map((s) => {
        const o = s.metrik.oran;
        return (
          <div className="cubuk-satir" role="listitem" key={s.ad}
               title={`${s.ad}: ${yuzde(o)} (n = ${s.metrik.n})`}>
            <span className="cubuk-ad">{s.ad}</span>
            <span className="cubuk-iz">
              {o != null && <span className="cubuk" style={{ width: `${o * 100}%` }} />}
            </span>
            <span className="cubuk-deger">
              <b>{yuzde(o)}</b> <span className="muted">n={s.metrik.n}</span>
              {s.metrik.az_veri && <span className="etiket-az"> az veri</span>}
              {s.uyari && <span className="uyari-yazi"> ⚠ düşük</span>}
            </span>
          </div>
        );
      })}
      <div className="cubuk-eksen" aria-hidden="true">
        <span />
        <span className="eksen-iz"><span>0</span><span>50</span><span>100</span></span>
        <span />
      </div>
    </div>
  );
}

/**
 * Günlük işlenen / onaylanan belge sayısı: gruplanmış sütun grafiği (tek eksen: adet).
 * gunler: [{ gun: "2026-12-01", islenen, onaylanan }]
 */
export function GunlukGrafik({ gunler }) {
  const [secili, setSecili] = useState(null);
  const G = 720, Y = 220, sol = 32, alt = 28, ust = 12;
  const enCok = Math.max(1, ...gunler.map((g) => g.islenen));
  const adim = Math.max(1, Math.ceil(enCok / 4));            // y ekseni: tam sayı adımlar
  const tavan = adim * Math.ceil(enCok / adim);
  const genislik = (G - sol) / gunler.length;
  const sutun = Math.max(2, Math.min(14, genislik / 2 - 2));
  const y = (v) => ust + (Y - ust - alt) * (1 - v / tavan);
  const gunAdi = (g) => new Date(g).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit" });
  const etiketAraligi = Math.ceil(gunler.length / 8);         // en fazla ~8 tarih etiketi

  return (
    <div className="gunluk">
      <div className="lejant small">
        <span><i className="nokta seri-1" /> İşlenen</span>
        <span><i className="nokta seri-2" /> Onaylanan</span>
      </div>
      <div className="gunluk-kap">
        <svg viewBox={`0 0 ${G} ${Y}`} role="img" aria-label="Günlük işlenen ve onaylanan belge sayısı"
             onMouseLeave={() => setSecili(null)}>
          {Array.from({ length: tavan / adim + 1 }, (_, i) => i * adim).map((v) => (
            <g key={v}>
              <line x1={sol} x2={G} y1={y(v)} y2={y(v)} className="izgara" />
              <text x={sol - 6} y={y(v) + 4} textAnchor="end" className="eksen-yazi">{v}</text>
            </g>
          ))}
          {gunler.map((g, i) => {
            const x = sol + i * genislik + genislik / 2;
            return (
              <g key={g.gun} onMouseEnter={() => setSecili(i)}>
                {/* geniş, görünmez dokunma alanı: ince sütunun üstüne gelmek kolay olsun */}
                <rect x={x - genislik / 2} y={ust} width={genislik} height={Y - ust - alt} fill="transparent" />
                {secili === i && <rect x={x - genislik / 2} y={ust} width={genislik} height={Y - ust - alt}
                                       className="secili-gun" />}
                {g.islenen > 0 && <rect x={x - sutun - 1} y={y(g.islenen)} width={sutun}
                                        height={y(0) - y(g.islenen)} rx="2" className="seri-1" />}
                {g.onaylanan > 0 && <rect x={x + 1} y={y(g.onaylanan)} width={sutun}
                                          height={y(0) - y(g.onaylanan)} rx="2" className="seri-2" />}
                {i % etiketAraligi === 0 && (
                  <text x={x} y={Y - 8} textAnchor="middle" className="eksen-yazi">{gunAdi(g.gun)}</text>
                )}
              </g>
            );
          })}
          <line x1={sol} x2={G} y1={y(0)} y2={y(0)} className="taban" />
        </svg>
        {secili != null && (
          <div className="ipucu" role="status">
            <b>{new Date(gunler[secili].gun).toLocaleDateString("tr-TR")}</b>
            <span><i className="nokta seri-1" /> İşlenen: {gunler[secili].islenen}</span>
            <span><i className="nokta seri-2" /> Onaylanan: {gunler[secili].onaylanan}</span>
          </div>
        )}
      </div>
    </div>
  );
}
