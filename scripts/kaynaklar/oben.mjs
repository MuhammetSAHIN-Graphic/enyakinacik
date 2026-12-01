// Eczacı odası nöbet sayfaları için genel çözücü (Oben Teknoloji altyapısı ve benzerleri).
// Şablonlar çok çeşitli (strong/h3/h4/h5/span), bu yüzden etiketlere değil metin akışına bakılır:
//   1) İçinde "ECZANESİ" geçen metin düğümü = kart başlangıcı
//   2) Hemen ardından gelen kısa, büyük harfli metin = ilçe (yoksa "AD - İLÇE" ya da bölüm başlığı)
//   3) Kartta: tel: bağlantısı / telefon numarası, maps?q=enlem,boylam, adres satırı, "nöbetçidir" notu

const ECZ = /ECZANES[İI](?![A-ZÇĞİÖŞÜa-zçğıöşü])|(?:^|\s)ECZ\.\s|Eczanesi(?![a-zçğıöşü])/u;

export const temiz = (s) =>
  String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&#039;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&(c|C)cedil;/g, (_, h) => (h === 'c' ? 'ç' : 'Ç'))
    .replace(/&(o|O)uml;/g, (_, h) => (h === 'o' ? 'ö' : 'Ö'))
    .replace(/&(u|U)uml;/g, (_, h) => (h === 'u' ? 'ü' : 'Ü'))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/\s+/g, ' ')
    .trim();

const buyuk = (s) => String(s).toLocaleUpperCase('tr-TR');

/** "MARTIM ECZANESİ - ALİAĞA" -> { ad: "MARTIM ECZANESİ", ilce: "ALİAĞA" } */
export function adAyir(ham) {
  const t = temiz(ham).replace(/^[-–\s]+|[-–\s]+$/g, '');
  const m = t.match(/^(.*?ECZANES[İI]|.*?Eczanesi)\s*[-–/]\s*(.+)$/u);
  if (m) return { ad: m[1].trim(), ilce: m[2].trim() };
  return { ad: t, ilce: '' };
}

/** Telefonu 0XXXXXXXXXX biçimine getirir. */
export function telDuzelt(s) {
  const r = String(s ?? '').replace(/\D/g, '');
  if (r.length === 10) return '0' + r;
  if (r.length === 11 && r.startsWith('0')) return r;
  if (r.length === 12 && r.startsWith('90')) return '0' + r.slice(2);
  return r || '';
}

const ADRES_IPUCU = /MAH|CAD|SOK|SK\.|CD\.|BULV|BLV|NO\s*:|NO\s*\d|KARŞ|YANI|ÇAPRAZ|ALTI|SİTESİ|HASTANE|\d+\/[A-Z\d]/iu;
const IL_ICE = /^[A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ .()/-]{1,34}$/u;

/** Metin düğümleri: { i: konum, t: metin } */
function metinDugumleri(s) {
  const l = [];
  for (const m of s.matchAll(/>([^<>]+)</g)) {
    const t = temiz(m[1]);
    if (t && t !== '-' && t !== '–') l.push({ i: m.index, t });
  }
  return l;
}

/**
 * Bir nöbet sayfasındaki eczaneleri çıkarır.
 * @returns {{ad,ilce,adres,tarif,tel,enlem,boylam,not}[]}
 */
