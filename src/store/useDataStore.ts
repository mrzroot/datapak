import { create } from 'zustand';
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

export interface DataState {
  lang: Lang;
  theme: ThemeMode;
  table: DataTable;
  history: DataTable[];
  fileName: string;
  isDemoData: boolean;
  lastActionSummary: string;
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
  lang: 'fa',
  theme: 'auto',
  table: EMPTY_TABLE,
  history: [],
  fileName: '',
  isDemoData: false,
  lastActionSummary: '',

  setLang: (lang) => set({ lang }),
  setTheme: (theme) => set({ theme }),

  loadCsvText: (text, name = 'dataset.csv') => {
    const table = parseCsv(text);
    set({ table, history: [], fileName: name, isDemoData: false, lastActionSummary: '' });
  },

  loadJsonText: (text, name = 'dataset.json') => {
    const table = parseJsonDataset(text);
    set({ table, history: [], fileName: name, isDemoData: false, lastActionSummary: '' });
  },

  loadDemoDataset: () => {
    const table = parseCsv(DEMO_DIRTY_CSV);
    set({
      table,
      history: [],
      fileName: 'demo-dirty-customers.csv',
      isDemoData: true,
      lastActionSummary: '',
    });
  },

  applyTrim: () => {
    const { table, history, lang } = get();
    set({
      history: [...history.slice(-15), table],
      table: trimAllCells(table),
      lastActionSummary: lang === 'fa' ? 'فاصله‌های اضافه همه سلول‌ها حذف شد.' : 'Trimmed whitespace in all cells.',
    });
  },

  applyRemoveEmpty: () => {
    const { table, history, lang } = get();
    const res = removeEmptyRows(table);
    set({
      history: [...history.slice(-15), table],
      table: res.table,
      lastActionSummary:
        lang === 'fa' ? `${res.removedCount} ردیف خالی حذف شد.` : `Removed ${res.removedCount} empty rows.`,
    });
  },

  applyDedupe: (keyColumn) => {
    const { table, history, lang } = get();
    const res = deduplicateRows(table, keyColumn);
    set({
      history: [...history.slice(-15), table],
      table: res.table,
      lastActionSummary:
        lang === 'fa' ? `${res.removedCount} ردیف تکراری حذف شد.` : `Removed ${res.removedCount} duplicate rows.`,
    });
  },

  applyNormalizePersian: (digitMode) => {
    const { table, history, lang } = get();
    set({
      history: [...history.slice(-15), table],
      table: normalizePersianTable(table, digitMode),
      lastActionSummary:
        lang === 'fa'
          ? 'حروف عربی (ي/ك) به فارسی و ارقام استاندارد شدند.'
          : 'Normalized Persian letters (ي/ك → ی/ک) and digits.',
    });
  },

  applyRedactPii: (kinds, mode) => {
    const { table, history, lang } = get();
    const res = redactTablePii(table, kinds, mode);
    set({
      history: [...history.slice(-15), table],
      table: res.table,
      lastActionSummary:
        lang === 'fa'
          ? `${res.redactedCount} مورد داده حساس با موفقیت سانسور شد.`
          : `Redacted ${res.redactedCount} sensitive matches.`,
    });
  },

  undo: () => {
    const { history } = get();
    if (!history.length) return;
    const prev = history[history.length - 1];
    set({ table: prev, history: history.slice(0, -1), lastActionSummary: '' });
  },

  clearDataset: () =>
    set({ table: EMPTY_TABLE, history: [], fileName: '', isDemoData: false, lastActionSummary: '' }),
}));
