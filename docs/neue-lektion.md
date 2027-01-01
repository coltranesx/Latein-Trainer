# Yeni içerik ekleme

Her değişiklikten sonra `npm run check`. Testler dosya listesini, kimlikleri, şıkları ve bütün formları denetler.

## Yeni ünite
1. `data/lektionen/lektion-12.js` oluştur; yapı için `lektion-10.js` örnek, alanlar `js/core/types.js` içindeki `Lektion`.
2. `data/lektionen/index.js` listesine ekle.

Yayından sonra hiçbir kimlik değişmez: ünite, bölüm, konu, çekim kalıbı, kelime, cümle ve soru. İlerleme ve "Weiterlernen" bunlara bağlıdır; değişen kimliğin ilerlemesi kaybolur.

Olmayan bölüm (`wortschatz`, `grammatik`, `uebersetzung`) yazılmaz; ekranda da görünmez.

### Kelime
- `id`: `<ünite>-<kelime>`, yalnız a-z, 0-9 ve tire. İlerleme buna bağlıdır, sonradan değiştirme.
- `art`: `n` isim, `v` fiil, `adj` sıfat, `x` küçük kelime, `p` deyim.
- `de`: kendi yazdığımız karşılıklar, liste halinde. İsimlerde artikel zorunlu.
- `nichtMit`: yanlış şık olursa haksız olacak yakın anlamlıların kimlikleri. Ortak karşılığı olanlar kendiliğinden elenir.

### Cümle ve elle yazılan soru
- `data/aufgaben/` içinde durur. Cümleleri kendimiz yazarız.
- `loesungen`: kabul edilen bütün dizilişler, kartlar `|` ile ayrılır ve hepsi aynı kartları kullanır. İlki `deutsch` ile aynıdır.

## Yeni gramer konusu
`data/formen/` içine çekim tablosu, `data/formen/index.js` listesine bir satır. Ünitenin `grammatik` bölümü konuya `thema` ile bağlanır.
- `endungen`: okulda öğretilen biçim; `nebenformen`: doğru sayılan yan biçim; `fallen`: öğretici yanlış.
- Düzensiz biçim `formen`, olmayan biçim `fehlend`.
- Fiillerde `tempus` ve `gegenstueck` (aynı fiillerin diğer zamanı) yazılır; "umwandeln" ve "zurueckwandeln" bunu kullanır.
- Gramer bölümü yalnız o üniteye kadar öğrenilmiş kelimeleri sorar; kelimenin `wort` yazımı kelime listesindeki `la` ile aynı olmalı.
- `uebersicht`: konu sayfasında gösterilen ek tablo. Yeni terim: `data/begriffe.js`.

## Yeni soru türü
- Form alıştırması: `js/modes/` içinde bir üretici, `js/modes/form-session.js` içindeki `EXERCISES` tablosunda bir kayıt (`targets`: sorulabilecek hâller, `create`: soru). Şıklar `buildChoices` ile alınır, yanlış şıkkın nedeni `note` alanına yazılır.
- Yeni etkileşim: `js/core/types.js` içinde `kind`, `js/core/` içinde değerlendirici, `js/ui/interactions/` içinde görünüm, `question-view.js` içinde bağlantı ve `WORD_CLASS`, `js/core/learning.js` içinde `IS_RECALL`, `js/modes/session.js` içinde `askAgain`. Eksik dalı tip denetimi gösterir.

## Yeni arayüz parçası
Önce yerel sunucuda `#/stil` adresine bak: bütün hazır parçalar orada, açık ve koyu temada.
- Düğme, kart, panel, açılır bölüm, tablo, ayar satırı, not: `js/ui/components/`. Bu sınıfları ekranda elle yazmak ESLint hatasıdır; yeni parçanın sınıfı `eslint.config.js` içindeki `OWNED` listesine eklenir.
- Görünüm değişikliği `css/tokens.css` içinde yapılır: renk `--color-*`, yazı rolü `--font-*`, iç boşluk `--padding-*`, aralık `--space-*`.
- Yeni token `js/ui/style-tokens.js` listesine, yeni CSS dosyası `index.html` içine yazılır; eksikse test söyler.
- Duruma bağlı sınıf adı şablonla birleştirilmez (`option--${state}`), tam yazılır: doğrudan `class:` yanında, adı `_CLASS` ile biten bir tabloda veya `classList` çağrısında. Test yalnız buralara bakar.
