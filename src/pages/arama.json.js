import { iller, TUM_ILLER, ilceGorunen } from '../lib/veri.js';
import { slugYap } from '../lib/metin.js';

// [ad, alt yazı, url] — küçük tutmak için dizi biçiminde
export function GET() {
  const d = [];
  const kapsanan = new Set(iller.map((i) => i.ad));
  for (const il of iller) {
    d.push([il.ad, 'il · nöbetçi eczaneler', `/${il.slug}/`]);
    for (const ilce of il.ilceler) d.push([ilceGorunen(il.ad, ilce.ad), `ilçe · ${il.ad}`, `/${il.slug}/${ilce.slug}/`]);
  }
  for (const ad of TUM_ILLER) if (!kapsanan.has(ad)) d.push([ad, 'il · eczacı odası bağlantısı', `/${slugYap(ad)}/`]);
  return new Response(JSON.stringify(d), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
