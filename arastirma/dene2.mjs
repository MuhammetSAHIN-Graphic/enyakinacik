import { hamGetir } from './ham.mjs';
import { ayristir } from '../scripts/kaynaklar/oben.mjs';
const url = process.argv[2];
const l = ayristir((await hamGetir(url)).metin);
const ilce = [...new Set(l.map((e) => e.ilce))];
console.log(`eczane:${l.length} ilce(${ilce.length}): ${ilce.slice(0, 12).join(', ')} | adressiz:${l.filter((e) => !e.adres).length} telsiz:${l.filter((e) => !e.tel).length} konumsuz:${l.filter((e) => e.enlem == null).length} ilcesiz:${l.filter((e) => !e.ilce).length}`);
if (process.argv[3]) console.log(l.slice(0, +process.argv[3]));
