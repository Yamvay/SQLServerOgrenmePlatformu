import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Code2,
  Copy,
  DatabaseZap,
  Download,
  Hash,
  Play,
  Table2,
  Type,
} from 'lucide-react';
import type { GeneratedTableResult, GeneratorTheme } from '../types/sql';
import { generateDynamicSchema } from '../utils/schemaGenerator';
import { sqlEngine } from '../engine/sqlEngine';

interface SchemaGeneratorViewProps {
  onTableCreated: (tableName: string, queryToRun: string) => void;
}

const THEMES: { value: GeneratorTheme; label: string; desc: string }[] = [
  { value: 'karma', label: 'Genel / Karma', desc: 'AdSoyad, Şehir, Puan, Tutar vb.' },
  { value: 'eticaret', label: 'E-Ticaret & Ürün', desc: 'UrunAdi, Marka, Fiyat, Stok vb.' },
  { value: 'personel', label: 'Personel & İK', desc: 'Departman, Unvan, Maas, Kıdem vb.' },
  { value: 'musteri', label: 'Müşteri & Satış', desc: 'MusteriAdi, Segment, Harcama vb.' },
];

export const SchemaGeneratorView: React.FC<SchemaGeneratorViewProps> = ({
  onTableCreated,
}) => {
  const [numericCount, setNumericCount] = useState<number>(3);
  const [textCount, setTextCount] = useState<number>(3);
  const [tableName, setTableName] = useState<string>('DinamikKayitlar');
  const [rowCount, setRowCount] = useState<number>(12);
  const [theme, setTheme] = useState<GeneratorTheme>('karma');

  const [generated, setGenerated] = useState<GeneratedTableResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'preview' | 'sql'>('preview');
  const [copied, setCopied] = useState(false);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (numericCount + textCount < 1) {
      setErrorMsg('En az 1 adet sayısal veya metinsel alan seçmelisiniz.');
      return;
    }

    const result = generateDynamicSchema({
      numericCount,
      textCount,
      tableName,
      rowCount,
      theme,
    });

    const execRes = sqlEngine.execute(result.fullSql);
    if (!execRes.success) {
      setErrorMsg(execRes.error || 'Tablo oluşturulurken bir hata meydana geldi.');
      return;
    }

    sqlEngine.registerGeneratedTable(result.tableName);
    setGenerated(result);
  };

  const handleCopySql = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated.fullSql);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore
    }
  };

  const handleDownloadSql = () => {
    if (!generated) return;
    const blob = new Blob([generated.fullSql], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generated.tableName}.sql`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5 space-y-2">
        <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 text-xs font-semibold border border-red-200 dark:border-red-900/50">
          <DatabaseZap className="w-3.5 h-3.5" />
          <span>Dinamik Şema & Veri Üreteci</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Otomatik Veritabanı ve Tablo Oluşturucu
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl">
          İstediğiniz sayısal ve metinsel alan adetlerini belirleyin; sistem otomatik olarak T-SQL şemasını (<code className="text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">CREATE TABLE</code> + <code className="text-xs px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800">INSERT INTO</code>) üretsin, gerçekçi Türkçe verilerle doldursun ve canlı SQL editörüne anında bağlasın.
        </p>
      </div>

      {/* Configuration Form */}
      <form
        onSubmit={handleGenerate}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 sm:p-6 space-y-6 shadow-sm"
      >
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Sayısal Alan Adedi */}
          <div className="space-y-2">
            <label
              htmlFor="numeric-count"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              <Hash className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <span>Sayısal Alan Adedi</span>
            </label>
            <input
              id="numeric-count"
              type="number"
              min={0}
              max={20}
              value={numericCount}
              onChange={(e) => setNumericCount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              INT ve DECIMAL(10,2) tipleri üretilir (0–20).
            </p>
          </div>

          {/* Metinsel Alan Adedi */}
          <div className="space-y-2">
            <label
              htmlFor="text-count"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              <Type className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Metinsel Alan Adedi</span>
            </label>
            <input
              id="text-count"
              type="number"
              min={0}
              max={20}
              value={textCount}
              onChange={(e) => setTextCount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              NVARCHAR ve VARCHAR tipleri üretilir (0–20).
            </p>
          </div>

          {/* Tablo Adı */}
          <div className="space-y-2">
            <label
              htmlFor="table-name"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              <Table2 className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span>Tablo Adı (İsteğe Bağlı)</span>
            </label>
            <input
              id="table-name"
              type="text"
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              placeholder="DinamikKayitlar"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Canlı editörde bu isimle sorgulanır.
            </p>
          </div>

          {/* Satır Sayısı */}
          <div className="space-y-2">
            <label
              htmlFor="row-count"
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300"
            >
              <span>Örnek Satır Sayısı</span>
            </label>
            <input
              id="row-count"
              type="number"
              min={1}
              max={100}
              value={rowCount}
              onChange={(e) => setRowCount(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              1 ile 100 arası örnek kayıt üretilir.
            </p>
          </div>
        </div>

        {/* Theme Selector */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 block">
            Veri Teması (Sütun İsimleri ve İçerik)
          </span>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {THEMES.map((t) => {
              const active = theme === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setTheme(t.value)}
                  className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-red-600 bg-red-50/80 dark:bg-red-950/30 ring-1 ring-red-600'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {t.label}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {t.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            Oluşacak Yapı: 1 Primary Key (KayitID) + {textCount} Metinsel + {numericCount} Sayısal Sütun
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
          >
            <DatabaseZap className="w-4 h-4" />
            <span>Veritabanı / Tablo Oluştur</span>
          </button>
        </div>
      </form>

      {/* Output Section */}
      {generated && (
        <div className="space-y-4">
          {/* Success Banner */}
          <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/30 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                  "{generated.tableName}" tablosu oluşturuldu ve canlı veritabanına bağlandı!
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-300/90 mt-0.5">
                  Toplam {generated.columns.length + 1} sütun ve {generated.previewRows.length} örnek kayıt aktif SQL motoruna eklendi.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                onTableCreated(
                  generated.tableName,
                  `SELECT TOP 15 * FROM ${generated.tableName};`
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Bu Tabloyu SQL Editöründe Sorgula</span>
            </button>
          </div>

          {/* Output Tabs */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('preview')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === 'preview'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Table2 className="w-3.5 h-3.5" />
                  <span>Veri Önizlemesi ({generated.previewRows.length} Satır)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('sql')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === 'sql'
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Üretilen T-SQL Scripti</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Scripti Kopyala</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSql}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>.sql İndir</span>
                </button>
              </div>
            </div>

            {activeTab === 'preview' ? (
              <div className="overflow-x-auto max-h-[420px]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60">
                      <th className="py-2.5 px-3.5 font-mono font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        KayitID <span className="text-[10px] text-amber-600 font-normal">PK INT</span>
                      </th>
                      {generated.columns.map((col) => (
                        <th
                          key={col.name}
                          className="py-2.5 px-3.5 font-mono font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap"
                        >
                          {col.name}{' '}
                          <span
                            className={`text-[10px] font-normal ${
                              col.kind === 'numeric'
                                ? 'text-sky-600 dark:text-sky-400'
                                : 'text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {col.sqlServerType}
                          </span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {generated.previewRows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <td className="py-2 px-3.5 font-mono text-sky-700 dark:text-sky-300 whitespace-nowrap">
                          {row.KayitID}
                        </td>
                        {generated.columns.map((col) => (
                          <td
                            key={col.name}
                            className={`py-2 px-3.5 font-mono whitespace-nowrap ${
                              col.kind === 'numeric'
                                ? 'text-sky-700 dark:text-sky-300'
                                : 'text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {row[col.name]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <pre className="p-4 text-xs font-mono text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#0d1117] overflow-x-auto max-h-[420px] leading-relaxed">
                <code>{generated.fullSql}</code>
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
