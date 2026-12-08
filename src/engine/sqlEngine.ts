import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import { DEFAULT_TABLE_NAMES, SEED_DATABASE_SQL } from './seedDatabase';
import {
  parseCreateProcedure,
  parseExecProcedure,
  splitSqlStatements,
  translateSqlError,
  transpileTSQL,
  type StoredProcedureDef,
} from './tsqlAdapter';
import type {
  ColumnInfo,
  ExecutionResponse,
  LessonExercise,
  QueryResultSet,
  TableInfo,
} from '../types/sql';

class SqlServerEngine {
  private SQL: SqlJsStatic | null = null;
  private db: Database | null = null;
  private procedures: Map<string, StoredProcedureDef> = new Map();
  private generatedTables: Set<string> = new Set();
  private initPromise: Promise<void> | null = null;

  async init(): Promise<void> {
    if (this.db) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      this.SQL = await initSqlJs({
        locateFile: () => './sql-wasm.wasm',
      });
      this.resetDatabase();
    })();

    return this.initPromise;
  }

  resetDatabase(): void {
    if (!this.SQL) return;
    if (this.db) {
      this.db.close();
    }
    this.db = new this.SQL.Database();
    this.db.run('PRAGMA foreign_keys = ON;');
    this.db.run(SEED_DATABASE_SQL);
    this.procedures.clear();
    this.generatedTables.clear();

    // Seed one sample stored procedure so EXEC works out of the box
    this.procedures.set('sp_YuksekFiyatliUrunler', {
      name: 'sp_YuksekFiyatliUrunler',
      params: [{ name: '@MinFiyat', type: 'DECIMAL(10,2)', defaultValue: '5000' }],
      body: 'SELECT UrunID, UrunAdi, Kategori, Fiyat, StokAdedi FROM Urunler WHERE Fiyat >= @MinFiyat ORDER BY Fiyat DESC;',
    });
  }

  registerGeneratedTable(tableName: string): void {
    this.generatedTables.add(tableName.toLowerCase());
  }

  getProcedures(): StoredProcedureDef[] {
    return Array.from(this.procedures.values());
  }

  execute(rawSql: string): ExecutionResponse {
    const start = performance.now();
    if (!this.db) {
      return {
        success: false,
        results: [],
        messages: [],
        error: 'SQL motoru henüz başlatılmadı.',
        executionTimeMs: 0,
      };
    }

    const trimmedInput = rawSql.trim();
    if (!trimmedInput) {
      return {
        success: false,
        results: [],
        messages: [],
        error: 'Çalıştırılacak bir SQL sorgusu yazın.',
        executionTimeMs: 0,
      };
    }

    // Strip pure comment-only lines to check if anything remains
    const withoutComments = trimmedInput
      .replace(/--.*$/gm, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .trim();

    if (!withoutComments) {
      return {
        success: false,
        results: [],
        messages: [],
        error: 'Sorgu yalnızca yorum satırlarından oluşuyor.',
        executionTimeMs: 0,
      };
    }

    try {
      const { sql: transpiled, printMessages } = transpileTSQL(withoutComments);
      const statements = splitSqlStatements(transpiled);
      const results: QueryResultSet[] = [];
      const messages: string[] = [...printMessages];
      let totalAffected = 0;

      for (const stmt of statements) {
        if (!stmt.trim()) continue;

        // 1. Check CREATE PROCEDURE
        const procDef = parseCreateProcedure(stmt);
        if (procDef) {
          this.procedures.set(procDef.name, procDef);
          messages.push(`Saklı yordam '${procDef.name}' başarıyla oluşturuldu.`);
          continue;
        }

        // 2. Check DROP PROCEDURE
        const dropProcMatch = stmt.match(
          /^\s*DROP\s+PROC(?:EDURE)?\s+(?:IF\s+EXISTS\s+)?\[?([\w.]+)\]?/i
        );
        if (dropProcMatch) {
          const pName = dropProcMatch[1].replace(/^dbo\./i, '');
          this.procedures.delete(pName);
          messages.push(`Saklı yordam '${pName}' silindi.`);
          continue;
        }

        // 3. Check EXEC / EXECUTE
        const execCall = parseExecProcedure(stmt);
        if (execCall) {
          const proc = Array.from(this.procedures.values()).find(
            (p) => p.name.toLowerCase() === execCall.name.toLowerCase()
          );
          if (!proc) {
            throw new Error(
              `Saklı yordam bulunamadı: "${execCall.name}". Önce CREATE PROCEDURE ile oluşturun.`
            );
          }

          let resolvedBody = proc.body;
          proc.params.forEach((param, idx) => {
            let val = param.defaultValue ?? 'NULL';
            // Check named arg (@Param = value)
            const namedArg = execCall.args.find((a) =>
              new RegExp(`^${param.name}\\s*=`, 'i').test(a)
            );
            if (namedArg) {
              val = namedArg.split('=').slice(1).join('=').trim();
            } else if (execCall.args[idx] !== undefined && !execCall.args[idx].includes('=')) {
              val = execCall.args[idx];
            }
            const paramRegex = new RegExp(param.name.replace('@', '\\@') + '\\b', 'gi');
            resolvedBody = resolvedBody.replace(paramRegex, val);
          });

          const subRes = this.execute(resolvedBody);
          if (!subRes.success) {
            throw new Error(subRes.error || 'Saklı yordam çalıştırılamadı.');
          }
          results.push(...subRes.results);
          messages.push(
            `Saklı yordam '${proc.name}' çalıştırıldı.`,
            ...subRes.messages
          );
          totalAffected += subRes.affectedRows ?? 0;
          continue;
        }

        // 4. Standard SQL execution via sql.js
        const execResults = this.db.exec(stmt);
        if (execResults.length > 0) {
          for (const res of execResults) {
            results.push({
              columns: res.columns,
              values: res.values,
            });
          }
        } else {
          const upper = stmt.trim().toUpperCase();
          const changes = this.db.getRowsModified();
          if (upper.startsWith('INSERT') || upper.startsWith('UPDATE') || upper.startsWith('DELETE')) {
            totalAffected += changes;
            messages.push(`(${changes} satır etkilendi)`);
          } else if (upper.startsWith('CREATE TABLE')) {
            messages.push('Tablo başarıyla oluşturuldu.');
          } else if (upper.startsWith('CREATE VIEW')) {
            messages.push('Görünüm (View) başarıyla oluşturuldu.');
          } else if (upper.startsWith('CREATE INDEX') || upper.startsWith('CREATE UNIQUE INDEX')) {
            messages.push('İndeks başarıyla oluşturuldu.');
          } else if (upper.startsWith('CREATE TRIGGER')) {
            messages.push('Tetikleyici (Trigger) başarıyla oluşturuldu.');
          } else if (upper.startsWith('DROP')) {
            messages.push('Nesne başarıyla silindi.');
          } else if (upper.startsWith('ALTER')) {
            messages.push('Tablo yapısı başarıyla güncellendi.');
          } else {
            messages.push('Komut başarıyla çalıştırıldı.');
          }
        }
      }

      const executionTimeMs = Math.round((performance.now() - start) * 100) / 100;
      return {
        success: true,
        results,
        messages,
        executionTimeMs,
        affectedRows: totalAffected,
        adaptedSql: transpiled,
      };
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : String(err);
      const executionTimeMs = Math.round((performance.now() - start) * 100) / 100;
      return {
        success: false,
        results: [],
        messages: [],
        error: rawMsg.startsWith('Saklı yordam') ? rawMsg : translateSqlError(rawMsg),
        executionTimeMs,
      };
    }
  }

  getSchema(): TableInfo[] {
    if (!this.db) return [];

    const objectsRes = this.db.exec(
      `SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') AND name NOT LIKE 'sqlite_%' ORDER BY type ASC, name ASC;`
    );

    if (objectsRes.length === 0) return [];

    const tables: TableInfo[] = [];
    for (const row of objectsRes[0].values) {
      const name = String(row[0]);
      const kind = row[1] === 'view' ? 'view' : 'table';

      const pragmaRes = this.db.exec(`PRAGMA table_info("${name}");`);
      const columns: ColumnInfo[] =
        pragmaRes.length > 0
          ? pragmaRes[0].values.map((c) => ({
              name: String(c[1]),
              type: String(c[2] || 'TEXT'),
              notnull: Boolean(c[3]),
              pk: Boolean(c[5]),
            }))
          : [];

      let rowCount = 0;
      try {
        const countRes = this.db.exec(`SELECT COUNT(*) FROM "${name}";`);
        if (countRes.length > 0) {
          rowCount = Number(countRes[0].values[0][0]) || 0;
        }
      } catch {
        rowCount = 0;
      }

      const isDefault = DEFAULT_TABLE_NAMES.some(
        (d) => d.toLowerCase() === name.toLowerCase()
      );

      tables.push({
        name,
        kind,
        columns,
        rowCount,
        isGenerated:
          this.generatedTables.has(name.toLowerCase()) || (!isDefault && kind === 'table'),
      });
    }

    return tables;
  }

  /**
   * Validates an interactive lesson exercise inside an isolated fresh database
   * snapshot so user mutations in the main Playground never break exercise checks.
   */
  verifyExercise(
    userSql: string,
    exercise: LessonExercise
  ): {
    passed: boolean;
    feedback: string;
    userResult?: ExecutionResponse;
  } {
    if (!this.SQL) {
      return { passed: false, feedback: 'SQL motoru hazır değil.' };
    }

    // Create isolated sandbox DB
    const sandbox = new SqlServerEngine();
    sandbox.SQL = this.SQL;
    sandbox.resetDatabase();

    const userRes = sandbox.execute(userSql);
    if (!userRes.success) {
      sandbox.db?.close();
      return {
        passed: false,
        feedback: userRes.error || 'Sorgunuzda hata var.',
        userResult: userRes,
      };
    }

    if (exercise.validationType === 'ddl_or_exec') {
      const upper = userSql.toUpperCase();
      const missing = (exercise.mustContainKeywords || []).filter(
        (kw) => !upper.includes(kw.toUpperCase())
      );
      sandbox.db?.close();
      if (missing.length > 0) {
        return {
          passed: false,
          feedback: `Sorgu çalıştı ancak görev gereksinimi eksik görünüyor. Beklenen yapı: ${missing.join(', ')}`,
          userResult: userRes,
        };
      }
      return {
        passed: true,
        feedback: 'Harika! Görevdeki T-SQL yapısını başarıyla oluşturdunuz ve çalıştırdınız.',
        userResult: userRes,
      };
    }

    // result_match: compare against solutionSql on a fresh sandbox
    const solSandbox = new SqlServerEngine();
    solSandbox.SQL = this.SQL;
    solSandbox.resetDatabase();
    const solRes = solSandbox.execute(exercise.solutionSql);
    solSandbox.db?.close();
    sandbox.db?.close();

    if (userRes.results.length === 0) {
      return {
        passed: false,
        feedback: 'Sorgunuz çalıştı fakat herhangi bir sonuç kümesi (SELECT) döndürmedi.',
        userResult: userRes,
      };
    }

    const uSet = userRes.results[userRes.results.length - 1];
    const sSet = solRes.results[solRes.results.length - 1];

    if (uSet.values.length !== sSet.values.length) {
      return {
        passed: false,
        feedback: `Beklenen satır sayısı ${sSet.values.length}, sizin sorgunuz ${uSet.values.length} satır döndürdü. Filtre veya gruplama koşulunu kontrol edin.`,
        userResult: userRes,
      };
    }

    if (uSet.columns.length !== sSet.columns.length) {
      return {
        passed: false,
        feedback: `Beklenen sütun sayısı ${sSet.columns.length}, sizin sorgunuz ${uSet.columns.length} sütun döndürdü.`,
        userResult: userRes,
      };
    }

    const uJson = JSON.stringify(uSet.values);
    const sJson = JSON.stringify(sSet.values);

    if (uJson !== sJson) {
      return {
        passed: false,
        feedback: 'Satır ve sütun sayısı doğru ancak dönen değerler veya sıralama beklenenle tam eşleşmiyor.',
        userResult: userRes,
      };
    }

    return {
      passed: true,
      feedback: 'Tebrikler! Sorgunuz beklenen sonuçlarla %100 eşleşti.',
      userResult: userRes,
    };
  }
}

export const sqlEngine = new SqlServerEngine();
