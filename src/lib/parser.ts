import type { DataTable } from '../types';

/**
 * RFC 4180-compatible CSV parser supporting quoted fields, escaped quotes (""),
 * CRLF/LF newlines, and UTF-8 BOM stripping.
 */
export function parseCsv(rawText: string): DataTable {
  const text = rawText.replace(/^\uFEFF/, '');
  const records: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      records.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      records.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    records.push(row);
  }

  const nonBlank = records.filter((r) => !(r.length === 1 && r[0] === ''));
  if (!nonBlank.length) {
    return { columns: [], rows: [] };
  }

  const columns = nonBlank[0].map((c, idx) => c.trim() || `col_${idx + 1}`);
  const rows = nonBlank.slice(1).map((vals) => {
    const obj: Record<string, string> = {};
    columns.forEach((col, idx) => {
      obj[col] = vals[idx] ?? '';
    });
    return obj;
  });

  return { columns, rows };
}

function escapeCsvCell(val: string): string {
  if (/[",\r\n]/.test(val)) {
    return `"${val.replace(/"/g, '""')}"`;
  }
  return val;
}

export function toCsv(table: DataTable): string {
  if (!table.columns.length) return '';
  const head = table.columns.map(escapeCsvCell).join(',');
  const body = table.rows.map((r) =>
    table.columns.map((c) => escapeCsvCell(r[c] ?? '')).join(','),
  );
  return [head, ...body].join('\n');
}

export function parseJsonDataset(rawText: string): DataTable {
  const parsed: unknown = JSON.parse(rawText);
  if (!Array.isArray(parsed)) {
    throw new Error('JSON dataset must be an array of objects');
  }
  const colSet = new Set<string>();
  const rows: Record<string, string>[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      throw new Error('Every element in JSON array must be an object');
    }
    const obj = item as Record<string, unknown>;
    Object.keys(obj).forEach((k) => colSet.add(k));
  }
  const columns = Array.from(colSet);
  for (const item of parsed) {
    const obj = item as Record<string, unknown>;
    const row: Record<string, string> = {};
    columns.forEach((c) => {
      const v = obj[c];
      row[c] = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
    });
    rows.push(row);
  }
  return { columns, rows };
}

export function toJsonDataset(table: DataTable): string {
  return JSON.stringify(table.rows, null, 2);
}
