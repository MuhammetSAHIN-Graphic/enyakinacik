// Tüm eczacı odalarından bugünkü nöbetçi eczaneleri çeker, data/ klasörüne yazar.
//   data/nobetciler.json — bugünkü liste (her çalıştırmada yeniden)
//   data/rehber.json     — görülen tüm eczaneler (kalıcı; ilçe sayfalarında "bölgedeki eczaneler")
//   data/yerler.json     — görülen tüm il/ilçe (kalıcı; sayfalar silinmesin diye)
//   data/durum.json      — oda başına son durum
// Kullanım: node scripts/veri-cek.mjs [oda-no ...]
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { getirSayfa, bekle } from './http.mjs';
import { ayristir } from './kaynaklar/oben.mjs';
import { ODALAR } from './kaynaklar/odalar.mjs';
import { yerCoz } from './yer.mjs';
import { baslikYap, slugYap } from '../src/lib/metin.js';

const VERI = new URL('../data/', import.meta.url);
mkdirSync(VERI, { recursive: true });
const oku = (ad, v) => (existsSync(new URL(ad, VERI)) ? JSON.parse(readFileSync(new URL(ad, VERI), 'utf8')) : v);
const yaz = (ad, v) => writeFileSync(new URL(ad, VERI), JSON.stringify(v, null, 1) + '\n');

/** Türkiye saati "YYYY-MM-DDTHH:mm" */
const simdi = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 16);

const secili = process.argv.slice(2).map(Number);
const odalar = secili.length ? ODALAR.filter((o) => secili.includes(o.no)) : ODALAR;

const onceki = oku('nobetciler.json', { kayitlar: [] });
const durum = oku('durum.json', { odalar: {} });
const rehber = oku('rehber.json', {});
const yerler = oku('yerler.json', {});

const yeni = [];
const basarili = new Set();
for (const oda of odalar) {
  const t0 = Date.now();
  const kayitlar = [];
  const hatalar = [];
  for (const sayfa of oda.sayfalar) {
    try {
      const html = await getirSayfa(sayfa.url);
      for (const e of ayristir(html)) {
        const { il, ilce, semt, bilinmiyor } = yerCoz(e.ilce, sayfa.iller, e.adres);
        const ad = baslikYap(e.ad).replace(/\bEcz\.(?=\s|$)/u, 'Eczanesi');
        kayitlar.push({
          il, ilce, semt: semt ?? '', bilinmiyor, ad,
          adres: e.adres ? baslikYap(e.adres) : '',
          tarif: e.tarif ? baslikYap(e.tarif) : '',
          tel: e.tel, enlem: e.enlem, boylam: e.boylam,
          not: e.not, oda: oda.no,
        });
      }
    } catch (err) {
      hatalar.push(err.message);
    }
    await bekle(600);
  }
  // İlçesi resmi listede olmayan (semt yazılmış) kayıtlar: aynı ildeki en yakın, ilçesi bilinen eczanenin ilçesi
  for (const k of kayitlar.filter((x) => x.bilinmiyor)) {
    const komsu = kayitlar
      .filter((x) => !x.bilinmiyor && x.il === k.il && x.enlem != null && k.enlem != null)
      .map((x) => ({ x, d: (x.enlem - k.enlem) ** 2 + ((x.boylam - k.boylam) * Math.cos((k.enlem * Math.PI) / 180)) ** 2 }))
      .sort((a, b) => a.d - b.d)[0];
    k.semt = k.ilce;
    if (komsu && komsu.d < 0.25 ** 2) k.ilce = komsu.x.ilce; // ~25 km içinde
  }
  for (const k of kayitlar) {
    delete k.bilinmiyor;
    k.id = `${slugYap(k.il)}-${slugYap(k.ilce)}-${slugYap(k.ad)}`;
  }
  const ok = kayitlar.length > 0;
  durum.odalar[oda.no] = {
    ad: oda.ad,
    iller: [...new Set(oda.sayfalar.flatMap((p) => p.iller))],
    site: new URL(oda.sayfalar[0].url).origin,
    basarili: ok,
    sayi: kayitlar.length,
    zaman: simdi(),
    hata: hatalar.join(' | ').slice(0, 300),
  };
  if (ok) {
    basarili.add(oda.no);
    yeni.push(...kayitlar);
  }
  console.log(`${ok ? '✓' : '✗'} ${oda.ad}: ${kayitlar.length} eczane (${((Date.now() - t0) / 1000).toFixed(1)} sn)${hatalar.length ? ' — ' + hatalar[0] : ''}`);
}

// Başarısız odaların önceki kaydını en fazla 20 saat tut (nöbet her gün değişir).
const esik = new Date(Date.now() + 3 * 3600e3 - 20 * 3600e3).toISOString().slice(0, 16);
for (const k of onceki.kayitlar ?? []) {
  if (basarili.has(k.oda)) continue;
  if (!odalar.some((o) => o.no === k.oda)) { yeni.push(k); continue; } // bu çalıştırmada seçilmeyen oda
  if ((durum.odalar[k.oda]?.sonBasari ?? onceki.guncelleme ?? '') >= esik) yeni.push(k);
}
for (const no of basarili) durum.odalar[no].sonBasari = simdi();

// Mükerrerleri at (aynı eczane iki sayfada)
const gor = new Set();
const liste = yeni.filter((k) => (gor.has(k.id) ? false : (gor.add(k.id), true)));
liste.sort((a, b) => a.il.localeCompare(b.il, 'tr') || a.ilce.localeCompare(b.ilce, 'tr') || a.ad.localeCompare(b.ad, 'tr'));

// Kalıcı rehber ve yer listesi
const bugun = simdi().slice(0, 10);
for (const k of liste) {
  const r = (rehber[k.id] ??= { ad: k.ad, il: k.il, ilce: k.ilce, ilk: bugun, gunler: [] });
  Object.assign(r, { ad: k.ad, adres: k.adres || r.adres || '', tarif: k.tarif || r.tarif || '', tel: k.tel || r.tel || '', enlem: k.enlem ?? r.enlem ?? null, boylam: k.boylam ?? r.boylam ?? null });
  if (!r.gunler.includes(bugun)) r.gunler = [...r.gunler, bugun].slice(-60);
  const il = (yerler[slugYap(k.il)] ??= { ad: k.il, ilceler: {} });
  il.ilceler[slugYap(k.ilce)] ??= k.ilce;
}

const zaman = simdi();
yaz('nobetciler.json', { guncelleme: zaman, kayitlar: liste });
yaz('rehber.json', rehber);
yaz('yerler.json', yerler);
yaz('durum.json', { ...durum, guncelleme: zaman });
console.log(`Toplam ${liste.length} nöbetçi eczane, ${new Set(liste.map((k) => k.il)).size} il.`);
