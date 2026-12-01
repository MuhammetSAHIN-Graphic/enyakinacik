# Nöbetçi Eczane Rehberi — kurulum ve işleyiş

Bugün açık nöbetçi eczaneleri il / ilçe sayfaları olarak yayımlayan statik site (Astro + Cloudflare). Kesinti Rehberi ile aynı altyapı.

## Komutlar
| Komut | Ne yapar |
|---|---|
| `npm run veri` | 47 eczacı odasından nöbet listelerini çeker, `data/` klasörüne yazar (~1 dk) |
| `npm run veri -- 3 31` | Yalnızca seçilen odaları (TEB oda numarası) çeker |
| `npm test` | Çözücü ve ilçe eşleştirme testleri |
| `npm run build` | Siteyi `dist/` klasörüne üretir (~700 sayfa, ~5 sn) |
| `npm run preview` | http://localhost:4350 |

## Veri kaynakları
- 60 bölge eczacı odasının listesi: Türk Eczacıları Birliği (teb.org.tr/odalar) → `arastirma/odalar.txt`, tarama sonucu `arastirma/tarama.json`.
- 47 oda aynı altyapıyı (Oben Teknoloji) kullanıyor; tek çözücü: `scripts/kaynaklar/oben.mjs`. Okunacak sayfalar: `scripts/kaynaklar/odalar.mjs`.
- Çok illi odalar: il başına sayfa varsa (Erzurum /25, Trabzon /61, Kastamonu /37, Elazığ /bingol ...) ayrı okunur; yoksa ilçe adı resmi listeyle (`src/lib/ilceler.json`) eşleştirilip ile atanır (`scripts/yer.mjs`).
- Semt yazılmış kayıtlar (ör. "Alsancak", "Bodrum (Yalıkavak)"): önce yazımda/adreste resmi ilçe aranır, yoksa en yakın (konum) eczanenin ilçesi kullanılır; semt ayrıca gösterilir.
- **Alınamayanlar:** İstanbul ve Ankara (liste tarayıcıda sonradan yükleniyor), Konya (ayrı site), Gaziantep, Rize, Tokat, Ordu, Şanlıurfa, Giresun, Uşak, Amasya, Karaman. Bu iller için eczacı odası bağlantılı rehber sayfaları var. **Kural:** CAPTCHA / güvenlik duvarı aşılmaz; bot kendini tarayıcı gibi göstermez.

## Yayına alma (bir kez)
1. Alan adı al → `src/config/site.js` (url, ad) ve `public/robots.txt` güncelle; `wrangler.jsonc` → `routes` ile özel alan adı ekle.
2. GitHub'da depo aç (açık depo = sınırsız Actions dakikası), `CLOUDFLARE_API_TOKEN` ve `CLOUDFLARE_ACCOUNT_ID` secret'larını ekle.
3. Actions saatte bir (her saatin 37. dakikası) veriyi çekip yayınlar.
4. Search Console + AdSense'e siteyi ekle.

Canlı adres: https://enyakinacik.com.tr
