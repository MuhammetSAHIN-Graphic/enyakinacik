import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { ayristir, adAyir, telDuzelt } from '../scripts/kaynaklar/oben.mjs';
import { yerCoz } from '../scripts/yer.mjs';

const fx = (ad) => readFileSync(new URL(`./fixtures/${ad}`, import.meta.url), 'utf8');

describe('Oben çözücü', () => {
  it('İzmir: "AD - İLÇE" biçimi, telefon ve konum', () => {
    const l = ayristir(fx('izmir.html'));
    expect(l.length).toBeGreaterThan(30);
    const m = l.find((e) => e.ad === 'MARTIM ECZANESİ');
    expect(m).toMatchObject({ ilce: 'ALİAĞA', tel: '02326163977', enlem: 38.802767, boylam: 26.970351 });
    expect(m.adres).toContain('ATATÜRK CAD');
  });
  it('Kırklareli: eski şablon, ISO-8859-9 metin, ilçe satırı', () => {
    const l = ayristir(fx('kirklareli.html'));
    expect(l.length).toBeGreaterThan(5);
    expect(l.every((e) => e.tel && e.ilce)).toBe(true);
  });
  it('Mersin: ilçe </strong> sonrasında, nöbet saati notu', () => {
    const l = ayristir(fx('mersin.html'));
    expect(l.length).toBeGreaterThan(10);
    expect(l.filter((e) => e.ilce).length).toBe(l.length);
    expect(l.some((e) => /nöbetçi/i.test(e.not))).toBe(true);
  });
  it('Samsun: yeni kart şablonu (nobet-card-ilce)', () => {
    const l = ayristir(fx('samsun.html'));
    expect(l.length).toBeGreaterThan(10);
    expect(l.every((e) => e.ilce && e.tel && e.adres)).toBe(true);
  });
  it('yardımcılar', () => {
    expect(adAyir('MARTIM ECZANESİ - ALİAĞA')).toEqual({ ad: 'MARTIM ECZANESİ', ilce: 'ALİAĞA' });
    expect(telDuzelt('0(242) 237-61-82')).toBe('02422376182');
    expect(telDuzelt('3522322090')).toBe('03522322090');
  });
});

describe('İlçe çözümleme', () => {
  it('il - ilçe ve kısaltmalar', () => {
    expect(yerCoz('ZONGULDAK - KOZLU', ['Zonguldak', 'Bartın']).il).toBe('Zonguldak');
    expect(yerCoz('BARTIN - MERKEZ', ['Zonguldak', 'Bartın'])).toMatchObject({ il: 'Bartın', ilce: 'Merkez' });
    expect(yerCoz('MERKEZ/KIRŞEHİR', ['Aksaray', 'Kırşehir'])).toMatchObject({ il: 'Kırşehir', ilce: 'Merkez' });
    expect(yerCoz('MERKEZ-ODUNPAZARI', ['Eskişehir'])).toMatchObject({ il: 'Eskişehir', ilce: 'Odunpazarı' });
    expect(yerCoz('TATVAN', ['Van', 'Bitlis', 'Hakkari'])).toMatchObject({ il: 'Bitlis', ilce: 'Tatvan' });
  });
  it('semt yazımından ilçe', () => {
    expect(yerCoz('BORNOVA 1', ['İzmir'])).toMatchObject({ ilce: 'Bornova', semt: 'Bornova 1' });
    expect(yerCoz('KÖYCEĞİZ (MERKEZ)', ['Muğla']).ilce).toBe('Köyceğiz (Merkez)'); // Muğla listesi yok: ham yazım
    expect(yerCoz('ALSANCAK', ['İzmir'], 'KIBRIS ŞEHİTLERİ CAD. KONAK')).toMatchObject({ ilce: 'Konak', semt: 'Alsancak' });
    expect(yerCoz('TRABZON', ['Trabzon'])).toMatchObject({ il: 'Trabzon', ilce: 'Merkez' });
  });
});
