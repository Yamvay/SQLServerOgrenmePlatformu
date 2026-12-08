export const SEED_DATABASE_SQL = `
CREATE TABLE Musteriler (
  MusteriID INTEGER PRIMARY KEY AUTOINCREMENT,
  AdSoyad NVARCHAR(100) NOT NULL,
  Sehir NVARCHAR(50) NOT NULL,
  Email NVARCHAR(120) NOT NULL,
  KayitTarihi TEXT NOT NULL,
  Segment NVARCHAR(30) NOT NULL
);

CREATE TABLE Urunler (
  UrunID INTEGER PRIMARY KEY AUTOINCREMENT,
  UrunAdi NVARCHAR(120) NOT NULL,
  Kategori NVARCHAR(60) NOT NULL,
  Fiyat DECIMAL(10,2) NOT NULL,
  StokAdedi INT NOT NULL
);

CREATE TABLE Personel (
  PersonelID INTEGER PRIMARY KEY AUTOINCREMENT,
  AdSoyad NVARCHAR(100) NOT NULL,
  Departman NVARCHAR(60) NOT NULL,
  Maas DECIMAL(10,2) NOT NULL,
  IseGirisTarihi TEXT NOT NULL,
  YoneticiID INT NULL
);

CREATE TABLE Siparisler (
  SiparisID INTEGER PRIMARY KEY AUTOINCREMENT,
  MusteriID INT NOT NULL,
  UrunID INT NOT NULL,
  PersonelID INT NOT NULL,
  Adet INT NOT NULL,
  ToplamTutar DECIMAL(10,2) NOT NULL,
  SiparisTarihi TEXT NOT NULL,
  Durum NVARCHAR(30) NOT NULL,
  FOREIGN KEY (MusteriID) REFERENCES Musteriler(MusteriID),
  FOREIGN KEY (UrunID) REFERENCES Urunler(UrunID),
  FOREIGN KEY (PersonelID) REFERENCES Personel(PersonelID)
);

INSERT INTO Musteriler (AdSoyad, Sehir, Email, KayitTarihi, Segment) VALUES
('Ahmet Yılmaz', 'İstanbul', 'ahmet.yilmaz@ornek.com', '2024-01-15', 'Kurumsal'),
('Zeynep Kaya', 'Ankara', 'zeynep.kaya@ornek.com', '2024-02-20', 'Bireysel'),
('Mehmet Demir', 'İzmir', 'mehmet.demir@ornek.com', '2024-03-10', 'VIP'),
('Elif Çelik', 'Bursa', 'elif.celik@ornek.com', '2024-04-05', 'Bireysel'),
('Caner Aydın', 'İstanbul', 'caner.aydin@ornek.com', '2024-05-18', 'Kurumsal'),
('Selin Arslan', 'Antalya', 'selin.arslan@ornek.com', '2024-06-22', 'VIP'),
('Burak Şahin', 'Ankara', 'burak.sahin@ornek.com', '2024-07-30', 'Bireysel'),
('Deniz Koç', 'Eskişehir', 'deniz.koc@ornek.com', '2024-08-12', 'Bireysel');

INSERT INTO Urunler (UrunAdi, Kategori, Fiyat, StokAdedi) VALUES
('ThinkPad X1 Carbon Laptop', 'Bilgisayar', 48500.00, 12),
('Mekanik Klavye RGB', 'Aksesuar', 1850.00, 45),
('27 inç 4K IPS Monitör', 'Monitör', 12400.00, 18),
('Kablosuz Ergonomik Mouse', 'Aksesuar', 890.00, 70),
('USB-C Çoklayıcı Hub', 'Aksesuar', 450.00, 95),
('1 TB NVMe M.2 SSD', 'Depolama', 3200.00, 34),
('Gürültü Önleyici Kulaklık', 'Ses', 4600.00, 22),
('Web Kamera Full HD 1080p', 'Aksesuar', 1350.00, 28),
('Lazer Renkli Yazıcı', 'Ofis', 8900.00, 8),
('Oyuncu Koltuğu Pro', 'Ofis', 7400.00, 14);

INSERT INTO Personel (AdSoyad, Departman, Maas, IseGirisTarihi, YoneticiID) VALUES
('Murat Öztürk', 'Yönetim', 65000.00, '2020-03-01', NULL),
('Ayşe Korkmaz', 'Satış', 38500.00, '2021-06-15', 1),
('Emre Yıldız', 'Satış', 34000.00, '2022-09-10', 2),
('Fatma Aksoy', 'Yazılım', 52000.00, '2021-01-20', 1),
('Kerem Polat', 'Yazılım', 47500.00, '2023-04-03', 4),
('Gamze Erdoğan', 'Destek', 29500.00, '2023-11-12', 2);

INSERT INTO Siparisler (MusteriID, UrunID, PersonelID, Adet, ToplamTutar, SiparisTarihi, Durum) VALUES
(1, 1, 2, 2, 97000.00, '2025-01-08', 'Tamamlandı'),
(2, 2, 3, 1, 1850.00, '2025-01-12', 'Tamamlandı'),
(3, 3, 2, 2, 24800.00, '2025-01-19', 'Tamamlandı'),
(1, 6, 3, 3, 9600.00, '2025-02-02', 'Kargoda'),
(4, 4, 6, 2, 1780.00, '2025-02-05', 'Tamamlandı'),
(5, 9, 2, 1, 8900.00, '2025-02-11', 'Hazırlanıyor'),
(6, 7, 3, 2, 9200.00, '2025-02-14', 'Tamamlandı'),
(3, 1, 2, 1, 48500.00, '2025-02-20', 'Tamamlandı'),
(2, 5, 6, 4, 1800.00, '2025-02-25', 'Tamamlandı'),
(7, 8, 3, 1, 1350.00, '2025-03-01', 'İptal');
`;

export const DEFAULT_TABLE_NAMES = ['Musteriler', 'Urunler', 'Personel', 'Siparisler'];
