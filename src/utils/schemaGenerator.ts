import type { GeneratedTableResult, GeneratorConfig, GeneratorTheme } from '../types/sql';

interface NumericFieldTemplate {
  name: string;
  sqlType: 'INT' | 'DECIMAL(10,2)';
  gen: (rowIdx: number) => number;
}

interface TextFieldTemplate {
  name: string;
  sqlType: 'NVARCHAR(100)' | 'NVARCHAR(60)' | 'VARCHAR(50)';
  gen: (rowIdx: number) => string;
}

const TURKISH_FIRST_NAMES = [
  'Ahmet', 'Mehmet', 'Mustafa', 'Ayşe', 'Fatma', 'Zeynep', 'Elif', 'Emre',
  'Burak', 'Caner', 'Selin', 'Deniz', 'Kerem', 'Gamze', 'Murat', 'Ece',
  'Oğuz', 'Büşra', 'Hakan', 'İrem',
];

const TURKISH_LAST_NAMES = [
  'Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Yıldız', 'Aydın', 'Öztürk',
  'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Koç', 'Kurt',
];

const TURKISH_CITIES = [
  'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Eskişehir', 'Konya',
  'Adana', 'Gaziantep', 'Trabzon', 'Samsun', 'Kayseri',
];

const DEPARTMENTS = [
  'Yazılım', 'Satış', 'Pazarlama', 'İnsan Kaynakları', 'Finans', 'Operasyon', 'Destek',
];

const PRODUCT_NAMES = [
  'UltraBook Pro 14', 'Mekanik Klavye', 'Kablosuz Mouse', '27" IPS Monitör',
  'NVMe SSD 1TB', 'USB-C Hub', 'Bluetooth Kulaklık', 'Webcam 1080p',
  'Ofis Koltuğu', 'Akıllı Masa Lambası', 'Taşınabilir Şarj 20000mAh', 'Router Wi-Fi 6',
];

const CATEGORIES = ['Bilgisayar', 'Aksesuar', 'Monitör', 'Depolama', 'Ağ', 'Ofis'];
const STATUSES = ['Aktif', 'Onaylandı', 'Tamamlandı', 'Beklemede', 'Kargoda'];

function pick<T>(arr: T[], idx: number): T {
  return arr[idx % arr.length];
}

function getNumericTemplates(theme: GeneratorTheme): NumericFieldTemplate[] {
  const byTheme: Record<GeneratorTheme, NumericFieldTemplate[]> = {
    karma: [
      { name: 'Yas', sqlType: 'INT', gen: (i) => 20 + ((i * 7) % 38) },
      { name: 'Puan', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((55 + ((i * 11.3) % 45)).toFixed(2)) },
      { name: 'Tutar', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((250 + ((i * 437.5) % 9500)).toFixed(2)) },
      { name: 'Adet', sqlType: 'INT', gen: (i) => 1 + ((i * 3) % 50) },
      { name: 'IndirimOrani', sqlType: 'INT', gen: (i) => ((i * 5) % 35) },
      { name: 'TecrubeYili', sqlType: 'INT', gen: (i) => 1 + ((i * 2) % 15) },
      { name: 'Bakiye', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((1200 + ((i * 890.25) % 25000)).toFixed(2)) },
      { name: 'StokSayisi', sqlType: 'INT', gen: (i) => 5 + ((i * 13) % 180) },
    ],
    eticaret: [
      { name: 'BirimFiyat', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((199.9 + ((i * 540) % 18000)).toFixed(2)) },
      { name: 'StokAdedi', sqlType: 'INT', gen: (i) => 4 + ((i * 11) % 140) },
      { name: 'IndirimYuzdesi', sqlType: 'INT', gen: (i) => (i % 4) * 5 },
      { name: 'DegerlendirmePuani', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((3.4 + ((i * 0.3) % 1.6)).toFixed(2)) },
      { name: 'SatisAdedi', sqlType: 'INT', gen: (i) => 10 + ((i * 19) % 300) },
      { name: 'KargoDesi', sqlType: 'INT', gen: (i) => 1 + (i % 12) },
    ],
    personel: [
      { name: 'Maas', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((28000 + ((i * 4250) % 45000)).toFixed(2)) },
      { name: 'KidemYili', sqlType: 'INT', gen: (i) => 1 + ((i * 2) % 18) },
      { name: 'Yas', sqlType: 'INT', gen: (i) => 22 + ((i * 3) % 35) },
      { name: 'PerformansNotu', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((68 + ((i * 6.5) % 32)).toFixed(2)) },
      { name: 'IzinHakki', sqlType: 'INT', gen: (i) => 14 + (i % 3) * 6 },
      { name: 'PrimTutari', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((1500 + ((i * 750) % 8500)).toFixed(2)) },
    ],
    musteri: [
      { name: 'ToplamHarcama', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((1450 + ((i * 1320.5) % 42000)).toFixed(2)) },
      { name: 'SiparisSayisi', sqlType: 'INT', gen: (i) => 1 + ((i * 3) % 28) },
      { name: 'SadakatPuani', sqlType: 'INT', gen: (i) => 100 + ((i * 145) % 2500) },
      { name: 'Yas', sqlType: 'INT', gen: (i) => 21 + ((i * 4) % 42) },
      { name: 'SepetOrtalamasi', sqlType: 'DECIMAL(10,2)', gen: (i) => Number((420 + ((i * 310) % 4800)).toFixed(2)) },
    ],
  };

  return byTheme[theme];
}

