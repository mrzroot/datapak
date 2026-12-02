import { create } from 'zustand';
import { readLanguage, readTheme, saveLanguage, saveTheme } from '../lib/preferences';
import {
  deduplicateRows,
  normalizePersianTable,
  removeEmptyRows,
  trimAllCells,
} from '../lib/cleaner';
import { DEMO_DIRTY_CSV } from '../lib/demoData';
import { parseCsv, parseJsonDataset } from '../lib/parser';
import { redactTablePii } from '../lib/pii';
import type { DataTable, Lang, PiiMatchKind, ThemeMode } from '../types';

export interface ActionNotice {
  key: 'trimmed' | 'removed_empty' | 'deduped' | 'normalized_persian' | 'redacted';
  count?: number;
}

export function formatActionNotice(notice: ActionNotice | null, lang: Lang): string {
  if (!notice) return '';
  const n = notice.count ?? 0;
  switch (notice.key) {
    case 'trimmed':
      return lang === 'fa' ? 'فاصله‌های اضافه همه سلول‌ها حذف شد.' : 'Trimmed whitespace in all cells.';
    case 'removed_empty':
      return lang === 'fa' ? `${n} ردیف خالی حذف شد.` : `Removed ${n} empty rows.`;
    case 'deduped':
      return lang === 'fa' ? `${n} ردیف تکراری حذف شد.` : `Removed ${n} duplicate rows.`;
    case 'normalized_persian':
      return lang === 'fa'
        ? 'حروف عربی (ي/ك) به فارسی و ارقام استاندارد شدند.'
        : 'Normalized Persian letters (ي/ك → ی/ک) and digits.';
    case 'redacted':
      return lang === 'fa'
        ? `${n} مورد داده حساس با موفقیت سانسور شد.`
        : `Redacted ${n} sensitive matches.`;
  }
}

export interface DataState {
  lang: Lang;
  theme: ThemeMode;
  table: DataTable;
  history: DataTable[];
  fileName: string;
  isDemoData: boolean;
  lastAction: ActionNotice | null;
  setLang: (lang: Lang) => void;
  setTheme: (theme: ThemeMode) => void;
  loadCsvText: (text: string, name?: string) => void;
  loadJsonText: (text: string, name?: string) => void;
  loadDemoDataset: () => void;
  applyTrim: () => void;
  applyRemoveEmpty: () => void;
  applyDedupe: (keyColumn?: string) => void;
  applyNormalizePersian: (digitMode: 'latin' | 'persian') => void;
  applyRedactPii: (kinds: PiiMatchKind[], mode: 'mask' | 'remove') => void;
  undo: () => void;
  clearDataset: () => void;
}

const EMPTY_TABLE: DataTable = { columns: [], rows: [] };

export const useDataStore = create<DataState>((set, get) => ({
  lang: readLanguage(),
  theme: readTheme(),
  table: EMPTY_TABLE,
  history: [],
  fileName: '',
  isDemoData: false,
  lastAction: null,

  setLang: (lang) => {
    saveLanguage(lang);
    set({ lang });
  },
  setTheme: (theme) => {
    saveTheme(theme);
    set({ theme });
  },

  loadCsvText: (text, name = 'dataset.csv') => {
    const table = parseCsv(text);
    set({ table, history: [], fileName: name, isDemoData: false, lastAction: null });
  },

  loadJsonText: (text, name = 'dataset.json') => {
    const table = parseJsonDataset(text);
    set({ table, history: [], fileName: name, isDemoData: false, lastAction: null });
  },

  loadDemoDataset: () => {
    const table = parseCsv(DEMO_DIRTY_CSV);
    set({
      table,
      history: [],
      fileName: 'demo-dirty-customers.csv',
      isDemoData: true,
      lastAction: null,
    });
  },

  applyTrim: () => {
    const { table, history } = get();
    set({
      history: [...history.slice(-15), table],
      table: trimAllCells(table),
      lastAction: { key: 'trimmed' },
    });
  },

  applyRemoveEmpty: () => {
    const { table, history } = get();
    const res = removeEmptyRows(table);
    set({
      history: [...history.slice(-15), table],
      table: res.table,
      lastAction: { key: 'removed_empty', count: res.removedCount },
    });
  },

  applyDedupe: (keyColumn) => {
    const { table, history } = get();
    const res = deduplicateRows(table, keyColumn);
    set({
      history: [...history.slice(-15), table],
      table: res.table,
      lastAction: { key: 'deduped', count: res.removedCount },
    });
  },

  applyNormalizePersian: (digitMode) => {
    const { table, history } = get();
    set({
      history: [...history.slice(-15), table],
      table: normalizePersianTable(table, digitMode),
      lastAction: { key: 'normalized_persian' },
    });
  },

  applyRedactPii: (kinds, mode) => {
    const { table, history } = get();
    const res = redactTablePii(table, kinds, mode);
    set({
      history: [...history.slice(-15), table],
      table: res.table,
      lastAction: { key: 'redacted', count: res.redactedCount },
    });
  },

  undo: () => {
    const { history } = get();
    if (!history.length) return;
    const prev = history[history.length - 1];
    set({ table: prev, history: history.slice(0, -1), lastAction: null });
  },

  clearDataset: () =>
    set({ table: EMPTY_TABLE, history: [], fileName: '', isDemoData: false, lastAction: null }),
}));
