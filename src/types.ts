export type Lang = 'fa' | 'en';
export type ThemeMode = 'auto' | 'light' | 'dark';

export interface DataTable {
  columns: string[];
  rows: Record<string, string>[];
}

export interface ColumnProfile {
  name: string;
  nonEmpty: number;
  missing: number;
  unique: number;
  inferredType: 'number' | 'text';
  min?: number;
  max?: number;
  avg?: number;
  topValues: { value: string; count: number }[];
}

export type PiiMatchKind = 'national_id' | 'sheba' | 'bank_card' | 'iran_mobile' | 'email';

export interface PiiFinding {
  kind: PiiMatchKind;
  count: number;
  samples: string[];
}

export interface DiffCellChange {
  rowIndex: number;
  column: string;
  before: string;
  after: string;
}

export interface DiffSummary {
  addedRows: Record<string, string>[];
  removedRows: Record<string, string>[];
  modifiedCells: DiffCellChange[];
}