function getTextTemplates(theme: GeneratorTheme): TextFieldTemplate[] {
  const byTheme: Record<GeneratorTheme, TextFieldTemplate[]> = {
    karma: [
      {
        name: 'AdSoyad',
        sqlType: 'NVARCHAR(100)',
        gen: (i) => `${pick(TURKISH_FIRST_NAMES, i)} ${pick(TURKISH_LAST_NAMES, i * 3 + 1)}`,
      },
      { name: 'Sehir', sqlType: 'NVARCHAR(60)', gen: (i) => pick(TURKISH_CITIES, i) },
      { name: 'Kategori', sqlType: 'NVARCHAR(60)', gen: (i) => pick(CATEGORIES, i) },
      { name: 'Durum', sqlType: 'NVARCHAR(60)', gen: (i) => pick(STATUSES, i) },
      {
        name: 'Eposta',
        sqlType: 'VARCHAR(50)',
        gen: (i) => `kullanici${i + 1}@ornek.com`,
      },
      {
        name: 'Kod',
        sqlType: 'VARCHAR(50)',
        gen: (i) => `KOD-${1001 + i}`,
      },
      {
        name: 'Aciklama',
        sqlType: 'NVARCHAR(100)',
        gen: (i) => `${pick(CATEGORIES, i)} birimi standart kayıt #${i + 1}`,
      },
    ],
    eticaret: [
      { name: 'UrunAdi', sqlType: 'NVARCHAR(100)', gen: (i) => `${pick(PRODUCT_NAMES, i)} v${(i % 3) + 1}` },
      { name: 'Kategori', sqlType: 'NVARCHAR(60)', gen: (i) => pick(CATEGORIES, i) },
      { name: 'Marka', sqlType: 'NVARCHAR(60)', gen: (i) => pick(['NovaTech', 'Aris', 'KuzeyBilişim', 'VegaPro', 'MarmaraTech'], i) },
      { name: 'DepoSehir', sqlType: 'NVARCHAR(60)', gen: (i) => pick(TURKISH_CITIES, i) },
      { name: 'StokKodu', sqlType: 'VARCHAR(50)', gen: (i) => `SKU-${202500 + i}` },
      { name: 'SatisDurumu', sqlType: 'NVARCHAR(60)', gen: (i) => pick(['Satışta', 'Tükenmek Üzere', 'Yeni Gelen', 'Kampanyalı'], i) },
    ],
    personel: [
      {
        name: 'AdSoyad',
        sqlType: 'NVARCHAR(100)',
        gen: (i) => `${pick(TURKISH_FIRST_NAMES, i)} ${pick(TURKISH_LAST_NAMES, i * 2 + 3)}`,
      },
      { name: 'Departman', sqlType: 'NVARCHAR(60)', gen: (i) => pick(DEPARTMENTS, i) },
      { name: 'Unvan', sqlType: 'NVARCHAR(60)', gen: (i) => pick(['Uzman', 'Kıdemli Uzman', 'Takım Lideri', 'Mühendis', 'Analist'], i) },
      { name: 'OfisSehir', sqlType: 'NVARCHAR(60)', gen: (i) => pick(TURKISH_CITIES, i) },
      { name: 'KurumsalEmail', sqlType: 'VARCHAR(50)', gen: (i) => `personel${i + 1}@sirket.com.tr` },
      { name: 'CalismaSekli', sqlType: 'NVARCHAR(60)', gen: (i) => pick(['Hibrit', 'Uzaktan', 'Ofisten'], i) },
    ],
    musteri: [
      {
        name: 'MusteriAdi',
        sqlType: 'NVARCHAR(100)',
        gen: (i) => `${pick(TURKISH_FIRST_NAMES, i)} ${pick(TURKISH_LAST_NAMES, i + 5)}`,
      },
      { name: 'Sehir', sqlType: 'NVARCHAR(60)', gen: (i) => pick(TURKISH_CITIES, i) },
      { name: 'Segment', sqlType: 'NVARCHAR(60)', gen: (i) => pick(['Kurumsal', 'Bireysel', 'VIP', 'Standart'], i) },
      { name: 'Email', sqlType: 'VARCHAR(50)', gen: (i) => `musteri${i + 1}@firma.com` },
      { name: 'Telefon', sqlType: 'VARCHAR(50)', gen: (i) => `0532 ${100 + (i % 899)} ${10 + (i % 89)} ${20 + (i % 79)}` },
      { name: 'Durum', sqlType: 'NVARCHAR(60)', gen: (i) => pick(['Aktif', 'Onaylı', 'Yeni Üye'], i) },
    ],
  };

  return byTheme[theme];
}

