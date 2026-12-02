import type { ColumnProfile, DataTable } from '../types';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function convertDigits(text: string, mode: 'latin' | 'persian'): string {
  let out = text;
  if (mode === 'latin') {
    for (let i = 0; i < 10; i++) {
      out = out.replaceAll(PERSIAN_DIGITS[i], String(i)).replaceAll(ARABIC_DIGITS[i], String(i));
    }
  } else {
    for (let i = 0; i < 10; i++) {
      out = out.replaceAll(ARABIC_DIGITS[i], PERSIAN_DIGITS[i]).replaceAll(String(i), PERSIAN_DIGITS[i]);
    }
  }
  return out;
}

export function normalizePersianText(text: string, digitMode: 'latin' | 'persian'): string {
  const normalized = text
    .replaceAll('ي', 'ی')
    .replaceAll('ك', 'ک')
    .replaceAll('ة', 'ه')
    .replace(/\u200c{2,}/g, '\u200c')
    .replace(/\s+/g, ' ')
    .trim();
  return convertDigits(normalized, digitMode);
}

export function trimAllCells(table: DataTable): DataTable {
  return {
    columns: table.columns,
    rows: table.rows.map((row) => {
      const next: Record<string, string> = {};
      for (const col of table.columns) {
        next[col] = (row[col] ?? '').trim();
      }
      return next;
    }),
  };
}

export function removeEmptyRows(table: DataTable): { table: DataTable; removedCount: number } {
  const kept = table.rows.filter((row) => table.columns.some((c) => (row[c] ?? '').trim() !== ''));
  return {
    table: { columns: table.columns, rows: kept },
    removedCount: table.rows.length - kept.length,
  };
}

export function deduplicateRows(
  table: DataTable,
  keyColumn?: string,
): { table: DataTable; removedCount: number } {
  const seen = new Set<string>();
  const kept: Record<string, string>[] = [];
  for (const row of table.rows) {
    const key = keyColumn
      ? (row[keyColumn] ?? '').trim()
      : JSON.stringify(table.columns.map((c) => row[c] ?? ''));
    if (seen.has(key)) continue;
    seen.add(key);
    kept.push(row);
  }
  return {
    table: { columns: table.columns, rows: kept },
    removedCount: table.rows.length - kept.length,
  };
}

export function normalizePersianTable(
  table: DataTable,
  digitMode: 'latin' | 'persian' = 'latin',
): DataTable {
  return {
    columns: table.columns,
    rows: table.rows.map((row) => {
      const next: Record<string, string> = {};
      for (const col of table.columns) {
        next[col] = normalizePersianText(row[col] ?? '', digitMode);
      }
      return next;
    }),
  };
}

export function profileColumns(table: DataTable): ColumnProfile[] {
  return table.columns.map((col) => {
    let nonEmpty = 0;
    let missing = 0;
    const freq = new Map<string, number>();
    const nums: number[] = [];
    let allNumeric = true;

    for (const row of table.rows) {
      const raw = (row[col] ?? '').trim();
      if (!raw) {
        missing++;
        continue;
      }
      nonEmpty++;
      freq.set(raw, (freq.get(raw) ?? 0) + 1);
      const latin = convertDigits(raw, 'latin').replace(/,/g, '');
      const num = Number(latin);
      if (latin !== '' && !Number.isNaN(num) && Number.isFinite(num)) {
        nums.push(num);
      } else {
        allNumeric = false;
      }
    }

    const inferredType: 'number' | 'text' = nonEmpty > 0 && allNumeric ? 'number' : 'text';
    const topValues = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([value, count]) => ({ value, count }));

    if (inferredType === 'number' && nums.length > 0) {
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      const avg = Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2));
      return { name: col, nonEmpty, missing, unique: freq.size, inferredType, min, max, avg, topValues };
    }

    return { name: col, nonEmpty, missing, unique: freq.size, inferredType, topValues };
  });
}
