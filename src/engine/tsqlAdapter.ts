export interface StoredProcedureDef {
  name: string;
  params: { name: string; type: string; defaultValue?: string }[];
  body: string;
}

/**
 * Translates common T-SQL syntax constructs into SQLite-compatible SQL
 * while preserving original query semantics.
 */
export function transpileTSQL(rawSql: string): {
  sql: string;
  printMessages: string[];
} {
  const printMessages: string[] = [];
  let sql = rawSql.trim();

  // Remove single-line /* ... */ or -- comments only when parsing keywords, keep intact for execution
  // Replace N'...' Unicode string literals with '...'
  sql = sql.replace(/\bN'((?:[^']|'')*)'/g, "'$1'");

  // Handle PRINT '...' statements by extracting them
  sql = sql.replace(/^\s*PRINT\s+'((?:[^']|'')*)'\s*;?\s*$/gim, (_m, msg: string) => {
    printMessages.push(msg.replace(/''/g, "'"));
    return '';
  });

  // Remove USE [db] or USE db statements
  sql = sql.replace(/^\s*USE\s+\[?[\w-]+\]?\s*;?\s*$/gim, '');

  // Replace GO batch separators with semicolons
  sql = sql.replace(/^\s*GO\s*$/gim, ';');

  // T-SQL IDENTITY(1,1) -> SQLite AUTOINCREMENT
  sql = sql.replace(
    /\b(INT|INTEGER|BIGINT)\s+IDENTITY\s*\(\s*\d+\s*,\s*\d+\s*\)\s+PRIMARY\s+KEY\b/gi,
    'INTEGER PRIMARY KEY AUTOINCREMENT'
  );
  sql = sql.replace(
    /\b(INT|INTEGER|BIGINT)\s+PRIMARY\s+KEY\s+IDENTITY\s*\(\s*\d+\s*,\s*\d+\s*\)/gi,
    'INTEGER PRIMARY KEY AUTOINCREMENT'
  );

  // CREATE OR ALTER VIEW -> DROP VIEW IF EXISTS + CREATE VIEW
  sql = sql.replace(
    /\bCREATE\s+OR\s+ALTER\s+VIEW\s+(\[?[\w]+\]?)/gi,
    'DROP VIEW IF EXISTS $1; CREATE VIEW $1'
  );

  // T-SQL scalar functions -> SQLite equivalents
  sql = sql.replace(/\bGETDATE\s*\(\s*\)/gi, 'CURRENT_TIMESTAMP');
  sql = sql.replace(/\bSYSDATETIME\s*\(\s*\)/gi, 'CURRENT_TIMESTAMP');
  sql = sql.replace(/\bLEN\s*\(/gi, 'LENGTH(');
  sql = sql.replace(/\bISNULL\s*\(/gi, 'IFNULL(');
  sql = sql.replace(/\bSUBSTRING\s*\(/gi, 'SUBSTR(');

  // CHARINDEX(sub, str) -> INSTR(str, sub)
  sql = sql.replace(
    /\bCHARINDEX\s*\(\s*([^,()]+)\s*,\s*([^,()]+)\s*\)/gi,
    'INSTR($2, $1)'
  );

  // YEAR(col), MONTH(col), DAY(col)
  sql = sql.replace(
    /\bYEAR\s*\(\s*([^()]+)\s*\)/gi,
    "CAST(strftime('%Y', $1) AS INTEGER)"
  );
  sql = sql.replace(
    /\bMONTH\s*\(\s*([^()]+)\s*\)/gi,
    "CAST(strftime('%m', $1) AS INTEGER)"
  );
  sql = sql.replace(
    /\bDAY\s*\(\s*([^()]+)\s*\)/gi,
    "CAST(strftime('%d', $1) AS INTEGER)"
  );

  // Handle SELECT [DISTINCT] TOP N ... -> SELECT [DISTINCT] ... LIMIT N per statement
  sql = convertTopToLimit(sql);

  return { sql: sql.trim(), printMessages };
}

/**
 * Converts `SELECT [DISTINCT] TOP (N)` or `SELECT [DISTINCT] TOP N`
 * to SQLite `LIMIT N` at the end of each statement.
 */
function convertTopToLimit(sql: string): string {
  const statements = splitSqlStatements(sql);
  return statements
    .map((stmt) => {
      const topRegex = /^(\s*SELECT\s+(?:DISTINCT\s+)?)TOP\s*\(?\s*(\d+)\s*\)?\s+/i;
      const match = stmt.match(topRegex);
      if (!match) return stmt;

      const limitVal = match[2];
      let converted = stmt.replace(topRegex, '$1');
      if (!/\bLIMIT\s+\d+/i.test(converted)) {
        converted = `${converted.trim()} LIMIT ${limitVal}`;
      }
      return converted;
    })
    .join(';\n');
}

/**
 * Splits a SQL script into top-level statements respecting quotes and BEGIN...END blocks.
 */
export function splitSqlStatements(sql: string): string[] {
  const statements: string[] = [];
  let current = '';
  let inSingleQuote = false;
  let inDoubleQuote = false;
  let beginDepth = 0;

  const upper = sql.toUpperCase();
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const prev = i > 0 ? sql[i - 1] : '';

    if (ch === "'" && !inDoubleQuote) {
      if (inSingleQuote && sql[i + 1] === "'") {
        current += "''";
        i++;
        continue;
      }
      inSingleQuote = !inSingleQuote;
      current += ch;
      continue;
    }

    if (ch === '"' && !inSingleQuote) {
      if (prev !== '\\') {
        inDoubleQuote = !inDoubleQuote;
      }
      current += ch;
      continue;
    }

    if (!inSingleQuote && !inDoubleQuote) {
      // Track BEGIN ... END blocks for triggers/procedures
      if (
        (i === 0 || /\W/.test(prev)) &&
        upper.slice(i, i + 5) === 'BEGIN' &&
        (i + 5 >= sql.length || /\W/.test(sql[i + 5]))
      ) {
        beginDepth++;
      } else if (
        (i === 0 || /\W/.test(prev)) &&
        upper.slice(i, i + 3) === 'END' &&
        (i + 3 >= sql.length || /\W/.test(sql[i + 3]))
      ) {
        if (beginDepth > 0) beginDepth--;
      }

      if (ch === ';' && beginDepth === 0) {
        const trimmed = current.trim();
        if (trimmed) statements.push(trimmed);
        current = '';
        continue;
      }
    }

    current += ch;
  }

  const tail = current.trim();
  if (tail) statements.push(tail);
  return statements;
}

/**
 * Parses `CREATE [OR ALTER] PROCEDURE <name> [params] AS [BEGIN] <body> [END]`
 */
export function parseCreateProcedure(stmt: string): StoredProcedureDef | null {
  const regex =
    /^\s*CREATE\s+(?:OR\s+ALTER\s+)?PROC(?:EDURE)?\s+\[?([\w.]+)\]?\s*([\s\S]*?)\bAS\b\s*([\s\S]+)$/i;
  const match = stmt.match(regex);
  if (!match) return null;

  const name = match[1].replace(/^dbo\./i, '');
  const paramStr = match[2].trim();
  let body = match[3].trim();

  // Strip outer BEGIN ... END if present
  const beginEndMatch = body.match(/^\s*BEGIN\b([\s\S]*)\bEND\s*;?\s*$/i);
  if (beginEndMatch) {
    body = beginEndMatch[1].trim();
  }

  const params: StoredProcedureDef['params'] = [];
  if (paramStr) {
    const rawParams = paramStr.split(',');
    for (const rp of rawParams) {
      const pm = rp
        .trim()
        .match(/^(@\w+)\s+([\w().,]+)(?:\s*=\s*(.+))?$/i);
      if (pm) {
        params.push({
          name: pm[1],
          type: pm[2],
          defaultValue: pm[3]?.trim(),
        });
      }
    }
  }

  return { name, params, body };
}

/**
 * Parses `EXEC[UTE] <name> [args]`
 */
export function parseExecProcedure(
  stmt: string
): { name: string; args: string[] } | null {
  const match = stmt.match(
    /^\s*EXEC(?:UTE)?\s+\[?([\w.]+)\]?(?:\s+([\s\S]+))?$/i
  );
  if (!match) return null;

  const name = match[1].replace(/^dbo\./i, '');
  const argsRaw = match[2]?.trim() || '';
  const args = argsRaw
    ? argsRaw.split(',').map((a) => a.trim()).filter(Boolean)
    : [];
  return { name, args };
}

/**
 * Translates low-level SQLite error messages into clear Turkish T-SQL guidance.
 */
export function translateSqlError(rawError: string): string {
  const msg = rawError.trim();

  const noTable = msg.match(/no such table:\s*(.+)/i);
  if (noTable) {
    return `Tablo bulunamadı: "${noTable[1]}". Tablo adını kontrol edin veya sol/üstteki Şema Gezgini'nden mevcut tabloları inceleyin.`;
  }

  const noCol = msg.match(/no such column:\s*(.+)/i);
  if (noCol) {
    return `Sütun bulunamadı: "${noCol[1]}". Yazdığınız sütun adının ilgili tabloda bulunduğundan emin olun.`;
  }

  const syntaxErr = msg.match(/near\s+"([^"]+)":\s*syntax error/i);
  if (syntaxErr) {
    return `Sözdizimi hatası (Syntax Error): "${syntaxErr[1]}" ifadesi yakınında yazım hatası var. Anahtar kelimeleri, virgülleri ve parantezleri kontrol edin.`;
  }

  if (/UNIQUE constraint failed/i.test(msg)) {
    return `Benzersizlik kısıtlaması (PRIMARY KEY / UNIQUE) hatası: Aynı anahtar değerine sahip bir kayıt zaten mevcut.`;
  }

  if (/NOT NULL constraint failed/i.test(msg)) {
    return `Boş geçilemez (NOT NULL) hatası: Zorunlu bir sütuna NULL veya eksik değer gönderildi.`;
  }

  if (/FOREIGN KEY constraint failed/i.test(msg)) {
    return `İlişkisel bütünlük (FOREIGN KEY) hatası: Referans verilen ID değeri ilişkili tabloda bulunamadı.`;
  }

  if (/ambiguous column name:\s*(.+)/i.test(msg)) {
    const col = msg.match(/ambiguous column name:\s*(.+)/i)?.[1];
    return `Belirsiz sütun adı: "${col}". JOIN sorgularında aynı isimdeki sütunları tablo takma adıyla (ör. m.${col}) belirtin.`;
  }

  if (/table .+ already exists/i.test(msg)) {
    return `Tablo zaten mevcut. Yeni bir isim seçin veya önce "DROP TABLE" ile kaldırın.`;
  }

  return `SQL Çalıştırma Hatası: ${msg}`;
}
