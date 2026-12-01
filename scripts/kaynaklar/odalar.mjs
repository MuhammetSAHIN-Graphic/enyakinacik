// Nöbet listesini açık (CAPTCHA'sız) yayımlayan eczacı odaları ve okunacak sayfalar.
// Kaynak listesi: Türk Eczacıları Birliği "Bölge Eczacı Odaları" sayfası (60 oda).
// Her sayfa için "iller": sayfadaki eczanelerin ait olabileceği iller (ilki varsayılan).
// Alınamayanlar (arastirma/tarama.json): İstanbul ve Ankara (liste tarayıcıda sonradan yükleniyor),
// Konya (ayrı site), Gaziantep, Rize (form/doğrulama), Antalya (ilçe bilgisi ayrı yapıda — çözücü desteği eklendi),
// Tokat, Ordu, Şanlıurfa, Giresun, Uşak, Amasya (403), Karaman (liste yok) — sonraki sürümlerde incelenecek.

const s = (url, ...iller) => ({ url, iller });

export const ODALAR = [
  { no: 3, ad: 'İzmir Eczacı Odası', sayfalar: [s('https://www.izmireczaciodasi.org.tr/nobetci-eczaneler', 'İzmir')] },
  { no: 4, ad: 'Adana Eczacı Odası', sayfalar: [s('https://www.adanaeo.org.tr/nobetci-eczaneler', 'Adana')] },
  { no: 6, ad: 'Samsun Eczacı Odası', sayfalar: [s('https://www.samsuneczaciodasi.org.tr/nobetci-eczaneler', 'Samsun', 'Sinop')] },
  { no: 7, ad: 'Bursa Eczacı Odası', sayfalar: [s('https://www.beo.org.tr/nobetci-eczaneler', 'Bursa')] },
  {
    no: 9, ad: 'Eskişehir Eczacı Odası',
    sayfalar: [s('https://eskisehireo.org.tr/eskisehir-nobetci-eczaneler', 'Eskişehir'), s('https://eskisehireo.org.tr/bilecik-nobetci-eczaneler', 'Bilecik')],
  },
  { no: 10, ad: 'Antalya Eczacı Odası', sayfalar: [s('https://www.antalyaeo.org.tr/tr/nobetci-eczaneler', 'Antalya')] },
  { no: 11, ad: 'Diyarbakır Eczacı Odası', sayfalar: [s('https://diyarbakireo.org.tr/nobetci-eczaneler', 'Diyarbakır')] },
  { no: 12, ad: 'Kayseri Eczacı Odası', sayfalar: [s('https://www.kayserieo.org.tr/nobetci-eczaneler', 'Kayseri')] },
  {
    no: 13, ad: 'Erzurum Eczacı Odası',
    sayfalar: [
      s('https://www.erzurumeo.org.tr/nobetci-eczaneler/25', 'Erzurum'),
      s('https://www.erzurumeo.org.tr/nobetci-eczaneler/75', 'Ardahan'),
      s('https://www.erzurumeo.org.tr/nobetci-eczaneler/69', 'Bayburt'),
      s('https://www.erzurumeo.org.tr/nobetci-eczaneler/76', 'Iğdır'),
      s('https://www.erzurumeo.org.tr/nobetci-eczaneler/36', 'Kars'),
    ],
  },
  { no: 14, ad: 'Kahramanmaraş Eczacı Odası', sayfalar: [s('https://www.kahramanmaraseo.org.tr/nobetci-eczaneler', 'Kahramanmaraş')] },
  { no: 15, ad: 'Isparta Eczacı Odası', sayfalar: [s('https://www.ispartaeo.org.tr/nobetci-eczaneler', 'Isparta')] },
  { no: 16, ad: 'Denizli Eczacı Odası', sayfalar: [s('https://denizlieczaciodasi.org.tr/nobetci-eczaneler', 'Denizli')] },
  { no: 17, ad: 'Zonguldak Eczacı Odası', sayfalar: [s('https://www.zeo.org.tr/nobetci-eczaneler', 'Zonguldak', 'Bartın')] },
  {
    no: 18, ad: 'Trabzon Eczacı Odası',
    sayfalar: [
      s('https://www.trabzoneczaciodasi.org.tr/nobetci-eczaneler/61', 'Trabzon'),
      s('https://www.trabzoneczaciodasi.org.tr/nobetci-eczaneler/8', 'Artvin'),
      s('https://www.trabzoneczaciodasi.org.tr/nobetci-eczaneler/29', 'Gümüşhane'),
    ],
  },
  { no: 19, ad: 'Tekirdağ Eczacı Odası', sayfalar: [s('https://www.teo.org.tr/nobetci-eczaneler', 'Tekirdağ')] },
  {
    no: 20, ad: 'Sakarya Eczacı Odası',
    sayfalar: [s('https://www.seo.org.tr/nobetci-eczaneler/54', 'Sakarya'), s('https://www.seo.org.tr/nobetci-eczaneler/14', 'Bolu')],
  },
  { no: 21, ad: 'Aydın Eczacı Odası', sayfalar: [s('https://www.aydineczaciodasi.org.tr/nobetci-eczaneler', 'Aydın')] },
  { no: 22, ad: 'Malatya Eczacı Odası', sayfalar: [s('https://www.malatyaeczaciodasi.org.tr/nobetci-eczaneler', 'Malatya')] },
  {
    no: 23, ad: 'Elazığ Eczacı Odası',
    sayfalar: [
      s('https://www.elazigeczaciodasi.org.tr/nobetci-eczaneler/elazig', 'Elazığ'),
      s('https://www.elazigeczaciodasi.org.tr/nobetci-eczaneler/bingol', 'Bingöl'),
      s('https://www.elazigeczaciodasi.org.tr/nobetci-eczaneler/tunceli', 'Tunceli'),
    ],
  },
  { no: 25, ad: 'Mersin Eczacı Odası', sayfalar: [s('https://www.mersineczaciodasi.org.tr/nobetci-eczaneler', 'Mersin')] },
  {
    no: 26, ad: 'Kastamonu Eczacı Odası',
    sayfalar: [
      s('https://kastamonueo.org.tr/nobetci-eczaneler/37', 'Kastamonu'),
      s('https://kastamonueo.org.tr/nobetci-eczaneler/18', 'Çankırı'),
      s('https://kastamonueo.org.tr/nobetci-eczaneler/78', 'Karabük'),
    ],
  },
  { no: 28, ad: 'Hatay Eczacı Odası', sayfalar: [s('https://www.hatayeo.org.tr/nobetci-eczaneler', 'Hatay')] },
  { no: 29, ad: 'Manisa Eczacı Odası', sayfalar: [s('https://www.manisaeczaciodasi.org.tr/nobetci-eczaneler', 'Manisa')] },
  { no: 30, ad: 'Balıkesir Eczacı Odası', sayfalar: [s('https://www.balikesireczaciodasi.org.tr/nobetci-eczaneler', 'Balıkesir')] },
  { no: 31, ad: 'Kocaeli Eczacı Odası', sayfalar: [s('https://www.kocaelieo.org.tr/nobetci-eczaneler', 'Kocaeli')] },
  { no: 32, ad: 'Muğla Eczacı Odası', sayfalar: [s('https://www.muglaeczaciodasi.org.tr/nobetci-eczaneler', 'Muğla')] },
  { no: 33, ad: 'Afyonkarahisar Eczacı Odası', sayfalar: [s('https://www.afyoneczaciodasi.org.tr/nobetci-eczaneler', 'Afyonkarahisar')] },
  { no: 34, ad: 'Aksaray Eczacı Odası', sayfalar: [s('https://www.aksarayeo.org.tr/nobetci-eczaneler', 'Aksaray', 'Kırşehir')] },
  { no: 35, ad: 'Kütahya Eczacı Odası', sayfalar: [s('https://www.kutahyaeo.org.tr/nobetci-eczaneler', 'Kütahya')] },
  { no: 36, ad: 'Çanakkale Eczacı Odası', sayfalar: [s('https://www.canakkaleeo.org.tr/nobetci-eczaneler', 'Çanakkale')] },
  { no: 37, ad: 'Sivas Eczacı Odası', sayfalar: [s('https://sivaseo.org.tr/nobetci-eczaneler', 'Sivas')] },
  { no: 38, ad: 'Van Eczacı Odası', sayfalar: [s('https://www.vaneczaciodasi.org.tr/nobetci-eczaneler', 'Van', 'Bitlis', 'Hakkari')] },
  { no: 39, ad: 'Edirne Eczacı Odası', sayfalar: [s('https://www.edirneeo.org.tr/nobetci-eczaneler', 'Edirne')] },
  { no: 40, ad: 'Kırklareli Eczacı Odası', sayfalar: [s('https://kirklarelieo.org.tr/nobetci-eczaneler', 'Kırklareli')] },
  { no: 43, ad: 'Mardin Eczacı Odası', sayfalar: [s('https://www.mardineczaciodasi.org.tr/nobetci-eczaneler', 'Mardin')] },
  {
    no: 44, ad: 'Batman Eczacı Odası',
    sayfalar: [s('https://batmaneczaciodasi.org.tr/nobetci-eczaneler/72', 'Batman'), s('https://batmaneczaciodasi.org.tr/nobetci-eczaneler/49', 'Muş')],
  },
  { no: 45, ad: 'Çorum Eczacı Odası', sayfalar: [s('https://www.corumeo.org.tr/nobetci-eczaneler', 'Çorum')] },
  { no: 48, ad: 'Osmaniye Eczacı Odası', sayfalar: [s('https://www.osmaniyeeczaciodasi.org.tr/nobetci-eczaneler', 'Osmaniye')] },
  { no: 49, ad: 'Yozgat Eczacı Odası', sayfalar: [s('https://www.yozgateo.org.tr/nobetci-eczaneler', 'Yozgat')] },
  { no: 51, ad: 'Adıyaman Eczacı Odası', sayfalar: [s('https://www.adiyamaneo.org.tr/nobetci-eczaneler', 'Adıyaman')] },
  { no: 52, ad: 'Nevşehir Eczacı Odası', sayfalar: [s('https://www.nevsehireo.org.tr/nobetci-eczaneler', 'Nevşehir')] },
  { no: 53, ad: 'Niğde Eczacı Odası', sayfalar: [s('https://neo.org.tr/nobetci-eczaneler', 'Niğde')] },
  { no: 54, ad: 'Burdur Eczacı Odası', sayfalar: [s('https://www.burdureo.org.tr/nobetci-eczaneler', 'Burdur')] },
  { no: 55, ad: 'Ağrı Eczacı Odası', sayfalar: [s('https://agrieo.org.tr/nobetci-eczaneler', 'Ağrı')] },
  { no: 56, ad: 'Erzincan Eczacı Odası', sayfalar: [s('https://erzincaneo.org.tr/nobetci-eczaneler', 'Erzincan')] },
  { no: 57, ad: 'Düzce Eczacı Odası', sayfalar: [s('https://duzceeo.org/nobetci-eczaneler', 'Düzce')] },
  { no: 58, ad: 'Şırnak Eczacı Odası', sayfalar: [s('https://sirnakeo.org.tr/nobetci-eczaneler', 'Şırnak')] },
  { no: 59, ad: 'Siirt Eczacı Odası', sayfalar: [s('https://siirteo.org.tr/nobetci-eczaneler', 'Siirt')] },
];
