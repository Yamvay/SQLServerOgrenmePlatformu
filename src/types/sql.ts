export interface ColumnInfo {
  name: string;
  type: string;
  notnull: boolean;
  pk: boolean;
}

export interface TableInfo {
  name: string;
  kind: 'table' | 'view';
  columns: ColumnInfo[];
  rowCount: number;
  isGenerated?: boolean;
}

export interface QueryResultSet {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
}

export interface ExecutionResponse {
  success: boolean;
  results: QueryResultSet[];
  messages: string[];
  error?: string;
  executionTimeMs: number;
  affectedRows?: number;
  adaptedSql?: string;
}

export interface QueryHistoryItem {
  id: string;
  sql: string;
  timestamp: string;
  success: boolean;
  rowCount?: number;
  executionTimeMs: number;
  error?: string;
}

export type DifficultyLevel = 'Başlangıç' | 'Orta' | 'İleri';

export type CurriculumCategory =
  | 'Temeller'
  | 'İlişkisel Yapılar'
  | 'İleri T-SQL';

export interface CodeExample {
  id: string;
  title: string;
  description: string;
  sql: string;
}

export interface LessonExercise {
  prompt: string;
  hint: string;
  starterSql: string;
  solutionSql: string;
  /**
   * Validation mode:
   * - 'result_match': compares the last SELECT result set (columns/rows) against solutionSql
   * - 'row_count': checks minimum/exact row count and optional required columns
   * - 'ddl_or_exec': verifies query executes without error and matches expected keyword/object
   */
  validationType: 'result_match' | 'ddl_or_exec';
  mustContainKeywords?: string[];
}

export interface Lesson {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: CurriculumCategory;
  difficulty: DifficultyLevel;
  summary: string;
  explanation: string[];
  syntax: string;
  syntaxNotes: { token: string; description: string }[];
  tips: string[];
  examples: CodeExample[];
  exercise: LessonExercise;
}

export type GeneratorTheme = 'karma' | 'eticaret' | 'personel' | 'musteri';

export interface GeneratorConfig {
  numericCount: number;
  textCount: number;
  tableName: string;
  rowCount: number;
  theme: GeneratorTheme;
}

export interface GeneratedTableResult {
  tableName: string;
  createSql: string;
  insertSql: string;
  fullSql: string;
  columns: { name: string; sqlServerType: string; kind: 'numeric' | 'text' }[];
  previewRows: Record<string, string | number>[];
}
