import { tumNobetciler, GUNCELLEME } from '../lib/veri.js';

// "En yakın nöbetçi eczane" için bugünkü liste: [ad, il, ilçe, enlem, boylam, tel, adres, sayfa]
export function GET() {
  const d = tumNobetciler
    .filter((k) => k.enlem != null)
    .map((k) => [k.ad, k.il, k.ilce, k.enlem, k.boylam, k.tel, k.adres, `/${k.ilSlug}/${k.ilceSlug}/`]);
  return new Response(JSON.stringify({ g: GUNCELLEME, d }), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
