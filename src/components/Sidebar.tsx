import React from 'react';
import { CheckCircle2, DatabaseZap, Terminal } from 'lucide-react';
import type { CurriculumCategory, Lesson } from '../types/sql';
import type { ActiveMode } from './Header';

interface SidebarProps {
  lessons: Lesson[];
  activeLessonId: string;
  activeMode: ActiveMode;
  completedIds: string[];
  onSelectLesson: (lessonId: string) => void;
  onSelectMode: (mode: ActiveMode) => void;
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: CurriculumCategory[] = [
  'Temeller',
  'İlişkisel Yapılar',
  'İleri T-SQL',
];

export const Sidebar: React.FC<SidebarProps> = ({
  lessons,
  activeLessonId,
  activeMode,
  completedIds,
  onSelectLesson,
  onSelectMode,
  isOpen,
  onClose,
}) => {
  const progressPct = Math.round((completedIds.length / lessons.length) * 100);

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-950/40 backdrop-blur-xs lg:hidden"
        />
      )}

      <aside
        className={`fixed lg:sticky top-14 left-0 z-40 h-[calc(100vh-3.5rem)] w-72 shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f17] overflow-y-auto transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-6">
          {/* Progress */}
          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Öğrenme İlerlemesi</span>
              <span className="font-mono text-red-600 dark:text-red-400">
                %{progressPct}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-red-600 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          {/* Quick Tools */}
          <div className="space-y-1">
            <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Uygulama Araçları
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectMode('playground');
                onClose();
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeMode === 'playground'
                  ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <Terminal className="w-4 h-4 shrink-0" />
              <span>Canlı SQL Editörü</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectMode('generator');
                onClose();
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeMode === 'generator'
                  ? 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
              }`}
            >
              <DatabaseZap className="w-4 h-4 shrink-0" />
              <span>Otomatik Veritabanı Üreteci</span>
            </button>
          </div>

          {/* Curriculum */}
          <nav aria-label="SQL Server Müfredatı" className="space-y-5">
            {CATEGORIES.map((category) => {
              const catLessons = lessons.filter((l) => l.category === category);
              return (
                <div key={category} className="space-y-1">
                  <div className="px-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {category}
                  </div>
                  <ul className="space-y-0.5">
                    {catLessons.map((lesson) => {
                      const isActive =
                        activeMode === 'learn' && activeLessonId === lesson.id;
                      const isDone = completedIds.includes(lesson.id);

                      return (
                        <li key={lesson.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectLesson(lesson.id);
                              onClose();
                            }}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-[13px] transition-colors cursor-pointer text-left ${
                              isActive
                                ? 'bg-red-600 text-white font-semibold shadow-xs'
                                : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60'
                            }`}
                          >
                            <span className="truncate">{lesson.shortTitle}</span>
                            {isDone && (
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  isActive
                                    ? 'text-white'
                                    : 'text-emerald-600 dark:text-emerald-400'
                                }`}
                              />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
};
