import { describe, expect, it } from 'vitest';
import {
  deduplicateRows,
  normalizePersianTable,
  profileColumns,
  removeEmptyRows,
  trimAllCells,
} from '../src/lib/cleaner';
import { DEMO_DIRTY_CSV } from '../src/lib/demoData';
import { compareTables } from '../src/lib/diff';
import { parseCsv, parseJsonDataset, toCsv } from '../src/lib/parser';
import {
  detectPiiInTable,
  isValidIranNationalId,
  isValidLuhnCard,
  redactTablePii,
} from '../src/lib/pii';

describe('datapak CSV/JSON parser and serializer', () => {
  it('parses quoted CSV fields with embedded commas and roundtrips', () => {
    const csv = 'name,note\n"Ali, Reza","Hello ""World"""\nSara,Ok';
    const parsed = parseCsv(csv);
    expect(parsed.columns).toEqual(['name', 'note']);
    expect(parsed.rows[0]).toEqual({ name: 'Ali, Reza', note: 'Hello "World"' });
    expect(parseCsv(toCsv(parsed)).rows).toEqual(parsed.rows);
  });

  it('parses JSON array datasets cleanly', () => {
    const t = parseJsonDataset('[{"id":1,"city":"Tehran"},{"id":2}]');
    expect(t.columns).toEqual(['id', 'city']);
    expect(t.rows[1]).toEqual({ id: '2', city: '' });
  });
});

describe('datapak cleaning and Persian normalization', () => {
  it('trims, removes empty rows, deduplicates, and normalizes Persian letters/digits', () => {
    const raw = parseCsv(DEMO_DIRTY_CSV);
    expect(raw.rows).toHaveLength(6);

    const trimmed = trimAllCells(raw);
    const noEmpty = removeEmptyRows(trimmed);
    expect(noEmpty.removedCount).toBe(1);

    const deduped = deduplicateRows(noEmpty.table);
    expect(deduped.removedCount).toBe(1);

    const norm = normalizePersianTable(deduped.table, 'latin');
    expect(norm.rows[0].customer_name).toBe('علی رضایی');
    expect(norm.rows[0].mobile).toBe('09123456789');
  });

  it('profiles numeric and text columns', () => {
    const table = parseCsv('city,amount\nTehran,100\nTehran,200\nMashhad,300');
    const profiles = profileColumns(table);
    expect(profiles[0].inferredType).toBe('text');
    expect(profiles[0].topValues[0]).toEqual({ value: 'Tehran', count: 2 });
    expect(profiles[1].inferredType).toBe('number');
    expect(profiles[1].avg).toBe(200);
  });
});

describe('datapak Iranian PII detection, redaction, and diffing', () => {
  it('verifies Iranian National ID mod-11 and Luhn bank cards', () => {
    expect(isValidIranNationalId('0499370899')).toBe(true);
    expect(isValidIranNationalId('1111111111')).toBe(false);
    expect(isValidIranNationalId('0499370890')).toBe(false);
    expect(isValidLuhnCard('4532015112830366')).toBe(true);
    expect(isValidLuhnCard('4532015112830360')).toBe(false);
  });

  it('detects and redacts sensitive fields in table', () => {
    const table = parseCsv(DEMO_DIRTY_CSV);
    const findings = detectPiiInTable(table);
    const mobileFinding = findings.find((f) => f.kind === 'iran_mobile');
    const nidFinding = findings.find((f) => f.kind === 'national_id');
    expect(mobileFinding?.count).toBeGreaterThan(0);
    expect(nidFinding?.count).toBeGreaterThan(0);

    const redacted = redactTablePii(table, ['national_id', 'sheba', 'iran_mobile'], 'mask');
    expect(redacted.redactedCount).toBeGreaterThan(0);
    expect(redacted.table.rows[1].national_id).toContain('***');
    expect(redacted.table.rows[1].sheba).toContain('***');
  });

  it('diffs two CSV versions accurately', () => {
    const a = parseCsv('id,city\n1,Tehran\n2,Mashhad');
    const b = parseCsv('id,city\n1,Shiraz\n2,Mashhad\n3,Tabriz');
    const d = compareTables(a, b);
    expect(d.addedRows).toHaveLength(1);
    expect(d.removedRows).toHaveLength(0);
    expect(d.modifiedCells).toEqual([{ rowIndex: 1, column: 'city', before: 'Tehran', after: 'Shiraz' }]);
  });
});
