# T-SQL Akademi — SQL Server Öğrenme Platformu

**Öğrenci:** `251903035` — **Ali Eren Uysal**  
**Proje:** W3Schools mantığında çalışan, yapılandırılmış SQL Server (T-SQL) konu anlatımı, canlı tarayıcı içi SQL Playground ve dinamik sayısal/metinsel şema & veri üreteci barındıran etkileşimli öğrenme platformu.

---

## Temel Özellikler

### 1. Yapılandırılmış T-SQL Müfredatı ve Etkileşimli Görevler
- **3 Kategori, 14 Kapsamlı Ders:**
  - **Temeller:** `SELECT`, `WHERE`, `ORDER BY & TOP`, `INSERT / UPDATE / DELETE`
  - **İlişkisel Yapılar:** `INNER JOIN`, `LEFT / RIGHT JOIN`, `GROUP BY`, `HAVING`
  - **İleri T-SQL:** `Subqueries`, `CTE (WITH)`, `Views`, `Stored Procedures`, `Triggers`, `Indexes`
- Her konu sayfasında net Türkçe anlatım, sözdizimi (Syntax) kutusu, parametre açıklamaları, gerçekçi T-SQL örnekleri (**Kopyala** ve **Editörde Dene** butonlarıyla) ve ders sonunda canlı veritabanı üzerinde doğrulanan **"Kendini Test Et: Pratik Görev"** alanı yer alır.

### 2. Canlı SQL Editörü (SQL Playground)
- Tarayıcı içinde WebAssembly (`sql.js`) tabanlı gerçek ilişkisel SQL motoru ile sıfır gecikmeli sorgu çalıştırma.
- **T-SQL Uyumluluk Katmanı (`tsqlAdapter`):** `SELECT TOP N`, `GETDATE()`, `LEN()`, `ISNULL()`, `CHARINDEX()`, `SUBSTRING()`, `YEAR()/MONTH()/DAY()`, `IDENTITY(1,1)`, `N'...'`, `CREATE OR ALTER VIEW`, `CREATE PROCEDURE` ve `EXEC` komutlarını destekler.
- **Hazır Başlangıç Veritabanı:** `Musteriler`, `Urunler`, `Personel` ve `Siparisler` tabloları ilişkisel yabancı anahtarlarıyla hazır gelir.
- **Şema Gezgini & Sorgu Geçmişi:** Tabloları, sütun tiplerini, birincil anahtarları (`PK`) görüntüleme ve tek tıkla önizleme imkânı.

### 3. Otomatik Veritabanı ve Veri Üreteci (Dynamic Schema & Data Generator)
- Kullanıcının girdiği **Sayısal Alan Adedi** (`INT`, `DECIMAL(10,2)`) ve **Metinsel Alan Adedi** (`NVARCHAR`, `VARCHAR`) değerlerine göre (isteğe bağlı tablo adı, satır sayısı ve veri teması ile) otomatik T-SQL `CREATE TABLE` + `INSERT INTO` scripti üretir.
- Gerçekçi Türkçe verilerle tabloyu doldurur, `.sql` olarak indirme / kopyalama seçeneği sunar ve **tabloyu anında canlı SQL editörüne aktif veritabanı nesnesi olarak bağlar**.

---

## Teknik Mimari

- **Frontend:** React 19 + TypeScript + Vite
- **Stil & Tasarım:** Tailwind CSS v4 (Açık / Koyu tema desteği, `Plus Jakarta Sans` + `JetBrains Mono`)
- **Kod Editörü:** CodeMirror 6 (`@uiw/react-codemirror` + `@codemirror/lang-sql` MSSQL diyalekti)
- **SQL Motoru:** `sql.js` (SQLite WebAssembly) + Özel T-SQL Transpiler & Saklı Yordam Yürütücüsü

```text
src/
├── components/
│   ├── Header.tsx              # Üst gezinme çubuğu, mod geçişi ve tema kontrolü
│   ├── Sidebar.tsx             # Kategorize edilmiş müfredat ve ilerleme çubuğu
│   ├── LessonView.tsx          # Konu anlatımı, örnekler ve pratik görev doğrulama
│   ├── SqlPlayground.tsx       # Şema gezgini, CodeMirror editör ve sonuç/geçmiş sekmeleri
│   ├── SchemaGeneratorView.tsx # Sayısal/metinsel alan adedine göre otomatik DB üreteci
│   ├── SqlCodeEditor.tsx       # MSSQL sözdizimi vurgulu CodeMirror bileşeni
│   └── ResultTable.tsx         # Sorgu sonuç tablosu ve Türkçe T-SQL hata gösterimi
├── data/
│   └── curriculum.ts           # 14 derslik Türkçe T-SQL müfredatı ve egzersizler
├── engine/
│   ├── seedDatabase.ts         # Musteriler, Urunler, Personel, Siparisler başlangıç verisi
│   ├── tsqlAdapter.ts          # T-SQL -> SQLite dönüştürücü ve Türkçe hata çevirmeni
│   └── sqlEngine.ts            # sql.js motoru, izole görev doğrulama ve saklı yordamlar
├── utils/
│   └── schemaGenerator.ts      # Dinamik T-SQL şema ve Türkçe veri üreteci
└── types/
    └── sql.ts                  # Tip tanımlamaları
```

---

## Kurulum ve Çalıştırma (Masaüstü Uygulaması)

### Seçenek 1: Hazır `.exe` ile Doğrudan Çalıştırma (Kurulum Gerektirmez)
Derlenmiş taşınabilir Windows masaüstü uygulamasını doğrudan çift tıklayarak açabilirsiniz:
`release/T-SQL Akademi 1.0.0.exe`

### Seçenek 2: Kaynak Koddan Çalıştırma ve Paketleme

```bash
# 1. Proje dizinine girin
cd 251903035-AliErenUysal-SQLServerOgrenmePlatformu

# 2. Bağımlılıkları yükleyin
npm install

# 3. Masaüstü uygulamasını geliştirici modunda başlatın
npm run electron:dev

# 4. Masaüstü uygulamasını derleyip başlatın
npm run electron:start

# 5. Taşınabilir Windows (.exe) paketi üretin
npm run electron:build
```

---

## Android APK Oluşturma (Telefon İçin)

Proje **Capacitor** (`@capacitor/android`) ile Android'e hazır hale getirilmiştir:

- **Yöntem A (Android Studio ile Yerelde):**
  1. [Android Studio](https://developer.android.com/studio) kurun.
  2. `npm run android:sync` ve ardından `npm run android:open` komutlarını çalıştırın.
  3. Android Studio'da **`Build > Build Bundle(s) / APK(s) > Build APK(s)`** seçeneğiyle `.apk` dosyasını üretin.

- **Yöntem B (Android Studio Kurmadan GitHub Actions ile Bulutta):**
  1. Projeyi GitHub deponuza push edin.
  2. `.github/workflows/build-android-apk.yml` iş akışı otomatik olarak çalışacak ve **`Actions > T-SQL-Akademi-APK`** altından `app-debug.apk` dosyasını indirmenizi sağlayacaktır.
