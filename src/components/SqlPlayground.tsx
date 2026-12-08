import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Database,
  Eraser,
  Eye,
  History,
  KeyRound,
  Play,
  RotateCcw,
  Sparkles,
  Table2,
} from 'lucide-react';
import type {
  ExecutionResponse,
  QueryHistoryItem,
  TableInfo,
} from '../types/sql';
import { SqlCodeEditor } from './SqlCodeEditor';
import { ResultTable } from './ResultTable';

interface SqlPlaygroundProps {
  sql: string;
  onSqlChange: (val: string) => void;
  onExecute: (sqlToRun?: string) => void;
  onResetDb: () => void;
  response: ExecutionResponse | null;
  schema: TableInfo[];
  history: QueryHistoryItem[];
  isDark: boolean;
  onOpenGenerator: () => void;
}

const PRESET_QUERIES = [
  {
    label: 'Müşteri Listesi',
    sql: `SELECT TOP 10 MusteriID, AdSoyad, Sehir, Segment\nFROM Musteriler\nORDER BY MusteriID;`,
  },
  {
    label: 'Sipariş + Ürün JOIN',
    sql: `SELECT s.SiparisID, m.AdSoyad AS Musteri, u.UrunAdi, s.Adet, s.ToplamTutar, s.Durum\nFROM Siparisler s\nINNER JOIN Musteriler m ON s.MusteriID = m.MusteriID\nINNER JOIN Urunler u ON s.UrunID = u.UrunID\nORDER BY s.ToplamTutar DESC;`,
  },
  {
    label: 'Kategori Özeti',
    sql: `SELECT Kategori, COUNT(*) AS UrunSayisi, ROUND(AVG(Fiyat), 2) AS OrtFiyat, SUM(StokAdedi) AS ToplamStok\nFROM Urunler\nGROUP BY Kategori\nORDER BY UrunSayisi DESC;`,
  },
  {
    label: 'Saklı Yordam (EXEC)',
    sql: `EXEC sp_YuksekFiyatliUrunler @MinFiyat = 5000;`,
  },
];

export const SqlPlayground: React.FC<SqlPlaygroundProps> = ({
  sql,
  onSqlChange,
  onExecute,
  onResetDb,
  response,
  schema,
  history,
  isDark,
  onOpenGenerator,
}) => {
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({
    Musteriler: true,
    Urunler: true,
  });
  const [activeTab, setActiveTab] = useState<'results' | 'history'>('results');

  const toggleTable = (name: string) => {
    setExpandedTables((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleQuickPreview = (tableName: string) => {
    const q = `SELECT TOP 15 * FROM ${tableName};`;
    onSqlChange(q);
    onExecute(q);
    setActiveTab('results');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Canlı T-SQL Editörü (SQL Playground)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Mevcut tablolar veya kendi ürettiğiniz tablolar üzerinde anlık T-SQL sorguları çalıştırın.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenGenerator}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-300 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Otomatik Tablo Üret</span>
          </button>
          <button
            type="button"
            onClick={onResetDb}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Veritabanını Sıfırla</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Schema Explorer */}
        <aside className="lg:col-span-4 xl:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              <Database className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span>Şema Gezgini ({schema.length})</span>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[540px] overflow-y-auto">
            {schema.map((tbl) => {
              const isOpen = !!expandedTables[tbl.name];
              return (
                <div key={tbl.name} className="text-xs">
                  <div className="flex items-center justify-between px-3 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <button
                      type="button"
                      onClick={() => toggleTable(tbl.name)}
                      className="flex items-center gap-1.5 font-mono font-semibold text-slate-800 dark:text-slate-200 text-left flex-1 min-w-0 cursor-pointer"
                    >
                      {isOpen ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <Table2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{tbl.name}</span>
                      {tbl.isGenerated && (
                        <span className="px-1.5 py-0.2 rounded bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 text-[10px] font-sans font-semibold shrink-0">
                          Otomatik
                        </span>
                      )}
                      {tbl.kind === 'view' && (
                        <span className="px-1.5 py-0.2 rounded bg-sky-100 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-[10px] font-sans font-semibold shrink-0">
                          View
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      <span className="text-[11px] font-mono text-slate-400">
                        {tbl.rowCount}
                      </span>
                      <button
                        type="button"
                        title={`${tbl.name} tablosunu önizle`}
                        onClick={() => handleQuickPreview(tbl.name)}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="bg-slate-50/70 dark:bg-slate-950/40 px-4 py-2 space-y-1 border-t border-slate-100 dark:border-slate-800/60">
                      {tbl.columns.map((col) => (
                        <div
                          key={col.name}
                          className="flex items-center justify-between gap-2 font-mono text-[11px] py-0.5"
                        >
                          <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 truncate">
                            {col.pk ? (
                              <KeyRound className="w-3 h-3 text-amber-500 shrink-0" />
                            ) : (
                              <span className="w-3 inline-block text-center text-slate-400">
                                •
                              </span>
                            )}
                            <span className="truncate">{col.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-400 shrink-0 uppercase">
                            {col.type}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Editor & Results */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          {/* Preset chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
              Hazır Sorgular:
            </span>
            {PRESET_QUERIES.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  onSqlChange(preset.sql);
                  onExecute(preset.sql);
                  setActiveTab('results');
                }}
                className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>

          <SqlCodeEditor
            value={sql}
            onChange={onSqlChange}
            onRun={() => {
              onExecute();
              setActiveTab('results');
            }}
            isDark={isDark}
            height="220px"
          />

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onExecute();
                  setActiveTab('results');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Sorguyu Çalıştır</span>
              </button>
              <button
                type="button"
                onClick={() => onSqlChange('')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>Temizle</span>
              </button>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Ctrl + Enter ile çalıştırabilirsiniz
            </span>
          </div>

          {/* Output Tabs */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-4 border-b border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setActiveTab('results')}
                className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'results'
                    ? 'border-red-600 text-red-600 dark:text-red-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                Sorgu Sonuçları
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('history')}
                className={`pb-2.5 text-xs font-bold uppercase tracking-wider border-b-2 inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'history'
                    ? 'border-red-600 text-red-600 dark:text-red-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <History className="w-3.5 h-3.5" />
                <span>Sorgu Geçmişi ({history.length})</span>
              </button>
            </div>

            {activeTab === 'results' ? (
              <ResultTable response={response} />
            ) : (
              <div className="space-y-2">
                {history.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
                    Henüz çalıştırılmış bir sorgu yok.
                  </p>
                ) : (
                  history.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2 text-[11px] font-mono">
                          <span
                            className={
                              item.success
                                ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                : 'text-red-600 dark:text-red-400 font-semibold'
                            }
                          >
                            {item.success ? 'BAŞARILI' : 'HATA'}
                          </span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-500">{item.timestamp}</span>
                          <span className="text-slate-400">•</span>
                          <span className="text-slate-500">{item.executionTimeMs} ms</span>
                        </div>
                        <pre className="text-xs font-mono text-slate-700 dark:text-slate-300 truncate">
                          {item.sql}
                        </pre>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onSqlChange(item.sql);
                          onExecute(item.sql);
                          setActiveTab('results');
                        }}
                        className="px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 shrink-0 cursor-pointer"
                      >
                        Tekrar Çalıştır
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
