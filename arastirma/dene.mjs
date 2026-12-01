import { readFileSync } from 'node:fs';
import { hamGetir } from './ham.mjs';
import { ayristir } from '../scripts/kaynaklar/oben.mjs';
const tarama = JSON.parse(readFileSync('tarama.json', 'utf8'));
const hedefler = tarama.filter((t) => /oben|epano/.test(t.imza)).map((t) => ({ ...t, url: /nobetci-eczaneler/.test(t.nobetUrl) ? t.nobetUrl : new URL('nobetci-eczaneler', t.site).href }));
for (const t of hedefler) {
  try {
    const s = await hamGetir(t.url);
    const l = ayristir(s.metin);
    const ilce = new Set(l.map((e) => e.ilce));
    const eksik = l.filter((e) => !e.ilce || !e.tel || e.enlem == null).length;
    console.log(`${t.no}\t${t.ad.replace(' Eczacı Odası','')}\t${s.durum}\teczane:${l.length}\tilce:${ilce.size}\teksik:${eksik}\t${l[0] ? JSON.stringify(l[0]).slice(0, 170) : ''}`);
  } catch (e) { console.log(`${t.no}\t${t.ad}\tHATA ${e.message}`); }
  await new Promise((r) => setTimeout(r, 300));
}
