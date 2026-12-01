// Ortak HTTP yardımcısı: kibar, yavaş, tek seferlik istekler.
// Kurallar: CAPTCHA / güvenlik duvarı aşılmaz, kendimizi tarayıcı gibi göstermeyiz,
// her kaynağa istekler arasında bekleriz.

export const KULLANICI_AJANI = 'Mozilla/5.0 (compatible; EczaneRehberiBot/0.1; +nobetci eczane derleyici)';

export const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

export async function getir(url, { method = 'GET', body, headers = {}, zamanAsimi = 30000, tur = 'text' } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), zamanAsimi);
  try {
    const res = await fetch(url, {
      method,
      body,
      headers: { 'User-Agent': KULLANICI_AJANI, 'Accept-Language': 'tr-TR,tr;q=0.9', ...headers },
      signal: ctrl.signal,
    });
    if (!res.ok) throw new Error(`${method} ${url} -> HTTP ${res.status}`);
    const metin = await res.text();
    if (/Request Rejected|cf-chl|captcha/i.test(metin.slice(0, 2000)) && !/^[\s[{]/.test(metin)) {
      throw new Error(`${url} isteği güvenlik duvarına takıldı; atlanıyor (aşılmaya çalışılmaz).`);
    }
    return tur === 'json' ? JSON.parse(metin) : metin;
  } finally {
    clearTimeout(t);
  }
}

/** Basit HTML varlık çözücü (&lt; &amp; &#304; vb.) */
export function htmlCoz(s) {
  return String(s ?? '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, '&');
}

/** HTML'deki <tr> satırlarını hücre metinleri dizisine çevirir. */
export function tabloSatirlari(html) {
  const satirlar = [];
  for (const tr of String(html).matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const hucreler = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
      htmlCoz(m[1].replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ''))
        .split('\n')
        .map((x) => x.replace(/\s+/g, ' ').trim())
        .filter(Boolean)
        .join('\n'),
    );
    if (hucreler.length) satirlar.push(hucreler);
  }
  return satirlar;
}

/** Sayfayı ham bayt olarak alıp sayfanın kendi karakter kodlamasına göre çözer (ISO-8859-9 / windows-1254 / UTF-8). */
export async function getirSayfa(url, { zamanAsimi = 30000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), zamanAsimi);
  try {
    const res = await fetch(url, { headers: { 'User-Agent': KULLANICI_AJANI, 'Accept-Language': 'tr-TR,tr;q=0.9' }, signal: ctrl.signal, redirect: 'follow' });
    if (!res.ok) throw new Error(`GET ${url} -> HTTP ${res.status}`);
    const b = Buffer.from(await res.arrayBuffer());
    const bas = b.subarray(0, 4000).toString('latin1');
    const cs = (res.headers.get('content-type')?.match(/charset=([\w-]+)/i)?.[1] ?? bas.match(/charset=["']?([\w-]+)/i)?.[1] ?? 'utf-8').toLowerCase();
    const kod = /8859-9|1254|latin5/.test(cs) ? 'windows-1254' : 'utf-8';
    const metin = new TextDecoder(kod).decode(b);
    if (/cf-chl|g-recaptcha|turnstile/i.test(metin) && !/ECZANES/i.test(metin)) {
      throw new Error(`${url} doğrulama (CAPTCHA) istiyor; atlanıyor (aşılmaya çalışılmaz).`);
    }
    return metin;
  } finally {
    clearTimeout(t);
  }
}
