# EditableTable ve Quote Flow uyumluluğu

**Sonuç** — ISU ile teklif kalemlerinin test edilen işlevlerini korumak mümkün.
Gerçek uygulamada bağımlılığı kaldırmadan önce iki sayfayı React sarmalayıcısına
geçirip uygulama içinde doğrulamak gerekiyor. Bu incelemede referans projeler
değiştirilmedi. QuoteDetailPage kayıt sırasında yerel React durumunu güncelliyor.
Bir sunucuya kalıcı kayıt bu doğrulamanın kapsamında değildi.

## Karşılaştırma

| Özellik | Önceki EditableTable | Yeni durum | Kanıt ve sınır |
| --- | --- | --- | --- |
| Sürekli açık metin, sayı, tarih, seçim ve hesaplanmış hücre | Var | Tam destekleniyor | Mevcut EditableTable ve IntegrationApis testleri |
| Tıklama, biçimlendirme ve dokuz düzenlenebilir alan | Sürekli açık | Yapılandırmayla destekleniyor | cell modu, render, parse ve teklif örneği. Dokuz alanın her kombinasyonu ayrı ayrı sınanmadı |
| Para birimi | Gösterim sütunu | Yapılandırmayla destekleniyor | Örnekte salt okunur onuncu sütun |
| Türkçe sıralama, sayısal fiyat, tarih, üç durumlu başlık | Yok | Tam destekleniyor | Yardımcı testleri, bileşen testi ve özgün fiyat testi |
| Boş değerler, özel karşılaştırma | Yok | Yapılandırmayla destekleniyor | nulls low ile artanda boşlar ilk sırada. KDV için sortFn |
| Sayfalama, Tümü, toplam, ilk ve son | Yok | Yapılandırmayla destekleniyor | ISU Pagination, 5/10/15/20/50/0. Tarayıcıda 60 satır ve uç sayfalar |
| Sıralandıktan sonra doğru satır, ikinci sayfada düzenleme | Yok | Tam destekleniyor | Anahtar ve görünüm sırası testleri, React ve tarayıcı |
| Kaynak metni, salt okunur posta | Ayrı mod yok | Yapılandırmayla destekleniyor | MailItems, kaynak açma, sayfa dönüşü ve React posta testi |
| KDV dahil, hariç, belirtilmemiş ve genel oran | Uygulama kodu | Yapılandırmayla destekleniyor | Üç değerli select ve genel oran testi |
| Türkçe ondalık, metin hassasiyeti, eşitlik | Native number | Tam destekleniyor | 9007199254740993.02 sınırı, virgül, eşitlik ve Escape testleri |
| Zorunlu alanlar, sınırlar, özel hata ve sayfalar arası odak | Görünen alanlar | Tam destekleniyor | Geçersiz kayıt ve odak testleri |
| Değişiklik sayısı, orijinal değer ve geri alma | Yalnız toplu iptal | Tam destekleniyor | getChanges, resetCell, cancel ve React testi |
| Promise, yükleme, çift gönderim, hata ve tekrar | Senkron | Tam destekleniyor | false, throw, resolve(false), reject, başarı ve tarayıcıda tekrar |
| Harici veri değişimi | API yok | Yapılandırmayla destekleniyor | setRows çakışma bildirir. Uygulama taslağı koruma veya yenileme kararını verir |
| Satır ekleme, silme ve bağımsız kontroller | Her zaman görünür | Yapılandırmayla destekleniyor | Yapısal değişiklik ve kontrol görünürlüğü testleri |
| Klavye ve odak | Enter, Escape ve doğal Tab | Tam destekleniyor | Oklar, Home/End, F2, Escape, Tab, select ve düzenleme sonrası odak testleri |
| Ekran okuyucu deneyimi | Native tablo | Kısmen destekleniyor | Grid, aria-invalid ve açıklama ilişkileri DOM üzerinden doğrulandı. Gerçek ekran okuyucuyla test edilmedi |
| Sabit başlık, yatay ve dikey kaydırma, zebra, temalar | Basit tablo | Yapılandırmayla destekleniyor | Beş genişlik, iki tema ve 60 satırla kaydırma |
| Satır animasyonu, yoğunluk ve görsel eşleşme | Kompakt | Kısmen destekleniyor | ISU fadeIn tarayıcıda görüldü. Kaynak uygulamadaki kademeli zamanlama ve görsel birebirlik doğrulanmadı. Tüm yoğunluklar ayrı ayrı görsel kontrolden geçmedi |
| React yaşam döngüsü ve paket değişimi | Uygulama kodu | Kısmen destekleniyor | Test sarmalayıcısı ve destroy testleri geçti. Gerçek sayfalar, tema/yoğunluk bağlamı ve bağımlılığın kaldırıldığı üretim derlemesi sınanmadı |

## Doğrulama

- Paket içinde 37 dosya ve 300 test geçti. [Bileşen](../src/components/EditableTable.test.js),
  [karşılaştırma](../src/js/behaviors/editable.test.js) ve [teklif örneği](../src/examples/quote-items.test.js)
  testleri doğrudan çalıştırılabilir.
- Quote Flow e57f03e çalışma ağacındaki QuoteItemsTable.test.tsx ve setup.ts geçici
  bir Vitest/jsdom projesine kopyalandı. React sarmalayıcısı useEffect içinde
  [örnek factory](../src/examples/quote-items.js) ile tablo oluşturdu. items
  değişiminde setRows çağırdı. onSave çağrısını güncel prop'a iletti ve
  kaldırılırken destroy ve remove çağırdı. Dil tr olarak ayarlandı. Özgün test
  dosyasının dokuz testi geçti. Kaynak ve test kopyasının SHA-256 değeri
  `1b1b85cfa1ce1ff51a735e66fe0ffd975a442159209562625ade737847851f12`.
- npm run build, build:types, lint:pkg, test:pack, build-storybook ve test:sizes
  geçti. Boyut kontrolleri iki temada 214 kontrol ve 20 entegrasyon senaryosu
  içeriyor. Rehberdeki TSX örneği strict NodeNext ile derlendi.
- Storybook Quote Items tarayıcı kontrolünde açık ve koyu tema için aynı boyutlar
  ölçüldü. Başlık sticky kaldı. Kaynak açma, ikinci sayfada fiyat ve KDV,
  bekleyen kayıt, ret, tekrar, ilk/son sayfa ve Tümü işlemleri çalıştı.

| Görünüm (px) | Belge genişliği | Kaydırma alanı | Tablo |
| --- | --- | --- | --- |
| 320 | 320 | 288 | 1310 |
| 375 | 375 | 343 | 1310 |
| 768 | 768 | 736 | 1310 |
| 1024 | 1024 | 992 | 1312 |
| 1440 | 1440 | 1408 | 1408 |

## Geçişte uygulamanın sorumluluğu

[React rehberindeki](EditableTable.md) yaşam döngüsünü kullanın. QuoteItem bir
kimlik taşımadığından üretilen anahtarlar veri kümesi yenilenene kadar geçerlidir.
Kayıt cevabıyla aynı taslak geri geldiğinde gereksiz yenilemeyi atlayın. Yeni
çıkarım geldiğinde setRows sonucunu kontrol edin. Veri yenileme sırasında
çakışmayı kullanıcıya bildirin. Uygulamadaki kompakt görünüm tercihini density
seçeneğine, posta görünümünü readOnly seçeneğine bağlayın. React testlerini ve
iki sayfanın uygulama içindeki kontrollerini bağımlılık kaldırılmış halde yineleyin.
