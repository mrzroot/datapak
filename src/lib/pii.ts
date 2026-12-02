import type { DataTable, PiiFinding, PiiMatchKind } from '../types';
import { convertDigits } from './cleaner';

const RE_SHEBA = /\bIR\d{24}\b/gi;
const RE_CARD = /\b(?:\d[ -]?){16}\b/g;
const RE_MOBILE = /\b09\d{9}\b/g;
const RE_NATIONAL_ID = /\b\d{10}\b/g;
const RE_EMAIL = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;

export function isValidIranNationalId(raw: string): boolean {
  const code = convertDigits(raw.trim(), 'latin');
  if (!/^\d{10}$/.test(code)) return false;
  if (/^(\d)\1{9}$/.test(code)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(code[i]) * (10 - i);
  }
  const rem = sum % 11;
  const check = Number(code[9]);
  return rem < 2 ? check === rem : check === 11 - rem;
}

export function isValidLuhnCard(raw: string): boolean {
  const digits = convertDigits(raw, 'latin').replace(/[^0-9]/g, '');
  if (digits.length !== 16) return false;
  let sum = 0;
  for (let i = 0; i < 16; i++) {
    let d = Number(digits[15 - i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
  }
  return sum % 10 === 0;
}

function scanCell(raw: string): Record<PiiMatchKind, string[]> {
  const val = convertDigits(raw, 'latin');
  const sheba = val.match(RE_SHEBA) ?? [];
  const card = (val.match(RE_CARD) ?? []).filter((m) => isValidLuhnCard(m));
  const mobile = val.match(RE_MOBILE) ?? [];
  const national_id = (val.match(RE_NATIONAL_ID) ?? []).filter((m) => isValidIranNationalId(m));
  const email = val.match(RE_EMAIL) ?? [];
  return { national_id, sheba, bank_card: card, iran_mobile: mobile, email };
}

export function detectPiiInTable(table: DataTable): PiiFinding[] {
  const counts: Record<PiiMatchKind, number> = {
    national_id: 0,
    sheba: 0,
    bank_card: 0,
    iran_mobile: 0,
    email: 0,
  };
  const samples: Record<PiiMatchKind, Set<string>> = {
    national_id: new Set(),
    sheba: new Set(),
    bank_card: new Set(),
    iran_mobile: new Set(),
    email: new Set(),
  };

  for (const row of table.rows) {
    for (const col of table.columns) {
      const found = scanCell(row[col] ?? '');
      (Object.keys(found) as PiiMatchKind[]).forEach((k) => {
        counts[k] += found[k].length;
        for (const s of found[k]) {
          if (samples[k].size < 3) samples[k].add(s);
        }
      });
    }
  }

  return (Object.keys(counts) as PiiMatchKind[]).map((kind) => ({
    kind,
    count: counts[kind],
    samples: Array.from(samples[kind]),
  }));
}

export function redactTextPii(
  raw: string,
  kinds: PiiMatchKind[],
  mode: 'mask' | 'remove' = 'mask',
): { text: string; replacements: number } {
  let text = convertDigits(raw, 'latin');
  let replacements = 0;
  const keepSet = new Set(kinds);

  const maskValue = (val: string, kind: PiiMatchKind): string => {
    replacements++;
    if (mode === 'remove') return `[REDACTED:${kind.toUpperCase()}]`;
    const clean = val.trim();
    if (clean.length <= 6) return '***';
    return `${clean.slice(0, 3)}***${clean.slice(-3)}`;
  };

  if (keepSet.has('sheba')) {
    text = text.replace(RE_SHEBA, (m) => maskValue(m, 'sheba'));
  }
  if (keepSet.has('bank_card')) {
    text = text.replace(RE_CARD, (m) => (isValidLuhnCard(m) ? maskValue(m, 'bank_card') : m));
  }
  if (keepSet.has('iran_mobile')) {
    text = text.replace(RE_MOBILE, (m) => maskValue(m, 'iran_mobile'));
  }
  if (keepSet.has('national_id')) {
    text = text.replace(RE_NATIONAL_ID, (m) => (isValidIranNationalId(m) ? maskValue(m, 'national_id') : m));
  }
  if (keepSet.has('email')) {
    text = text.replace(RE_EMAIL, (m) => maskValue(m, 'email'));
  }

  return { text, replacements };
}

export function redactTablePii(
  table: DataTable,
  kinds: PiiMatchKind[],
  mode: 'mask' | 'remove' = 'mask',
): { table: DataTable; redactedCount: number } {
  let redactedCount = 0;
  const rows = table.rows.map((row) => {
    const next: Record<string, string> = {};
    for (const col of table.columns) {
      const res = redactTextPii(row[col] ?? '', kinds, mode);
      next[col] = res.text;
      redactedCount += res.replacements;
    }
    return next;
  });
  return { table: { columns: table.columns, rows }, redactedCount };
}
