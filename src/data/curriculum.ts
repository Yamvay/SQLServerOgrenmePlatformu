import type { Lesson } from '../types/sql';

export const CURRICULUM_LESSONS: Lesson[] = [
  // ==========================================
  // 1. TEMELLER
  // ==========================================
  {
    id: 'select',
    slug: 'select',
    title: 'SELECT ile Veri Sorgulama',
    shortTitle: 'SELECT',
    category: 'Temeller',
    difficulty: 'Başlangıç',
    summary:
      'Veritabanı tablolarından belirli sütunları veya tüm kayıtları çekmek için kullanılan en temel T-SQL komutudur.',
    explanation: [
      'SQL Server (T-SQL) dünyasında bir tablodaki verileri okumanın birincil yolu SELECT deyimidir. İster tüm sütunları (*) ister yalnızca ihtiyacınız olan belirli sütunları seçerek ağ ve bellek kullanımını optimize edebilirsiniz.',
      'AS anahtar kelimesi ile sütunlara geçici takma adlar (Alias) verebilir, DISTINCT ifadesiyle tekrar eden değerleri tekilleştirebilirsiniz.',
    ],
    syntax: `SELECT [DISTINCT] sutun1, sutun2 AS TakmaAd
FROM TabloAdi;`,
    syntaxNotes: [
      { token: '*', description: 'Tablodaki tüm sütunları seçer.' },
      { token: 'DISTINCT', description: 'Aynı satırların tekrar etmesini engeller.' },
      { token: 'AS', description: 'Sonuç kümesindeki sütuna okunaklı takma ad verir.' },
    ],
    tips: [
      'Üretim ortamlarında SELECT * yerine yalnızca gerekli sütunları yazmak performansı artırır.',
      'Takma adlarda boşluk varsa köşeli parantez [Birim Fiyat] veya tırnak kullanın.',
    ],
    examples: [
      {
        id: 'select-1',
        title: 'Ürünlerin Adı ve Fiyatını Listeleme',
        description: 'Urunler tablosundan yalnızca ürün adı, kategori ve fiyat bilgilerini getirir.',
        sql: `SELECT UrunAdi, Kategori, Fiyat
FROM Urunler;`,
      },
      {
        id: 'select-2',
        title: 'DISTINCT ve Takma Ad (Alias) Kullanımı',
        description: 'Müşterilerin bulunduğu benzersiz şehirleri listeler.',
        sql: `SELECT DISTINCT Sehir AS [Müşteri Şehri]
FROM Musteriler;`,
      },
    ],
    exercise: {
      prompt:
        'Urunler tablosundan yalnızca UrunAdi ve Fiyat sütunlarını listeleyen sorguyu yazın.',
      hint: 'SELECT UrunAdi, Fiyat FROM Urunler; şeklinde yazabilirsiniz.',
      starterSql: `SELECT \nFROM Urunler;`,
      solutionSql: `SELECT UrunAdi, Fiyat FROM Urunler;`,
      validationType: 'result_match',
    },
  },
  {
    id: 'where',
    slug: 'where',
    title: 'WHERE ile Koşullu Filtreleme',
    shortTitle: 'WHERE',
    category: 'Temeller',
    difficulty: 'Başlangıç',
    summary:
      'Tablodaki satırları belirli mantıksal veya karşılaştırma koşullarına göre filtrelemek için kullanılır.',
    explanation: [
      'WHERE yan tümcesi, yalnızca belirlediğiniz ölçütlere uyan kayıtların sonuç kümesine dahil edilmesini sağlar. Eşitlik (=), büyüklük (>), küçüklük (<), BETWEEN, IN ve LIKE operatörleriyle birlikte çalışır.',
      'Birden fazla koşulu birleştirmek için AND, OR ve NOT mantıksal operatörlerini kullanabilirsiniz.',
    ],
    syntax: `SELECT sutun1, sutun2
FROM TabloAdi
WHERE kosul1 AND/OR kosul2;`,
    syntaxNotes: [
      { token: 'BETWEEN a AND b', description: 'Belirtilen iki değer aralığındaki kayıtları getirir.' },
      { token: 'IN (...)', description: 'Liste içindeki değerlerden herhangi biriyle eşleşenleri seçer.' },
      { token: "LIKE '%metin%'", description: 'Metinsel desen eşleştirme yapar.' },
    ],
    tips: [
      'Metin değerlerini tek tırnak içinde yazın. T-SQL’de Türkçe karakter desteği için N\'İstanbul\' kullanımı yaygındır.',
      'NULL değerleri kontrol etmek için = NULL değil, IS NULL veya IS NOT NULL kullanın.',
    ],
    examples: [
      {
        id: 'where-1',
        title: 'Fiyat ve Kategori Filtresi',
        description: 'Fiyatı 1.000 TL üzerinde olan Aksesuar kategorisindeki ürünleri getirir.',
        sql: `SELECT UrunAdi, Kategori, Fiyat, StokAdedi
FROM Urunler
WHERE Kategori = 'Aksesuar' AND Fiyat > 1000;`,
      },
      {
        id: 'where-2',
        title: 'IN ve LIKE Kullanımı',
        description: 'İstanbul veya Ankara şehrindeki Kurumsal müşterileri listeler.',
        sql: `SELECT AdSoyad, Sehir, Segment
FROM Musteriler
WHERE Sehir IN ('İstanbul', 'Ankara')
  AND Segment = 'Kurumsal';`,
      },
    ],
    exercise: {
      prompt:
        'Musteriler tablosunda Sehir değeri "İstanbul" olan müşterilerin AdSoyad ve Email bilgilerini getirin.',
      hint: "WHERE Sehir = 'İstanbul' koşulunu kullanın.",
      starterSql: `SELECT AdSoyad, Email
FROM Musteriler
WHERE ;`,
      solutionSql: `SELECT AdSoyad, Email FROM Musteriler WHERE Sehir = 'İstanbul';`,
      validationType: 'result_match',
    },
  },
  {
    id: 'orderby-top',
    slug: 'orderby-top',
    title: 'ORDER BY ve TOP ile Sıralama',
    shortTitle: 'ORDER BY & TOP',
    category: 'Temeller',
    difficulty: 'Başlangıç',
    summary:
      'Sorgu sonuçlarını artan (ASC) veya azalan (DESC) düzende sıralar ve T-SQL TOP anahtar kelimesiyle ilk N kaydı döndürür.',
    explanation: [
      'SQL tabloları varsayılan olarak belirli bir sıra garantisi vermez. Sonuçları fiyata, tarihe veya alfabetik düzene göre sıralamak için ORDER BY kullanmalısınız.',
      'SQL Server’da en üstteki N kaydı almak için SELECT TOP (N) ifadesi kullanılır. Örneğin en pahalı 3 ürünü veya en son verilen 5 siparişi bulmak için idealdir.',
    ],
    syntax: `SELECT TOP (N) sutun1, sutun2
FROM TabloAdi
WHERE kosul
ORDER BY sutun1 DESC, sutun2 ASC;`,
    syntaxNotes: [
      { token: 'ASC', description: 'Küçükten büyüğe / A-Z artan sıralama (varsayılan).' },
      { token: 'DESC', description: 'Büyükten küçüğe / Z-A azalan sıralama.' },
      { token: 'TOP (N)', description: 'Sıralama sonrası yalnızca ilk N satırı döndürür.' },
    ],
    tips: [
      'TOP ifadesini ORDER BY olmadan kullanırsanız rastgele sıradaki ilk N kaydı alırsınız.',
      'Birden fazla sütuna göre sıralama yapabilirsiniz: önce Kategori ASC, sonra Fiyat DESC gibi.',
    ],
    examples: [
      {
        id: 'orderby-1',
        title: 'En Pahalı 3 Ürünü Getirme',
        description: 'Ürünleri fiyata göre azalan sıralayıp ilk 3 kaydı döndürür.',
        sql: `SELECT TOP 3 UrunAdi, Kategori, Fiyat
FROM Urunler
ORDER BY Fiyat DESC;`,
      },
      {
        id: 'orderby-2',
        title: 'Çoklu Sıralama',
        description: 'Personeli departmana göre A-Z, aynı departman içinde maaşa göre yüksekten düşüğe sıralar.',
        sql: `SELECT AdSoyad, Departman, Maas
FROM Personel
ORDER BY Departman ASC, Maas DESC;`,
      },
    ],
    exercise: {
      prompt:
        'Fiyatı 500 TL üzerindeki ürünleri UrunAdi ve Fiyat sütunlarıyla fiyata göre azalan (DESC) sırayla listeleyin.',
      hint: 'WHERE Fiyat > 500 ve ORDER BY Fiyat DESC ifadelerini birleştirin.',
      starterSql: `SELECT UrunAdi, Fiyat
FROM Urunler
WHERE 
ORDER BY ;`,
      solutionSql: `SELECT UrunAdi, Fiyat FROM Urunler WHERE Fiyat > 500 ORDER BY Fiyat DESC;`,
      validationType: 'result_match',
    },
  },
  {
    id: 'dml',
    slug: 'dml',
    title: 'INSERT, UPDATE ve DELETE',
    shortTitle: 'INSERT / UPDATE / DELETE',
    category: 'Temeller',
    difficulty: 'Başlangıç',
    summary:
      'Tablolara yeni kayıt ekleme (INSERT), mevcut kayıtları güncelleme (UPDATE) ve silme (DELETE) işlemlerini kapsar.',
    explanation: [
      'DML (Data Manipulation Language) komutları veritabanındaki verileri değiştirir. Yeni bir müşteri veya ürün eklemek için INSERT INTO kullanılır.',
      'UPDATE ve DELETE komutlarında WHERE koşulu yazmayı unutmak, tablodaki TÜM satırların güncellenmesine veya silinmesine yol açar. Bu nedenle değişiklik öncesi aynı WHERE koşuluyla SELECT çalıştırmak iyi bir alışkanlıktır.',
    ],
    syntax: `INSERT INTO TabloAdi (sutun1, sutun2) VALUES (deger1, deger2);

UPDATE TabloAdi SET sutun1 = yeniDeger WHERE kosul;

DELETE FROM TabloAdi WHERE kosul;`,
    syntaxNotes: [
      { token: 'INSERT INTO ... VALUES', description: 'Tabloya yeni satır(lar) ekler.' },
      { token: 'UPDATE ... SET', description: 'Koşula uyan satırların sütun değerlerini günceller.' },
      { token: 'DELETE FROM', description: 'Koşula uyan satırları kalıcı olarak siler.' },
    ],
    tips: [
      'IDENTITY (otomatik artan) Primary Key sütunlarını INSERT sütun listesine yazmanıza gerek yoktur.',
      'Üretimde kritik UPDATE/DELETE işlemlerini BEGIN TRANSACTION ... ROLLBACK/COMMIT bloğu içinde test edin.',
    ],
    examples: [
      {
        id: 'dml-1',
        title: 'Yeni Ürün Ekleme ve Kontrol Etme',
        description: 'Urunler tablosuna yeni bir ürün ekler ve sonucu listeler.',
        sql: `INSERT INTO Urunler (UrunAdi, Kategori, Fiyat, StokAdedi)
VALUES ('Mekanik Numpad', 'Aksesuar', 650.00, 30);

SELECT TOP 5 UrunID, UrunAdi, Fiyat, StokAdedi
FROM Urunler
ORDER BY UrunID DESC;`,
      },
      {
        id: 'dml-2',
        title: 'Fiyat Güncelleme (UPDATE)',
        description: 'Aksesuar kategorisindeki ürünlere %10 zam uygular.',
        sql: `UPDATE Urunler
SET Fiyat = Fiyat * 1.10
WHERE Kategori = 'Aksesuar';

SELECT UrunAdi, Kategori, Fiyat FROM Urunler WHERE Kategori = 'Aksesuar';`,
      },
    ],
    exercise: {
      prompt:
        "Urunler tablosunda UrunID = 5 olan ürünün StokAdedi değerini 120 olarak güncelleyin (UPDATE).",
      hint: 'UPDATE Urunler SET StokAdedi = 120 WHERE UrunID = 5;',
      starterSql: `UPDATE Urunler
SET 
WHERE ;`,
      solutionSql: `UPDATE Urunler SET StokAdedi = 120 WHERE UrunID = 5;`,
      validationType: 'ddl_or_exec',
      mustContainKeywords: ['UPDATE', 'Urunler', 'SET', 'StokAdedi', 'WHERE'],
    },
  },

  // ==========================================
  // 2. İLİŞKİSEL YAPILAR VE GRUPLAMA
  // ==========================================
  {
    id: 'inner-join',
    slug: 'inner-join',
    title: 'INNER JOIN ile Tablo Birleştirme',
    shortTitle: 'INNER JOIN',
    category: 'İlişkisel Yapılar',
    difficulty: 'Orta',
    summary:
      'İlişkisel veritabanlarında yabancı anahtar (Foreign Key) üzerinden eşleşen kayıtları tek bir sonuç kümesinde birleştirir.',
    explanation: [
      'Normalizasyon gereği müşteri bilgileri Musteriler tablosunda, siparişler Siparisler tablosunda tutulur. Hangi müşterinin hangi ürünü aldığını görmek için bu tabloları ortak ID sütunları üzerinden INNER JOIN ile birleştiririz.',
      'INNER JOIN yalnızca her iki tabloda da eşleşen kayıtları döndürür. Eşleşmeyen satırlar sonuçta yer almaz.',
    ],
    syntax: `SELECT a.sutun1, b.sutun2
FROM TabloA AS a
INNER JOIN TabloB AS b ON a.OrtakID = b.OrtakID;`,
    syntaxNotes: [
      { token: 'AS a / b', description: 'Tablo takma adları sorguyu kısaltır ve okunabilir kılar.' },
      { token: 'ON a.ID = b.ID', description: 'İki tablonun hangi sütunlar üzerinden eşleşeceğini tanımlar.' },
    ],
    tips: [
      'Aynı isimdeki sütunları (ör. MusteriID) seçerken mutlaka tablo takma adı kullanın (s.MusteriID).',
      'İkiden fazla tabloyu art arda INNER JOIN yazarak bağlayabilirsiniz.',
    ],
    examples: [
      {
        id: 'ijoin-1',
        title: 'Sipariş, Müşteri ve Ürün Birleştirme',
        description: 'Her siparişin müşteri adını, ürün adını ve toplam tutarını listeler.',
        sql: `SELECT s.SiparisID, m.AdSoyad AS Musteri, u.UrunAdi, s.Adet, s.ToplamTutar
FROM Siparisler s
INNER JOIN Musteriler m ON s.MusteriID = m.MusteriID
INNER JOIN Urunler u ON s.UrunID = u.UrunID
ORDER BY s.SiparisID;`,
      },
    ],
    exercise: {
      prompt:
        'Siparisler ve Musteriler tablolarını MusteriID üzerinden INNER JOIN ile birleştirip s.SiparisID, m.AdSoyad ve s.ToplamTutar sütunlarını getirin.',
      hint: 'FROM Siparisler s INNER JOIN Musteriler m ON s.MusteriID = m.MusteriID',
      starterSql: `SELECT s.SiparisID, m.AdSoyad, s.ToplamTutar
FROM Siparisler s
INNER JOIN Musteriler m ON ;`,
      solutionSql: `SELECT s.SiparisID, m.AdSoyad, s.ToplamTutar FROM Siparisler s INNER JOIN Musteriler m ON s.MusteriID = m.MusteriID;`,
      validationType: 'result_match',
    },
  },
  {
    id: 'left-right-join',
    slug: 'left-right-join',
    title: 'LEFT JOIN ve RIGHT JOIN',
    shortTitle: 'LEFT / RIGHT JOIN',
    category: 'İlişkisel Yapılar',
    difficulty: 'Orta',
    summary:
      'Bir tablodaki tüm kayıtları korurken diğer tabloda eşleşenleri getirir; eşleşme yoksa NULL döndürür.',
    explanation: [
      'LEFT JOIN (Sol Dış Birleştirme), soldaki tablodaki tüm satırları döndürür. Sağdaki tabloda eşleşen bir kayıt yoksa o sütunlar NULL olarak gelir. Örneğin "Hiç sipariş vermemiş müşterileri bul" sorusu LEFT JOIN ile çözülür.',
      'RIGHT JOIN ise sağdaki tablonun tüm kayıtlarını korur. Pratikte okunabilirlik açısından çoğu geliştirici LEFT JOIN tercih eder.',
    ],
    syntax: `SELECT a.sutun1, b.sutun2
FROM SolTablo a
LEFT JOIN SagTablo b ON a.ID = b.ID
WHERE b.ID IS NULL; -- Eşleşmeyenleri bulmak için`,
    syntaxNotes: [
      { token: 'LEFT JOIN', description: 'Sol tablodaki tüm kayıtları tutar, sağda eşleşmeyenlere NULL verir.' },
      { token: 'IS NULL', description: 'Hiç ilişkili kaydı olmayan satırları yakalar.' },
    ],
    tips: [
      'LEFT JOIN sonrası sağ tablodan bir sütuna WHERE içinde şart koyarsanız (IS NULL hariç), sorgu fiilen INNER JOIN’e dönüşür. Filtreyi ON içine yazın.',
    ],
    examples: [
      {
        id: 'ljoin-1',
        title: 'Hiç Sipariş Vermemiş Müşteriler',
        description: 'Musteriler tablosunda olup Siparisler tablosunda kaydı bulunmayan müşterileri bulur.',
        sql: `SELECT m.MusteriID, m.AdSoyad, m.Sehir
FROM Musteriler m
LEFT JOIN Siparisler s ON m.MusteriID = s.MusteriID
WHERE s.SiparisID IS NULL;`,
      },
      {
        id: 'ljoin-2',
        title: 'Tüm Ürünler ve Sipariş Adetleri',
        description: 'Hiç satılmamış ürünler dahil tüm ürünlerin sipariş tutarlarını gösterir.',
        sql: `SELECT u.UrunAdi, ISNULL(s.ToplamTutar, 0) AS SiparisTutari
FROM Urunler u
LEFT JOIN Siparisler s ON u.UrunID = s.UrunID;`,
      },
    ],
    exercise: {
      prompt:
        'Hiç sipariş almamış (Siparisler tablosunda kaydı olmayan) personelin AdSoyad ve Departman bilgilerini LEFT JOIN ile listeleyin.',
      hint: 'Personel p LEFT JOIN Siparisler s ON p.PersonelID = s.PersonelID WHERE s.SiparisID IS NULL',
      starterSql: `SELECT p.AdSoyad, p.Departman
FROM Personel p
LEFT JOIN Siparisler s ON p.PersonelID = s.PersonelID
WHERE ;`,
      solutionSql: `SELECT p.AdSoyad, p.Departman FROM Personel p LEFT JOIN Siparisler s ON p.PersonelID = s.PersonelID WHERE s.SiparisID IS NULL;`,
      validationType: 'result_match',
    },
  },
  {
    id: 'groupby',
    slug: 'groupby',
    title: 'GROUP BY ve Kümeleme Fonksiyonları',
    shortTitle: 'GROUP BY',
    category: 'İlişkisel Yapılar',
    difficulty: 'Orta',
    summary:
      'Satırları ortak değerlere göre gruplayarak COUNT, SUM, AVG, MIN ve MAX hesaplamaları yapar.',
    explanation: [
      'GROUP BY yan tümcesi, verileri özetlemek ve raporlamak için kullanılır. Örneğin kategori bazında toplam ürün sayısı, şehir bazında müşteri adedi veya personel başına toplam satış tutarı hesaplanabilir.',
      'Altın Kural: SELECT listesinde kümeleme fonksiyonu (SUM, COUNT vb.) dışında yer alan tüm sütunlar GROUP BY içinde de bulunmalıdır.',
    ],
    syntax: `SELECT grupSutunu, COUNT(*) AS Adet, SUM(tutarSutunu) AS Toplam
FROM TabloAdi
GROUP BY grupSutunu;`,
    syntaxNotes: [
      { token: 'COUNT(*)', description: 'Gruptaki toplam satır sayısını verir.' },
      { token: 'SUM(col)', description: 'Sayısal sütunun toplamını hesaplar.' },
      { token: 'AVG(col)', description: 'Ortalama değeri döndürür.' },
    ],
    tips: [
      'COUNT(*) NULL değerleri de sayarken, COUNT(sutun) yalnızca NULL olmayan satırları sayar.',
    ],
    examples: [
      {
        id: 'grp-1',
        title: 'Kategori Bazlı Ürün İstatistikleri',
        description: 'Her kategorideki ürün sayısını, ortalama fiyatını ve toplam stoğunu hesaplar.',
        sql: `SELECT Kategori,
       COUNT(*) AS UrunSayisi,
       ROUND(AVG(Fiyat), 2) AS OrtalamaFiyat,
       SUM(StokAdedi) AS ToplamStok
FROM Urunler
GROUP BY Kategori
ORDER BY UrunSayisi DESC;`,
      },
      {
        id: 'grp-2',
        title: 'Şehirlere Göre Müşteri Dağılımı',
        description: 'Hangi şehirde kaç müşteri olduğunu listeler.',
        sql: `SELECT Sehir, COUNT(*) AS MusteriSayisi
FROM Musteriler
GROUP BY Sehir
ORDER BY MusteriSayisi DESC;`,
      },
    ],
    exercise: {
      prompt:
        'Personel tablosunda her Departman için personel sayısını (PersonelSayisi) ve ortalama maaşı (OrtalamaMaas) hesaplayın.',
      hint: 'SELECT Departman, COUNT(*) AS PersonelSayisi, AVG(Maas) AS OrtalamaMaas FROM Personel GROUP BY Departman;',
      starterSql: `SELECT Departman, COUNT(*) AS PersonelSayisi, AVG(Maas) AS OrtalamaMaas
FROM Personel
;`,
      solutionSql: `SELECT Departman, COUNT(*) AS PersonelSayisi, AVG(Maas) AS OrtalamaMaas FROM Personel GROUP BY Departman;`,
      validationType: 'result_match',
    },
  },
  {
    id: 'having',
    slug: 'having',
    title: 'HAVING ile Grup Filtreleme',
    shortTitle: 'HAVING',
    category: 'İlişkisel Yapılar',
    difficulty: 'Orta',
    summary:
      'GROUP BY ile oluşturulan grupları kümeleme fonksiyonu sonuçlarına göre filtreler.',
    explanation: [
      'WHERE satırları gruplamadan ÖNCE filtreler ve içinde SUM/COUNT gibi fonksiyonlar kullanılamaz. Gruplama yapıldıktan SONRA grup toplamlarına veya adetlerine göre filtreleme yapmak için HAVING kullanılır.',
      'Bir sorgudaki mantıksal çalışma sırası: FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY.',
    ],
    syntax: `SELECT grupSutunu, COUNT(*) AS Adet
FROM TabloAdi
WHERE satirKosulu
GROUP BY grupSutunu
HAVING COUNT(*) > 1;`,
    syntaxNotes: [
      { token: 'WHERE', description: 'Gruplama öncesi tekil satırları eler.' },
      { token: 'HAVING', description: 'Gruplama sonrası özetlenmiş grupları eler.' },
    ],
    tips: [
      'Mümkün olan filtreleri WHERE içinde yapın; HAVING’i yalnızca COUNT/SUM/AVG gibi grup koşulları için kullanın.',
    ],
    examples: [
      {
        id: 'hav-1',
        title: 'Toplam Siparişi 10.000 TL Üzeri Müşteriler',
        description: 'Müşteri bazında siparişleri toplayıp yalnızca 10.000 TL üzerindekileri getirir.',
        sql: `SELECT m.AdSoyad, COUNT(s.SiparisID) AS SiparisAdedi, SUM(s.ToplamTutar) AS ToplamHarcama
FROM Musteriler m
INNER JOIN Siparisler s ON m.MusteriID = s.MusteriID
GROUP BY m.MusteriID, m.AdSoyad
HAVING SUM(s.ToplamTutar) > 10000
ORDER BY ToplamHarcama DESC;`,
      },
    ],
    exercise: {
      prompt:
        'Urunler tablosunda 1’den fazla ürüne sahip olan kategorileri (Kategori ve COUNT(*) AS UrunSayisi) listeleyin.',
      hint: 'GROUP BY Kategori HAVING COUNT(*) > 1',
      starterSql: `SELECT Kategori, COUNT(*) AS UrunSayisi
FROM Urunler
GROUP BY Kategori
;`,
      solutionSql: `SELECT Kategori, COUNT(*) AS UrunSayisi FROM Urunler GROUP BY Kategori HAVING COUNT(*) > 1;`,
      validationType: 'result_match',
    },
  },

  // ==========================================
  // 3. İLERİ T-SQL
  // ==========================================
  {
    id: 'subqueries',
    slug: 'subqueries',
    title: 'Subqueries (Alt Sorgular)',
    shortTitle: 'Subqueries',
    category: 'İleri T-SQL',
    difficulty: 'İleri',
    summary:
      'Bir SQL sorgusunun içine gömülü başka bir SELECT sorgusu yazarak dinamik karşılaştırmalar yapmayı sağlar.',
    explanation: [
      'Alt sorgular (Subqueries), WHERE, SELECT veya FROM (Derived Table) içinde kullanılabilir. Örneğin "Ortalama maaştan yüksek maaş alan personelleri bul" dediğimizde önce ortalamayı hesaplayan bir alt sorgu yazarız.',
      'Tek değer döndüren alt sorgularda =, >, < operatörleri; çoklu değer döndürenlerde IN, EXISTS veya ANY/ALL kullanılır.',
    ],
    syntax: `SELECT sutun1, sutun2
FROM TabloAdi
WHERE sutun1 > (SELECT AVG(sutun1) FROM TabloAdi);`,
    syntaxNotes: [
      { token: 'Skaler Alt Sorgu', description: 'Tek bir satır ve tek bir sütun döndürür.' },
      { token: 'IN (SELECT ...)', description: 'Alt sorgudan dönen listedeki değerlerle eşleştirir.' },
    ],
    tips: [
      'Büyük tablolarda EXISTS genellikle IN ifadesinden daha hızlı çalışır çünkü ilk eşleşmede aramayı durdurur.',
    ],
    examples: [
      {
        id: 'sub-1',
        title: 'Ortalama Fiyatın Üzerindeki Ürünler',
        description: 'Tüm ürünlerin ortalama fiyatını dinamik hesaplayıp üzerindeki ürünleri listeler.',
        sql: `SELECT UrunAdi, Kategori, Fiyat
FROM Urunler
WHERE Fiyat > (SELECT AVG(Fiyat) FROM Urunler)
ORDER BY Fiyat DESC;`,
      },
      {
        id: 'sub-2',
        title: 'IN ile Alt Sorgu',
        description: 'Sipariş vermiş müşterilerin bilgilerini alt sorgu ile getirir.',
        sql: `SELECT AdSoyad, Sehir, Segment
FROM Musteriler
WHERE MusteriID IN (SELECT DISTINCT MusteriID FROM Siparisler);`,
      },
    ],
    exercise: {
      prompt:
        'Personel tablosunda ortalama maaşın (AVG(Maas)) üzerinde maaş alan personelin AdSoyad ve Maas bilgilerini listeleyin.',
      hint: 'WHERE Maas > (SELECT AVG(Maas) FROM Personel)',
      starterSql: `SELECT AdSoyad, Maas
FROM Personel
WHERE Maas > ();`,
      solutionSql: `SELECT AdSoyad, Maas FROM Personel WHERE Maas > (SELECT AVG(Maas) FROM Personel);`,
      validationType: 'result_match',
    },
  },
  {
    id: 'cte',
    slug: 'cte',
    title: 'CTE (Common Table Expressions)',
    shortTitle: 'CTE (WITH)',
    category: 'İleri T-SQL',
    difficulty: 'İleri',
    summary:
      'WITH anahtar kelimesiyle geçici, okunabilir ve modüler sonuç kümeleri tanımlayarak karmaşık sorguları basitleştirir.',
    explanation: [
      'Common Table Expression (CTE), yalnızca takip eden tek bir SELECT, INSERT, UPDATE veya DELETE sorgusu boyunca yaşayan adlandırılmış geçici bir sonuç kümesidir.',
      'İç içe geçmiş karmaşık alt sorgular yerine CTE kullanarak kodu adım adım okunabilir hale getirebilir, ayrıca hiyerarşik verilerde (ör. Yönetici-Personel ağacı) özyinelemeli (Recursive) CTE yazabilirsiniz.',
    ],
    syntax: `WITH CteAdi AS (
  SELECT sutun1, sutun2
  FROM TabloAdi
  WHERE kosul
)
SELECT * FROM CteAdi;`,
    syntaxNotes: [
      { token: 'WITH CteAdi AS (...)', description: 'Geçici sonuç kümesini tanımlar.' },
      { token: 'Recursive CTE', description: 'UNION ALL ile kendi kendini çağırarak ağaç yapıları çözer.' },
    ],
    tips: [
      'T-SQL’de WITH kelimesinden önceki ifade mutlaka noktalı virgül (;) ile bitmelidir.',
    ],
    examples: [
      {
        id: 'cte-1',
        title: 'Müşteri Harcama Özeti CTE',
        description: 'Önce müşteri toplamlarını CTE içinde hesaplar, sonra VIP/Yüksek harcama filtresi uygular.',
        sql: `WITH MusteriOzet AS (
  SELECT m.MusteriID, m.AdSoyad, m.Segment, SUM(s.ToplamTutar) AS ToplamTutar
  FROM Musteriler m
  INNER JOIN Siparisler s ON m.MusteriID = s.MusteriID
  GROUP BY m.MusteriID, m.AdSoyad, m.Segment
)
SELECT AdSoyad, Segment, ToplamTutar
FROM MusteriOzet
WHERE ToplamTutar >= 20000
ORDER BY ToplamTutar DESC;`,
      },
    ],
    exercise: {
      prompt:
        'WITH PahaliUrunler AS (...) CTE yapısını kullanarak fiyatı 5000 TL üzerindeki ürünleri tanımlayın ve bu CTE üzerinden UrunAdi ile Fiyat sütunlarını seçin.',
      hint: 'WITH PahaliUrunler AS (SELECT UrunAdi, Fiyat FROM Urunler WHERE Fiyat > 5000) SELECT UrunAdi, Fiyat FROM PahaliUrunler;',
      starterSql: `WITH PahaliUrunler AS (
  SELECT UrunAdi, Fiyat
  FROM Urunler
  WHERE Fiyat > 5000
)
SELECT ;`,
      solutionSql: `WITH PahaliUrunler AS (SELECT UrunAdi, Fiyat FROM Urunler WHERE Fiyat > 5000) SELECT UrunAdi, Fiyat FROM PahaliUrunler;`,
      validationType: 'result_match',
    },
  },
  {
    id: 'views',
    slug: 'views',
    title: 'Views (Görünümler)',
    shortTitle: 'Views',
    category: 'İleri T-SQL',
    difficulty: 'İleri',
    summary:
      'Sık kullanılan karmaşık SELECT sorgularını sanal bir tablo olarak veritabanında saklamanızı sağlar.',
    explanation: [
      'View (Görünüm), veriyi fiziksel olarak kopyalamaz; yalnızca altında yatan SELECT sorgusunu kaydeder. Kullanıcılar bu görünümü tıpkı normal bir tablo gibi sorgulayabilir.',
      'Güvenlik (hassas sütunları gizleme) ve karmaşık JOIN sorgularını standartlaştırma açısından kritik bir T-SQL nesnesidir.',
    ],
    syntax: `CREATE VIEW vw_GorunumAdi AS
SELECT sutun1, sutun2
FROM TabloAdi
WHERE kosul;`,
    syntaxNotes: [
      { token: 'CREATE VIEW', description: 'Yeni bir sanal tablo tanımlar.' },
      { token: 'DROP VIEW', description: 'Mevcut görünümü siler.' },
    ],
    tips: [
      'Görünüm isimlerinin önüne vw_ ön eki koymak (ör. vw_SiparisDetay) tablo ile görünümü ayırt etmeyi kolaylaştırır.',
    ],
    examples: [
      {
        id: 'view-1',
        title: 'Sipariş Özet Görünümü Oluşturma',
        description: 'Müşteri ve ürün adını birleştiren bir View oluşturup sorgular.',
        sql: `CREATE OR ALTER VIEW vw_SiparisOzet AS
SELECT s.SiparisID, m.AdSoyad AS Musteri, u.UrunAdi, s.ToplamTutar, s.Durum
FROM Siparisler s
INNER JOIN Musteriler m ON s.MusteriID = m.MusteriID
INNER JOIN Urunler u ON s.UrunID = u.UrunID;

SELECT * FROM vw_SiparisOzet WHERE Durum = 'Tamamlandı';`,
      },
    ],
    exercise: {
      prompt:
        "vw_AksesuarUrunleri adında bir VIEW oluşturun (Kategori = 'Aksesuar' olan ürünlerin UrunAdi ve Fiyat sütunlarını içersin).",
      hint: "CREATE VIEW vw_AksesuarUrunleri AS SELECT UrunAdi, Fiyat FROM Urunler WHERE Kategori = 'Aksesuar';",
      starterSql: `CREATE VIEW vw_AksesuarUrunleri AS
SELECT UrunAdi, Fiyat
FROM Urunler
WHERE ;`,
      solutionSql: `CREATE VIEW vw_AksesuarUrunleri AS SELECT UrunAdi, Fiyat FROM Urunler WHERE Kategori = 'Aksesuar';`,
      validationType: 'ddl_or_exec',
      mustContainKeywords: ['CREATE', 'VIEW', 'vw_AksesuarUrunleri'],
    },
  },
  {
    id: 'stored-procedures',
    slug: 'stored-procedures',
    title: 'Stored Procedures (Saklı Yordamlar)',
    shortTitle: 'Stored Procedures',
    category: 'İleri T-SQL',
    difficulty: 'İleri',
    summary:
      'Parametre alabilen, derlenmiş ve tekrar tekrar çağrılabilen T-SQL iş mantığı bloklarıdır.',
    explanation: [
      'Saklı Yordamlar (Stored Procedures), veritabanı sunucusunda saklanan ve EXEC komutuyla çalıştırılan SQL programlarıdır. Ağ trafiğini azaltır, SQL Injection riskini düşürür ve iş kurallarını merkezileştirir.',
      'Bu platformdaki canlı T-SQL motoru, CREATE PROCEDURE ve EXEC komutlarını doğrudan destekler!',
    ],
    syntax: `CREATE PROCEDURE sp_ProsedurAdi
  @Parametre1 INT = 100
AS
BEGIN
  SELECT * FROM TabloAdi WHERE Sutun >= @Parametre1;
END;

EXEC sp_ProsedurAdi @Parametre1 = 500;`,
    syntaxNotes: [
      { token: '@Parametre', description: 'T-SQL’de tüm değişken ve parametreler @ ile başlar.' },
      { token: 'EXEC / EXECUTE', description: 'Tanımlanan saklı yordamı çalıştırır.' },
    ],
    tips: [
      'Yordam adlarına sp_ yerine usp_ veya doğrudan modül adı (usp_SiparisGetir) vermek SQL Server sistem prosedürleriyle çakışmayı önler.',
    ],
    examples: [
      {
        id: 'sp-1',
        title: 'Hazır Saklı Yordamı Çalıştırma (EXEC)',
        description: 'Sistemde hazır bulunan sp_YuksekFiyatliUrunler yordamını parametre ile çağırır.',
        sql: `EXEC sp_YuksekFiyatliUrunler @MinFiyat = 4000;`,
      },
      {
        id: 'sp-2',
        title: 'Yeni Saklı Yordam Oluşturma ve Çağırma',
        description: 'Şehre göre müşteri getiren bir prosedür oluşturur ve çalıştırır.',
        sql: `CREATE PROCEDURE usp_SehreGoreMusteri
  @Sehir NVARCHAR(50) = 'İstanbul'
AS
BEGIN
  SELECT MusteriID, AdSoyad, Sehir, Segment
  FROM Musteriler
  WHERE Sehir = @Sehir;
END;

EXEC usp_SehreGoreMusteri @Sehir = 'Ankara';`,
      },
    ],
    exercise: {
      prompt:
        'Hazır tanımlı sp_YuksekFiyatliUrunler saklı yordamını @MinFiyat = 10000 parametresiyle EXEC kullanarak çalıştırın.',
      hint: 'EXEC sp_YuksekFiyatliUrunler @MinFiyat = 10000;',
      starterSql: `EXEC sp_YuksekFiyatliUrunler ;`,
      solutionSql: `EXEC sp_YuksekFiyatliUrunler @MinFiyat = 10000;`,
      validationType: 'ddl_or_exec',
      mustContainKeywords: ['EXEC', 'sp_YuksekFiyatliUrunler'],
    },
  },
  {
    id: 'triggers',
    slug: 'triggers',
    title: 'Triggers (Tetikleyiciler)',
    shortTitle: 'Triggers',
    category: 'İleri T-SQL',
    difficulty: 'İleri',
    summary:
      'Bir tabloda INSERT, UPDATE veya DELETE işlemi gerçekleştiğinde otomatik olarak devreye giren özel SQL bloklarıdır.',
    explanation: [
      'Tetikleyiciler (Triggers), denetim kaydı (audit log) tutmak, stok düşmek veya iş kurallarını zorunlu kılmak için kullanılır. AFTER (işlem sonrası) veya INSTEAD OF (işlem yerine) olarak tanımlanabilir.',
      'Not: SQL Server’da INSERTED/DELETED sanal tabloları kullanılırken, tarayıcı içi SQLite motorunda satır bazlı NEW/OLD referansları ile aynı tetikleyici mantığını canlı test edebilirsiniz.',
    ],
    syntax: `CREATE TRIGGER trg_Denetim
AFTER INSERT ON TabloAdi
FOR EACH ROW
BEGIN
  INSERT INTO LogTablosu (Mesaj) VALUES ('Yeni kayıt eklendi');
END;`,
    syntaxNotes: [
      { token: 'AFTER INSERT / UPDATE / DELETE', description: 'Tetikleyicinin ne zaman çalışacağını belirler.' },
      { token: 'NEW / OLD (T-SQL: INSERTED / DELETED)', description: 'Eklenen veya silinen satır verilerine erişir.' },
    ],
    tips: [
      'Tetikleyicilerin içinde uzun süren işlemler veya döngüler yazmaktan kaçının; her DML işleminde performansı doğrudan etkiler.',
    ],
    examples: [
      {
        id: 'trg-1',
        title: 'Stok Değişim Log Tetikleyicisi',
        description: 'Bir log tablosu ve ürün eklendiğinde otomatik kayıt atan bir trigger oluşturur.',
        sql: `CREATE TABLE IF NOT EXISTS UrunLog (
  LogID INTEGER PRIMARY KEY AUTOINCREMENT,
  UrunAdi NVARCHAR(120),
  IslemTarihi TEXT
);

CREATE TRIGGER IF NOT EXISTS trg_UrunEklendi
AFTER INSERT ON Urunler
FOR EACH ROW
BEGIN
  INSERT INTO UrunLog (UrunAdi, IslemTarihi)
  VALUES (NEW.UrunAdi, CURRENT_TIMESTAMP);
END;

INSERT INTO Urunler (UrunAdi, Kategori, Fiyat, StokAdedi)
VALUES ('Akıllı Saat Pro', 'Aksesuar', 5400.00, 15);

SELECT * FROM UrunLog;`,
      },
    ],
    exercise: {
      prompt:
        'Musteriler tablosuna yeni kayıt eklendiğinde (AFTER INSERT) çalışacak trg_MusteriLog adlı bir CREATE TRIGGER yazın.',
      hint: 'Önce bir Log tablosu oluşturun veya SELECT/INSERT içeren CREATE TRIGGER ... AFTER INSERT ON Musteriler ... yazın.',
      starterSql: `CREATE TABLE IF NOT EXISTS MusteriLog (Mesaj TEXT);

CREATE TRIGGER trg_MusteriLog
AFTER INSERT ON Musteriler
FOR EACH ROW
BEGIN
  INSERT INTO MusteriLog (Mesaj) VALUES (NEW.AdSoyad);
END;`,
      solutionSql: `CREATE TABLE IF NOT EXISTS MusteriLog (Mesaj TEXT); CREATE TRIGGER trg_MusteriLog AFTER INSERT ON Musteriler FOR EACH ROW BEGIN INSERT INTO MusteriLog (Mesaj) VALUES (NEW.AdSoyad); END;`,
      validationType: 'ddl_or_exec',
      mustContainKeywords: ['CREATE', 'TRIGGER', 'trg_MusteriLog', 'Musteriler'],
    },
  },
  {
    id: 'indexes',
    slug: 'indexes',
    title: 'Indexes (İndeksler ve Performans)',
    shortTitle: 'Indexes',
    category: 'İleri T-SQL',
    difficulty: 'İleri',
    summary:
      'Büyük tablolarda WHERE, JOIN ve ORDER BY sorgularını milisaniyelere indiren B-Tree veri yapılarıdır.',
    explanation: [
      'Bir kitabın sonundaki dizin (index) gibi, veritabanı indeksi de tüm tabloyu satır satır taramak (Table Scan) yerine aranan kaydın yerini doğrudan bulmayı sağlar.',
      'SQL Server’da iki temel indeks türü vardır: Clustered Index (tablonun fiziksel sırasını belirler, tablo başına 1 adet) ve Non-Clustered Index (ek arama yapıları, birden fazla olabilir).',
    ],
    syntax: `CREATE [UNIQUE] INDEX IX_Tablo_Sutun
ON TabloAdi (Sutun1 ASC, Sutun2 DESC);`,
    syntaxNotes: [
      { token: 'CREATE INDEX', description: 'Belirtilen sütun(lar) üzerinde arama indeksi oluşturur.' },
      { token: 'UNIQUE INDEX', description: 'Sütunda aynı değerin birden fazla kez bulunmasını engeller.' },
    ],
    tips: [
      'Gereksiz yere çok fazla indeks oluşturmak SELECT’i hızlandırırken INSERT/UPDATE/DELETE işlemlerini yavaşlatır.',
      'Sık filtrelenen (WHERE) ve birleştirilen (FOREIGN KEY) sütunlara indeks ekleyin.',
    ],
    examples: [
      {
        id: 'idx-1',
        title: 'Müşteri E-Posta ve Şehir İndeksi',
        description: 'Email üzerinde benzersiz, Sehir üzerinde standart indeks oluşturur.',
        sql: `CREATE UNIQUE INDEX IF NOT EXISTS IX_Musteriler_Email
ON Musteriler (Email);

CREATE INDEX IF NOT EXISTS IX_Urunler_Kategori_Fiyat
ON Urunler (Kategori, Fiyat DESC);

SELECT name, type, tbl_name
FROM sqlite_master
WHERE type = 'index' AND name LIKE 'IX_%';`,
      },
    ],
    exercise: {
      prompt:
        'Siparisler tablosundaki MusteriID sütunu üzerinde IX_Siparisler_MusteriID adında bir indeks oluşturun.',
      hint: 'CREATE INDEX IX_Siparisler_MusteriID ON Siparisler (MusteriID);',
      starterSql: `CREATE INDEX IX_Siparisler_MusteriID
ON ;`,
      solutionSql: `CREATE INDEX IX_Siparisler_MusteriID ON Siparisler (MusteriID);`,
      validationType: 'ddl_or_exec',
      mustContainKeywords: ['CREATE', 'INDEX', 'IX_Siparisler_MusteriID', 'Siparisler'],
    },
  },
];