function sanitizeTableName(name: string, theme: GeneratorTheme): string {
  const cleaned = name
    .trim()
    .replace(/[^a-zA-Z0-9_ğüşöçıİĞÜŞÖÇ]/g, '_')
    .replace(/^[0-9]+/, '');

  if (cleaned.length >= 2) return cleaned;

  const defaults: Record<GeneratorTheme, string> = {
    karma: 'DinamikVeriler',
    eticaret: 'OtomatikUrunler',
    personel: 'OtomatikPersonel',
    musteri: 'OtomatikMusteriler',
  };
  return defaults[theme];
}

function escapeSqlString(val: string): string {
  return val.replace(/'/g, "''");
}

export function generateDynamicSchema(config: GeneratorConfig): GeneratedTableResult {
  const numericCount = Math.max(0, Math.min(20, Math.floor(config.numericCount)));
  const textCount = Math.max(0, Math.min(20, Math.floor(config.textCount)));
  const rowCount = Math.max(1, Math.min(100, Math.floor(config.rowCount)));
  const tableName = sanitizeTableName(config.tableName, config.theme);

  const numTemplates = getNumericTemplates(config.theme);
  const txtTemplates = getTextTemplates(config.theme);

  const columns: {
    name: string;
    sqlServerType: string;
    kind: 'numeric' | 'text';
    gen: (i: number) => string | number;
  }[] = [];

  const usedNames = new Set<string>(['KayitID']);

  for (let i = 0; i < textCount; i++) {
    const tpl = txtTemplates[i % txtTemplates.length];
    let colName = tpl.name;
    if (usedNames.has(colName)) {
      let suffix = 2;
      while (usedNames.has(`${tpl.name}_${suffix}`)) suffix++;
      colName = `${tpl.name}_${suffix}`;
    }
    usedNames.add(colName);
    columns.push({
      name: colName,
      sqlServerType: tpl.sqlType,
      kind: 'text',
      gen: tpl.gen,
    });
  }

  for (let i = 0; i < numericCount; i++) {
    const tpl = numTemplates[i % numTemplates.length];
    let colName = tpl.name;
    if (usedNames.has(colName)) {
      let suffix = 2;
      while (usedNames.has(`${tpl.name}_${suffix}`)) suffix++;
      colName = `${tpl.name}_${suffix}`;
    }
    usedNames.add(colName);
    columns.push({
      name: colName,
      sqlServerType: tpl.sqlType,
      kind: 'numeric',
      gen: tpl.gen,
    });
  }

  const colDefs = [
    '  KayitID INT IDENTITY(1,1) PRIMARY KEY',
    ...columns.map((c) => `  ${c.name} ${c.sqlServerType} NOT NULL`),
  ];

  const createSql = `DROP TABLE IF EXISTS ${tableName};\nCREATE TABLE ${tableName} (\n${colDefs.join(',\n')}\n);`;

  const previewRows: Record<string, string | number>[] = [];
  const valueTuples: string[] = [];

  for (let r = 0; r < rowCount; r++) {
    const rowObj: Record<string, string | number> = { KayitID: r + 1 };
    const vals: string[] = [];

    for (const col of columns) {
      const val = col.gen(r);
      rowObj[col.name] = val;
      if (col.kind === 'numeric') {
        vals.push(String(val));
      } else {
        vals.push(`N'${escapeSqlString(String(val))}'`);
      }
    }

    previewRows.push(rowObj);
    valueTuples.push(`  (${vals.join(', ')})`);
  }

  const insertSql =
    columns.length > 0
      ? `INSERT INTO ${tableName} (${columns.map((c) => c.name).join(', ')})\nVALUES\n${valueTuples.join(',\n')};`
      : '';

  const fullSql = insertSql ? `${createSql}\n\n${insertSql}` : createSql;

  return {
    tableName,
    createSql,
    insertSql,
    fullSql,
    columns: columns.map(({ name, sqlServerType, kind }) => ({
      name,
      sqlServerType,
      kind,
    })),
    previewRows,
  };
}
