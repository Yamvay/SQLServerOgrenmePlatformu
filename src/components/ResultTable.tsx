import React from 'react';
import { AlertCircle, CheckCircle2, Clock, Table2 } from 'lucide-react';
import type { ExecutionResponse } from '../types/sql';

interface ResultTableProps {
  response: ExecutionResponse | null;
  emptyMessage?: string;
}

export const ResultTable: React.FC<ResultTableProps> = ({
  response,
  emptyMessage = 'Sorguyu çalıştırmak için "Sorguyu Çalıştır" butonuna basın veya Ctrl+Enter kullanın.',
}) => {
  if (!response) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/30">
        <Table2 className="w-8 h-8 text-slate-400 mb-2" />
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md">
          {emptyMessage}
        </p>
      </div>
    );
  }

  if (!response.success) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4"
      >
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-red-800 dark:text-red-300">
              T-SQL Sorgu Hatası
            </h4>
            <p className="text-sm text-red-700 dark:text-red-200/90 font-mono leading-relaxed">
              {response.error}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const totalRows = response.results.reduce((acc, r) => acc + r.values.length, 0);

  return (
    <div className="space-y-3">
      {/* Status bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 px-1">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span className="font-medium text-emerald-700 dark:text-emerald-300">
            Sorgu başarıyla çalıştırıldı
          </span>
          {response.results.length > 0 && (
            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono">
              {totalRows} satır
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 font-mono">
          <Clock className="w-3.5 h-3.5" />
          <span>{response.executionTimeMs} ms</span>
        </div>
      </div>

      {/* Messages (DML / DDL / PRINT) */}
      {response.messages.length > 0 && (
        <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/20 px-3.5 py-2.5 text-xs font-mono text-emerald-800 dark:text-emerald-300 space-y-1">
          {response.messages.map((msg, idx) => (
            <div key={idx}>• {msg}</div>
          ))}
        </div>
      )}

      {/* Result sets */}
      {response.results.map((result, idx) => (
        <div
          key={idx}
          className="overflow-x-auto rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0d1117]"
        >
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80">
                <th className="py-2.5 px-3 font-mono font-medium text-slate-400 w-10 border-r border-slate-200 dark:border-slate-800 text-center">
                  #
                </th>
                {result.columns.map((col, cIdx) => (
                  <th
                    key={cIdx}
                    className="py-2.5 px-3.5 font-mono font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {result.values.length === 0 ? (
                <tr>
                  <td
                    colSpan={result.columns.length + 1}
                    className="py-6 text-center text-slate-400 italic"
                  >
                    Sorgu 0 satır döndürdü.
                  </td>
                </tr>
              ) : (
                result.values.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-2 px-3 font-mono text-slate-400 border-r border-slate-100 dark:border-slate-800/70 text-center">
                      {rIdx + 1}
                    </td>
                    {row.map((cell, cellIdx) => {
                      const isNull = cell === null || cell === undefined;
                      const isNum = typeof cell === 'number';
                      return (
                        <td
                          key={cellIdx}
                          className={`py-2 px-3.5 whitespace-nowrap font-mono ${
                            isNum
                              ? 'text-sky-700 dark:text-sky-300'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {isNull ? (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-400">
                              NULL
                            </span>
                          ) : (
                            String(cell)
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
};
