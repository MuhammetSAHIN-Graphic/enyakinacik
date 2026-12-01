// Sayfayı ham bayt olarak indirip meta charset'e göre çözer.
import { writeFileSync } from 'node:fs';
const UA = 'Mozilla/5.0 (compatible; EczaneRehberiBot/0.1; +nobetci eczane derleyici)';
export async function hamGetir(url) {
  const r = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow' });
  const b = Buffer.from(await r.arrayBuffer());
  const bas = b.subarray(0, 3000).toString('latin1');
  const cs = (r.headers.get('content-type')?.match(/charset=([\w-]+)/i)?.[1] ?? bas.match(/charset=["']?([\w-]+)/i)?.[1] ?? 'utf-8').toLowerCase();
  const kod = /8859-9|1254|latin5/.test(cs) ? 'windows-1254' : /utf/.test(cs) ? 'utf-8' : cs;
  return { durum: r.status, url: r.url, metin: new TextDecoder(kod).decode(b) };
}
if (process.argv[1]?.endsWith("ham.mjs") && process.argv[3]) {
  const s = await hamGetir(process.argv[2]);
  writeFileSync(process.argv[3], s.metin);
  console.log(s.durum, s.metin.length);
}
