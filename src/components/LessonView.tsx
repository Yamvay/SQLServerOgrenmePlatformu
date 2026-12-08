import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Eye,
  Lightbulb,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { ExecutionResponse, Lesson } from '../types/sql';
import { sqlEngine } from '../engine/sqlEngine';
import { SqlCodeEditor, SqlSnippet } from './SqlCodeEditor';
import { ResultTable } from './ResultTable';

interface LessonViewProps {
  lesson: Lesson;
  isDark: boolean;
  isCompleted: boolean;
  onMarkCompleted: (lessonId: string) => void;
  onTryInPlayground: (sql: string) => void;
  onNavigateLesson: (direction: 'prev' | 'next') => void;
  hasPrev: boolean;
  hasNext: boolean;
}

export const LessonView: React.FC<LessonViewProps> = ({
  lesson,
  isDark,
  isCompleted,
  onMarkCompleted,
  onTryInPlayground,
  onNavigateLesson,
  hasPrev,
  hasNext,
}) => {
  const [exerciseSql, setExerciseSql] = useState(lesson.exercise.starterSql);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [verifyState, setVerifyState] = useState<{
    checked: boolean;
    passed: boolean;
    feedback: string;
    result?: ExecutionResponse;
  } | null>(null);

  useEffect(() => {
    setExerciseSql(lesson.exercise.starterSql);
    setShowHint(false);
    setShowSolution(false);
    setVerifyState(null);
  }, [lesson]);

  const handleVerify = () => {
    const res = sqlEngine.verifyExercise(exerciseSql, lesson.exercise);
    setVerifyState({
      checked: true,
      passed: res.passed,
      feedback: res.feedback,
      result: res.userResult,
    });
    if (res.passed) {
      onMarkCompleted(lesson.id);
    }
  };

  const difficultyStyles: Record<Lesson['difficulty'], string> = {
    Başlangıç:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
    Orta:
      'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
    İleri:
      'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800/60',
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-8 py-8 space-y-8">
      {/* Header */}
      <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-slate-400">
            <BookOpen className="w-3.5 h-3.5" />
            {lesson.category}
          </span>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <span
            className={`px-2 py-0.5 rounded-full border font-medium ${difficultyStyles[lesson.difficulty]}`}
          >
            {lesson.difficulty}
          </span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Tamamlandı
            </span>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          {lesson.title}
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {lesson.summary}
        </p>
      </header>

      {/* Explanation */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Konu Anlatımı
        </h2>
        <div className="space-y-3 text-[15px] leading-7 text-slate-700 dark:text-slate-300">
          {lesson.explanation.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </section>

      {/* Syntax Box */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          T-SQL Sözdizimi (Syntax)
        </h2>
        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-900 text-slate-100 p-4 font-mono text-sm overflow-x-auto">
          <pre>{lesson.syntax}</pre>
        </div>
        {lesson.syntaxNotes.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
            {lesson.syntaxNotes.map((note, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 text-xs"
              >
                <code className="px-1.5 py-0.5 rounded bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300 font-semibold shrink-0">
                  {note.token}
                </code>
                <span className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {note.description}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Tips */}
      {lesson.tips.length > 0 && (
        <aside className="rounded-lg border-l-4 border-amber-500 bg-amber-50/80 dark:bg-amber-950/20 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-300">
            <Lightbulb className="w-4 h-4" />
            <span>Pratik İpuçları</span>
          </div>
          <ul className="list-disc list-inside text-sm text-amber-900/90 dark:text-amber-200/90 space-y-1">
            {lesson.tips.map((tip, idx) => (
              <li key={idx}>{tip}</li>
            ))}
          </ul>
        </aside>
      )}

      {/* Examples */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Gerçekçi Örnekler
        </h2>
        <div className="space-y-5">
          {lesson.examples.map((ex) => (
            <div key={ex.id} className="space-y-2">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  {ex.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {ex.description}
                </p>
              </div>
              <SqlSnippet
                code={ex.sql}
                title="Örnek T-SQL"
                onTryInEditor={onTryInPlayground}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Exercise */}
      <section className="rounded-xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Kendini Test Et: Pratik Görev
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sorguyu yazın ve canlı veritabanı üzerinde doğrulayın.
              </p>
            </div>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              <Award className="w-4 h-4" />
              Bu görev tamamlandı
            </span>
          )}
        </div>

        <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-800 dark:text-slate-200">
          {lesson.exercise.prompt}
        </div>

        <SqlCodeEditor
          value={exerciseSql}
          onChange={setExerciseSql}
          onRun={handleVerify}
          isDark={isDark}
          height="140px"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleVerify}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Görevi Doğrula</span>
            </button>
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>{showHint ? 'İpucunu Gizle' : 'İpucu Göster'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSolution((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showSolution ? 'Çözümü Gizle' : 'Çözümü Göster'}</span>
            </button>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Kısayol: Ctrl + Enter
          </span>
        </div>

        {showHint && (
          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-xs text-amber-900 dark:text-amber-200 font-mono">
            İpucu: {lesson.exercise.hint}
          </div>
        )}

        {showSolution && (
          <div className="p-3 rounded-lg bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Örnek Çözüm:
              </span>
              <button
                type="button"
                onClick={() => setExerciseSql(lesson.exercise.solutionSql)}
                className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline cursor-pointer"
              >
                Editöre Aktar
              </button>
            </div>
            <pre className="text-xs font-mono text-slate-800 dark:text-slate-200 overflow-x-auto">
              {lesson.exercise.solutionSql}
            </pre>
          </div>
        )}

        {verifyState?.checked && (
          <div className="space-y-3 pt-2">
            <div
              className={`p-3.5 rounded-lg border text-sm font-medium flex items-center gap-2.5 ${
                verifyState.passed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300'
                  : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300'
              }`}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{verifyState.feedback}</span>
            </div>
            {verifyState.result && <ResultTable response={verifyState.result} />}
          </div>
        )}
      </section>

      {/* Prev / Next Navigation */}
      <footer className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          disabled={!hasPrev}
          onClick={() => onNavigateLesson('prev')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Önceki Konu</span>
        </button>
        <button
          type="button"
          disabled={!hasNext}
          onClick={() => onNavigateLesson('next')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 disabled:opacity-40 disabled:pointer-events-none transition-opacity cursor-pointer"
        >
          <span>Sonraki Konu</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </footer>
    </article>
  );
};
