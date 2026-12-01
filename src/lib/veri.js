// Derleme sırasında data/*.json dosyalarını okuyup sayfalar için dizinler kurar.
import nobetHam from '../../data/nobetciler.json';
import rehberHam from '../../data/rehber.json';
import yerlerHam from '../../data/yerler.json';
import durumHam from '../../data/durum.json';
import { slugYap } from './metin.js';

export const durum = durumHam;
export const GUNCELLEME = nobetHam.guncelleme; // "YYYY-MM-DDTHH:mm" Türkiye saati
export const BUGUN = GUNCELLEME.slice(0, 10);

const nobetciler = nobetHam.kayitlar.map((k) => ({ ...k, ilSlug: slugYap(k.il), ilceSlug: slugYap(k.ilce) }));
export const tumNobetciler = nobetciler;

// İl -> ilçe ağacı (yerler.json kalıcıdır; bugün nöbetçisi olmayan ilçenin sayfası da kalır)
export const iller = Object.entries(yerlerHam)
  .map(([slug, il]) => ({
    slug,
    ad: il.ad,
    ilceler: Object.entries(il.ilceler)
      .map(([s, ad]) => ({ slug: s, ad }))
      .sort((a, b) => (a.ad === 'Merkez' ? -1 : b.ad === 'Merkez' ? 1 : a.ad.localeCompare(b.ad, 'tr'))),
  }))
  .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));

export const ilNobetcileri = (il) => nobetciler.filter((k) => k.ilSlug === il);
export const ilceNobetcileri = (il, ilce) => nobetciler.filter((k) => k.ilSlug === il && k.ilceSlug === ilce);

/** İlçede bugüne kadar görülen tüm eczaneler (rehber), son nöbet tarihine göre */
export function ilceRehberi(il, ilce) {
  return Object.entries(rehberHam)
    .filter(([, r]) => slugYap(r.il) === il && slugYap(r.ilce) === ilce)
    .map(([id, r]) => ({ id, ...r, son: r.gunler[r.gunler.length - 1] }))
    .sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
}

/** İlin eczacı odası (durum.json'dan) */
export function ilOdasi(ilAd) {
  return Object.values(durum.odalar).find((o) => (o.iller ?? []).includes(ilAd));
}

/** Ekranda gösterilecek ilçe adı: "Merkez" -> "Kastamonu Merkez" */
export const ilceGorunen = (il, ilce) => (ilce === 'Merkez' ? `${il} Merkez` : ilce);

// Türkiye'nin 81 ili
export const TUM_ILLER = ['Adana','Adıyaman','Afyonkarahisar','Ağrı','Aksaray','Amasya','Ankara','Antalya','Ardahan','Artvin','Aydın','Balıkesir','Bartın','Batman','Bayburt','Bilecik','Bingöl','Bitlis','Bolu','Burdur','Bursa','Çanakkale','Çankırı','Çorum','Denizli','Diyarbakır','Düzce','Edirne','Elazığ','Erzincan','Erzurum','Eskişehir','Gaziantep','Giresun','Gümüşhane','Hakkari','Hatay','Iğdır','Isparta','İstanbul','İzmir','Kahramanmaraş','Karabük','Karaman','Kars','Kastamonu','Kayseri','Kilis','Kırıkkale','Kırklareli','Kırşehir','Kocaeli','Konya','Kütahya','Malatya','Manisa','Mardin','Mersin','Muğla','Muş','Nevşehir','Niğde','Ordu','Osmaniye','Rize','Sakarya','Samsun','Şanlıurfa','Siirt','Sinop','Sivas','Şırnak','Tekirdağ','Tokat','Trabzon','Tunceli','Uşak','Van','Yalova','Yozgat','Zonguldak'];

// Listesi otomatik alınamayan illerin eczacı odaları (rehber sayfaları için; TEB oda listesinden)
export const DIS_ODALAR = {
  İstanbul: ['İstanbul Eczacı Odası', 'https://www.istanbuleczaciodasi.org.tr/nobetci-eczane/'],
  Yalova: ['İstanbul Eczacı Odası', 'https://www.istanbuleczaciodasi.org.tr/nobetci-eczane/'],
  Ankara: ['Ankara Eczacı Odası', 'https://www.aeo.org.tr/nobetci-eczaneler'],
  Kırıkkale: ['Ankara Eczacı Odası', 'https://www.aeo.org.tr/nobetci-eczaneler'],
  Konya: ['Konya Eczacı Odası', 'https://www.konyanobetcieczaneleri.com/'],
  Gaziantep: ['Gaziantep Eczacı Odası', 'https://www.gaziantepeczaciodasi.com/nobetci-eczaneler'],
  Kilis: ['Gaziantep Eczacı Odası', 'https://www.gaziantepeczaciodasi.com/nobetci-eczaneler'],
  Ordu: ['Ordu Eczacı Odası', 'https://ordueczaciodasi.org.tr/'],
  Şanlıurfa: ['Şanlıurfa Eczacı Odası', 'https://sanliurfaeo.org.tr/'],
  Tokat: ['Tokat Eczacı Odası', 'https://tokateo.org/NobetciEczane.aspx'],
  Giresun: ['Giresun Eczacı Odası', 'https://giresuneczaciodasi.org.tr/'],
  Uşak: ['Uşak Eczacı Odası', 'https://usakeczaciodasi.org.tr/'],
  Amasya: ['Amasya Eczacı Odası', 'https://amasyaeo.org.tr/'],
  Karaman: ['Karaman Eczacı Odası', 'https://karamaneo.org.tr/nobet-listesi'],
  Rize: ['Rize Eczacı Odası', 'https://rizeeczaciodasi.org.tr/nobetci-eczane'],
};
