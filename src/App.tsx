import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { CURRICULUM_LESSONS } from './data/curriculum';
import { sqlEngine } from './engine/sqlEngine';
import type {
  ExecutionResponse,
  QueryHistoryItem,
  TableInfo,
} from './types/sql';
import { Header, type ActiveMode } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { LessonView } from './components/LessonView';
import { SqlPlayground } from './components/SqlPlayground';
import { SchemaGeneratorView } from './components/SchemaGeneratorView';

const STORAGE_PROGRESS_KEY = 'tsql_akademi_completed_v1';
const STORAGE_THEME_KEY = 'tsql_akademi_theme_v1';

const INITIAL_PLAYGROUND_SQL = `SELECT TOP 10 m.AdSoyad AS Musteri, u.UrunAdi, s.Adet, s.ToplamTutar, s.Durum
FROM Siparisler s
INNER JOIN Musteriler m ON s.MusteriID = m.MusteriID
INNER JOIN Urunler u ON s.UrunID = u.UrunID
ORDER BY s.ToplamTutar DESC;`;

export function App() {
  const [engineReady, setEngineReady] = useState(false);
  const [engineError, setEngineError] = useState<string | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [activeMode, setActiveMode] = useState<ActiveMode>('learn');
  const [activeLessonId, setActiveLessonId] = useState<string>(
    CURRICULUM_LESSONS[0].id
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [completedIds, setCompletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [schema, setSchema] = useState<TableInfo[]>([]);
  const [playgroundSql, setPlaygroundSql] = useState(INITIAL_PLAYGROUND_SQL);
  const [playgroundResponse, setPlaygroundResponse] =
    useState<ExecutionResponse | null>(null);
  const [history, setHistory] = useState<QueryHistoryItem[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore
    }
  }, [isDark]);

  const refreshSchema = useCallback(() => {
    setSchema(sqlEngine.getSchema());
  }, []);

  useEffect(() => {
    let mounted = true;
    sqlEngine
      .init()
      .then(() => {
        if (!mounted) return;
        setEngineReady(true);
        refreshSchema();
        const initialRes = sqlEngine.execute(INITIAL_PLAYGROUND_SQL);
        setPlaygroundResponse(initialRes);
      })
      .catch((err) => {
        if (!mounted) return;
        setEngineError(
          err instanceof Error
            ? err.message
            : 'SQL motoru (WebAssembly) başlatılamadı.'
        );
      });

    return () => {
      mounted = false;
    };
  }, [refreshSchema]);

  const handleMarkCompleted = useCallback((lessonId: string) => {
    setCompletedIds((prev) => {
      if (prev.includes(lessonId)) return prev;
      const next = [...prev, lessonId];
      try {
        localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const handleExecutePlayground = useCallback(
    (sqlOverride?: string) => {
      const sqlToRun = sqlOverride ?? playgroundSql;
      const res = sqlEngine.execute(sqlToRun);
      setPlaygroundResponse(res);
      refreshSchema();

      const totalRows = res.results.reduce((acc, r) => acc + r.values.length, 0);
      const item: QueryHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sql: sqlToRun.trim(),
        timestamp: new Date().toLocaleTimeString('tr-TR'),
        success: res.success,
        rowCount: res.success ? totalRows : undefined,
        executionTimeMs: res.executionTimeMs,
        error: res.error,
      };
      setHistory((prev) => [item, ...prev].slice(0, 25));
    },
    [playgroundSql, refreshSchema]
  );

  const handleResetDb = useCallback(() => {
    sqlEngine.resetDatabase();
    refreshSchema();
    const res = sqlEngine.execute(playgroundSql);
    setPlaygroundResponse(res);
  }, [playgroundSql, refreshSchema]);

  const handleTryInPlayground = useCallback(
    (sql: string) => {
      setPlaygroundSql(sql);
      setActiveMode('playground');
      const res = sqlEngine.execute(sql);
      setPlaygroundResponse(res);
      refreshSchema();
    },
    [refreshSchema]
  );

  const handleTableCreated = useCallback(
    (_tableName: string, queryToRun: string) => {
      refreshSchema();
      setPlaygroundSql(queryToRun);
      setActiveMode('playground');
      const res = sqlEngine.execute(queryToRun);
      setPlaygroundResponse(res);
    },
    [refreshSchema]
  );

  const activeLessonIndex = useMemo(
    () => CURRICULUM_LESSONS.findIndex((l) => l.id === activeLessonId),
    [activeLessonId]
  );

  const activeLesson =
    CURRICULUM_LESSONS[activeLessonIndex] ?? CURRICULUM_LESSONS[0];

  const handleNavigateLesson = (direction: 'prev' | 'next') => {
    const nextIdx =
      direction === 'prev' ? activeLessonIndex - 1 : activeLessonIndex + 1;
    if (nextIdx >= 0 && nextIdx < CURRICULUM_LESSONS.length) {
      setActiveLessonId(CURRICULUM_LESSONS[nextIdx].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (engineError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#0b0f17] p-6">
        <div className="max-w-md w-full rounded-xl border border-red-200 dark:border-red-900 bg-white dark:bg-slate-900 p-6 space-y-3 text-center">
          <h1 className="text-lg font-bold text-red-600 dark:text-red-400">
            SQL Motoru Başlatılamadı
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300">{engineError}</p>
        </div>
      </div>
    );
  }

  if (!engineReady) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-[#0b0f17] gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-red-600" />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
          SQL Server (T-SQL) Motoru ve Örnek Veritabanı Yükleniyor...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] dark:bg-[#0b0f17] text-slate-900 dark:text-slate-100">
      <Header
        activeMode={activeMode}
        onModeChange={setActiveMode}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
        completedCount={completedIds.length}
        totalLessons={CURRICULUM_LESSONS.length}
        tableCount={schema.length}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
      />

      <div className="flex flex-1">
        <Sidebar
          lessons={CURRICULUM_LESSONS}
          activeLessonId={activeLessonId}
          activeMode={activeMode}
          completedIds={completedIds}
          onSelectLesson={(id) => {
            setActiveLessonId(id);
            setActiveMode('learn');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSelectMode={(mode) => {
            setActiveMode(mode);
            if (mode === 'playground') refreshSchema();
          }}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0">
          {activeMode === 'learn' && (
            <LessonView
              lesson={activeLesson}
              isDark={isDark}
              isCompleted={completedIds.includes(activeLesson.id)}
              onMarkCompleted={handleMarkCompleted}
              onTryInPlayground={handleTryInPlayground}
              onNavigateLesson={handleNavigateLesson}
              hasPrev={activeLessonIndex > 0}
              hasNext={activeLessonIndex < CURRICULUM_LESSONS.length - 1}
            />
          )}

          {activeMode === 'playground' && (
            <SqlPlayground
              sql={playgroundSql}
              onSqlChange={setPlaygroundSql}
              onExecute={handleExecutePlayground}
              onResetDb={handleResetDb}
              response={playgroundResponse}
              schema={schema}
              history={history}
              isDark={isDark}
              onOpenGenerator={() => setActiveMode('generator')}
            />
          )}

          {activeMode === 'generator' && (
            <SchemaGeneratorView onTableCreated={handleTableCreated} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
