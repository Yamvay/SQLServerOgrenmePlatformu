import React, { useMemo, useState } from 'react';
import CodeMirror, { type Extension } from '@uiw/react-codemirror';
import { MSSQL, sql } from '@codemirror/lang-sql';
import { createTheme } from '@uiw/codemirror-themes';
import { tags as t } from '@lezer/highlight';
import { keymap } from '@codemirror/view';
import { Check, Copy, Play } from 'lucide-react';

const lightSqlTheme = createTheme({
  theme: 'light',
  settings: {
    background: '#ffffff',
    foreground: '#0f172a',
    caret: '#dc2626',
    selection: '#fee2e2',
    selectionMatch: '#fef3c7',
    lineHighlight: '#f8fafc',
    gutterBackground: '#f8fafc',
    gutterForeground: '#94a3b8',
    gutterBorder: '#e2e8f0',
  },
  styles: [
    { tag: t.keyword, color: '#b91c1c', fontWeight: '600' },
    { tag: [t.string, t.special(t.brace)], color: '#047857' },
    { tag: t.number, color: '#0369a1' },
    { tag: t.comment, color: '#64748b', fontStyle: 'italic' },
    { tag: t.operator, color: '#475569' },
    { tag: [t.typeName, t.standard(t.name)], color: '#7c2d12' },
  ],
});

const darkSqlTheme = createTheme({
  theme: 'dark',
  settings: {
    background: '#0d1117',
    foreground: '#e2e8f0',
    caret: '#f87171',
    selection: '#7f1d1d66',
    selectionMatch: '#78350f66',
    lineHighlight: '#161b22',
    gutterBackground: '#0d1117',
    gutterForeground: '#475569',
    gutterBorder: '#1e293b',
  },
  styles: [
    { tag: t.keyword, color: '#f87171', fontWeight: '600' },
    { tag: [t.string, t.special(t.brace)], color: '#34d399' },
    { tag: t.number, color: '#38bdf8' },
    { tag: t.comment, color: '#64748b', fontStyle: 'italic' },
    { tag: t.operator, color: '#94a3b8' },
    { tag: [t.typeName, t.standard(t.name)], color: '#fbbf24' },
  ],
});

interface SqlCodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  onRun?: () => void;
  isDark: boolean;
  height?: string;
  readOnly?: boolean;
}

export const SqlCodeEditor: React.FC<SqlCodeEditorProps> = ({
  value,
  onChange,
  onRun,
  isDark,
  height = '200px',
  readOnly = false,
}) => {
  const extensions = useMemo<Extension[]>(() => {
    const exts: Extension[] = [sql({ dialect: MSSQL })];
    if (onRun) {
      exts.push(
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              onRun();
              return true;
            },
          },
        ])
      );
    }
    return exts;
  }, [onRun]);

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 text-sm">
      <CodeMirror
        value={value}
        height={height}
        theme={isDark ? darkSqlTheme : lightSqlTheme}
        extensions={extensions}
        onChange={onChange}
        readOnly={readOnly}
        editable={!readOnly}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: !readOnly,
          foldGutter: false,
          autocompletion: true,
        }}
      />
    </div>
  );
};

interface SqlSnippetProps {
  code: string;
  onTryInEditor?: (sql: string) => void;
  title?: string;
}

export const SqlSnippet: React.FC<SqlSnippetProps> = ({
  code,
  onTryInEditor,
  title,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0d1117] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70">
        <span className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">
          {title || 'T-SQL'}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span className="text-emerald-600 dark:text-emerald-400">Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Kopyala</span>
              </>
            )}
          </button>
          {onTryInEditor && (
            <button
              type="button"
              onClick={() => onTryInEditor(code)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>Editörde Dene</span>
            </button>
          )}
        </div>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] leading-relaxed font-mono text-slate-800 dark:text-slate-200">
        <code>{code}</code>
      </pre>
    </div>
  );
};