export function ayristir(html) {
  const s = String(html).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<!--[\s\S]*?-->|<select[\s\S]*?<\/select>|<option[^>]*>[^<]*/g, ' ');
  const dugum = metinDugumleri(s);
  // Bölüm başlıkları: "SEYHAN BUGÜN NÖBETÇİ ECZANELER", "Merkez Nöbetçi Eczaneler"
  const basliklar = dugum
    .map((d) => ({ i: d.i, m: d.t.match(/^([A-ZÇĞİÖŞÜ][A-Za-zÇĞİÖŞÜçğıöşü .()/-]{1,40}?)\s+(?:BUGÜN\s+|Bugün\s+)?(?:NÖBETÇİ ECZANELER|Nöbetçi Eczaneler)$/u) }))
    .filter((x) => x.m && !/\d|Bugün|BUGÜN|TÜM|Tüm|Günün|GÜNÜN/u.test(x.m[1]))
    .map((x) => ({ i: x.i, ad: x.m[1].trim() }));
  // Antalya tipi: <div class="ilcebas"> ... <span> Muratpaşa</span>
  for (const m of s.matchAll(/class=["']ilcebas["'][\s\S]{0,300}?<span[^>]*>\s*([^<]+?)\s*<\/span>/g)) basliklar.push({ i: m.index, ad: temiz(m[1]) });
  basliklar.sort((a, b) => a.i - b.i);

  // Ad düğümleri (Karaman tipi bölünmüş adlar hariç: düğüm kendi başına ECZANESİ içermeli)
  const adlar = dugum
    .map((d, k) => ({ ...d, k }))
    .filter((d) => ECZ.test(d.t) && d.t.length <= 90 && !/nöbet|haritada|tıklay|NÖBETÇİ|Ara$|Konumu/u.test(d.t));

  const sonuc = [];
  for (let n = 0; n < adlar.length; n++) {
    const bas = adlar[n].i;
    const bit = n + 1 < adlar.length ? adlar[n + 1].i : Math.min(s.length, bas + 4000);
    const kart = s.slice(bas, bit);
    const harita = kart.match(/maps(?:\/maps)?\?q=(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
    const telLink = kart.match(/href=["']tel:([^"']+)/);
    const telMetin = temiz(kart).match(/(?:\+?90\s?)?\(?0?\s?[2-5]\d{2}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/);
    if (!harita && !telLink && !telMetin) continue; // eczane kartı değil

    let { ad, ilce } = adAyir(adlar[n].t);
    // Kartın içindeki sonraki metin düğümleri
    const sonraki = dugum.filter((d) => d.i > bas && d.i < bit).map((d) => d.t.replace(/^[-–]\s*/, ''));
    if (!ilce) ilce = sonraki.slice(0, 3).find((t) => IL_ICE.test(t) && !ADRES_IPUCU.test(t) && !ECZ.test(t) && !/NÖBET|KADAR/u.test(t)) ?? '';
    if (!ilce) {
      const b = basliklar.filter((x) => x.i < bas).pop();
      if (b) ilce = b.ad;
    }
    const adres = sonraki.find((t) => t.length > 8 && ADRES_IPUCU.test(t) && !/haritada|tıklay|nöbetçi|NÖBETÇİ|^\+?\d[\d\s()-]+$/u.test(t) && t !== ilce) ?? '';
    const tarifM = kart.match(/fa-arrows[^>]*><\/i>([\s\S]*?)(?:<br|<\/p>|<\/li>)/);
    const notM = temiz(kart).match(/((?:SAAT\s+)?\d{1,2}[:.]\d{2}['’]?[A-ZÇĞİÖŞÜa-zçğıöşü' ]{0,20}KADAR NÖBETÇİDİR|\d{2}\.\d{2}\.\d{4} \d{2}:\d{2} \/ \d{2}\.\d{2}\.\d{4} \d{2}:\d{2} nöbetçidir)/iu);
    sonuc.push({
      ad: temiz(ad),
      ilce: buyuk(temiz(ilce)),
      adres,
      tarif: tarifM ? temiz(tarifM[1]) : '',
      tel: telDuzelt(telLink?.[1] ?? telMetin?.[0] ?? ''),
      enlem: harita ? +harita[1] : null,
      boylam: harita ? +harita[2] : null,
      not: notM ? temiz(notM[1]).replace(/!+/g, '') : '',
    });
  }
  const gor = new Set();
  return sonuc.filter((e) => {
    const a = buyuk(e.ad) + '|' + e.tel;
    if (gor.has(a)) return false;
    gor.add(a);
    return true;
  });
}
