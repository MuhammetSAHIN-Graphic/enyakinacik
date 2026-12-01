// 60 eczacı odasının ana sayfasını açar, "nöbet" bağlantısını bulur, o sayfayı inceler.
// Dürüst bot kimliği; CAPTCHA/güvenlik duvarı aşılmaz, yalnızca durum raporlanır.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const UA = 'Mozilla/5.0 (compatible; EczaneRehberiBot/0.1; +nobetci eczane derleyici)';
const KLASOR = new URL('./sayfalar/', import.meta.url);
mkdirSync(KLASOR, { recursive: true });

const odalar = readFileSync(new URL('./odalar.txt', import.meta.url), 'utf8')
  .trim().split('\n').map((s) => { const [no, ad, site, iller] = s.split('|'); return { no: +no, ad, site, iller }; });

async function getir(url) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 20000);
  try {
    const r = await fetch(url, { headers: { 'User-Agent': UA }, signal: c.signal, redirect: 'follow' });
    return { durum: r.status, url: r.url, metin: await r.text() };
  } catch (e) {
    return { durum: 0, url, metin: '', hata: e.cause?.code ?? e.name };
  } finally { clearTimeout(t); }
}

const imza = (s) => {
  const p = [];
  if (/obenteknoloji/i.test(s)) p.push('oben');
  if (/epano\.gif/i.test(s)) p.push('epano');
  if (/eczaneler\.gen\.tr/i.test(s)) p.push('eczaneler.gen.tr');
  if (/__NUXT|_nuxt\//.test(s)) p.push('nuxt');
  if (/wp-content/.test(s)) p.push('wordpress');
  if (/Resim\/Upload/.test(s)) p.push('resim-upload');
  if (/ng-app|angular/i.test(s)) p.push('angular');
  return p.join(',');
};

const sonuc = [];
for (const o of odalar) {
  const ana = await getir(o.site);
  const linkler = [...ana.metin.matchAll(/href=["']([^"'#]*nobet[^"']*)["']/gi)].map((m) => m[1]);
  let hedef = linkler.find((l) => /nobetci|nobet-?ci|nobet_?listesi|nobetler/i.test(l)) ?? linkler[0];
  let sayfa = null;
  if (hedef) {
    const url = new URL(hedef, ana.url || o.site).href;
    sayfa = await getir(url);
  }
  const s = sayfa?.metin ?? '';
  const duz = s.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ');
  const satir = {
    no: o.no, ad: o.ad, iller: o.iller, site: o.site,
    anaDurum: ana.durum, anaHata: ana.hata ?? '',
    nobetUrl: sayfa?.url ?? '', nobetDurum: sayfa?.durum ?? '',
    eczaneAdi: (duz.match(/ECZANES[İI]|Eczanesi|ECZ\.\b/g) ?? []).length,
    tel: (duz.match(/0\s?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/g) ?? []).length,
    captcha: /captcha|turnstile/i.test(s + ana.metin) ? 'VAR' : '',
    pdf: (s.match(/\.pdf/gi) ?? []).length,
    iframe: [...s.matchAll(/<iframe[^>]+src=["']([^"']+)/gi)].map((m) => m[1]).join(' ').slice(0, 120),
    imza: imza(s + ana.metin),
  };
  sonuc.push(satir);
  writeFileSync(new URL(`${o.no}.html`, KLASOR), s);
  console.log(`${o.no}\t${o.ad}\tana:${satir.anaDurum}${satir.anaHata}\tnobet:${satir.nobetDurum}\teczane:${satir.eczaneAdi}\ttel:${satir.tel}\t${satir.captcha}\tpdf:${satir.pdf}\t${satir.imza}\t${satir.nobetUrl}`);
  await new Promise((r) => setTimeout(r, 400));
}
writeFileSync(new URL('./tarama.json', import.meta.url), JSON.stringify(sonuc, null, 2));
