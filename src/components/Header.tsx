import React from 'react';
import {
  BookOpen,
  Database,
  DatabaseZap,
  Menu,
  Moon,
  Sun,
  Terminal,
  X,
} from 'lucide-react';

export type ActiveMode = 'learn' | 'playground' | 'generator';

interface HeaderProps {
  activeMode: ActiveMode;
  onModeChange: (mode: ActiveMode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  completedCount: number;
  totalLessons: number;
  tableCount: number;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeMode,
  onModeChange,
  isDark,
  onToggleTheme,
  completedCount,
  totalLessons,
  tableCount,
  sidebarOpen,
  onToggleSidebar,
}) => {
  const navItems: { id: ActiveMode; label: string; icon: React.ReactNode }[] = [
    {
      id: 'learn',
      label: 'Konu Anlatımı',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'playground',
      label: 'Canlı SQL Editörü',
      icon: <Terminal className="w-4 h-4" />,
    },
    {
      id: 'generator',
      label: 'Otomatik DB Üreteci',
      icon: <DatabaseZap className="w-4 h-4" />,
    },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0b0f17]/95 backdrop-blur px-4 flex items-center justify-between gap-3">
      {/* Left: Mobile menu + Brand */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label="Menüyü aç/kapat"
          className="lg:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={() => onModeChange('learn')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center font-mono font-bold text-xs shadow-sm">
            SQL
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
              T-SQL Akademi
            </div>
            <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
              SQL Server Öğrenme Platformu
            </div>
          </div>
        </button>
      </div>

      {/* Center: Mode Switcher */}
      <nav
        aria-label="Ana Modlar"
        className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
      >
        {navItems.map((item) => {
          const active = activeMode === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onModeChange(item.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-white dark:bg-slate-800 text-red-600 dark:text-red-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {item.icon}
              <span className="hidden md:inline">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Right: DB Pill, Progress & Theme */}
      <div className="flex items-center gap-2.5">
        <div
          title="Canlı tarayıcı içi veritabanı nesne sayısı"
          className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-[11px] font-mono text-slate-600 dark:text-slate-300"
        >
          <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Aktif DB: {tableCount} Nesne</span>
        </div>

        <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
          <span>
            {completedCount}/{totalLessons} Görev
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Açık temaya geç' : 'Koyu temaya geç'}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
