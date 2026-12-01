// Kaynaktaki ham ilçe yazımını (ör. "ZONGULDAK - KOZLU", "MERKEZ/KIRŞEHİR", "KDZ. EREĞLİ", "MERKEZ-ODUNPAZARI")
// resmi { il, ilce } çiftine çevirir. Odanın kapsadığı iller arasında eşleştirir.
import { readFileSync } from 'node:fs';
import { baslikYap, slugYap } from '../src/lib/metin.js';

const ILCELER = JSON.parse(readFileSync(new URL('../src/lib/ilceler.json', import.meta.url), 'utf8'));

const KISALTMA = [
  [/^KDZ\.?\s*/u, ''], // KDZ. EREĞLİ
  [/\bMRK\.?\b/u, 'MERKEZ'],
];

/** Bir ilin ilçe listesinde slug ile arar; bulursa resmi yazımı döner. */
function ilceBul(il, ad) {
  const s = slugYap(ad);
  if (!s) return null;
  return (ILCELER[il] ?? []).find((x) => slugYap(x) === s) ?? null;
}

/** Adres metninde geçen ilçe adını bulur (en uzun eşleşme). */
function adrestenIlce(il, adres) {
  const a = ` ${slugYap(adres).replace(/-/g, ' ')} `;
  const aday = (ILCELER[il] ?? []).filter((x) => x !== 'Merkez' && a.includes(` ${slugYap(x).replace(/-/g, ' ')} `));
  return aday.sort((x, y) => y.length - x.length)[0] ?? null;
}

/**
 * @param {string} ham Kaynaktaki ilçe yazımı
 * @param {string[]} iller Sayfanın/odanın kapsadığı iller (ilk eleman varsayılan)
 * @param {string} [adres] Yedek: ilçe bulunamazsa adreste aranır
 * @returns {{ il: string, ilce: string }}
 */
export function yerCoz(ham, iller, adres = '') {
  let t = String(ham ?? '').toLocaleUpperCase('tr-TR').replace(/\s+/g, ' ').trim();
  for (const [re, y] of KISALTMA) t = t.replace(re, y);
  const parcalar = t.split(/\s*[/–-]\s*|\s+-\s+/u).map((p) => p.trim()).filter(Boolean);

  // 1) Parçalardan biri il adı mı?
  let il = null;
  const kalan = [];
  for (const p of parcalar) {
    const e = iller.find((x) => slugYap(x) === slugYap(p));
    if (e && !il) il = e;
    else kalan.push(p);
  }

  // 2) Kalan parçalardan bilinen bir ilçe var mı? (önce belirlenen il, sonra odanın diğer illeri)
  const sira = il ? [il] : iller;
  for (const p of kalan) {
    if (/^MERKEZ$/u.test(p)) continue;
    for (const x of sira) {
      const b = ilceBul(x, p);
      if (b) return { il: x, ilce: b };
    }
  }
  il ??= iller[0];

  // 3) "MERKEZ" ya da il adının kendisi
  const ilk = kalan.find((p) => !/^MERKEZ$/u.test(p));
  if (!ilk) {
    return { il, ilce: adrestenIlce(il, adres) ?? 'Merkez' };
  }
  // 4) Yazımın içinde resmi ilçe adı geçiyor mu? ("BODRUM (YALIKAVAK)", "BORNOVA 1", "ARSUZ KARAAĞAÇ")
  const icinde = adrestenIlce(il, ilk);
  if (icinde) return { il, ilce: icinde, semt: baslikYap(ilk) };
  // 5) Listede yok (semt adı vb.): adreste resmi ilçe ara, yoksa semt olarak işaretle (sonra konumdan çözülür)
  const adr = adrestenIlce(il, adres);
  if (adr) return { il, ilce: adr, semt: baslikYap(ilk) };
  return { il, ilce: baslikYap(ilk), bilinmiyor: Boolean(ILCELER[il]) };
}
