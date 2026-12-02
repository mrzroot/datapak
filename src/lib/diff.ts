import type { DataTable, DiffCellChange, DiffSummary } from '../types';

export function compareTables(left: DataTable, right: DataTable): DiffSummary {
  const allCols = Array.from(new Set([...left.columns, ...right.columns]));
  const maxLen = Math.max(left.rows.length, right.rows.length);
  const addedRows: Record<string, string>[] = [];
  const removedRows: Record<string, string>[] = [];
  const modifiedCells: DiffCellChange[] = [];

  for (let i = 0; i < maxLen; i++) {
    const lRow = left.rows[i];
    const rRow = right.rows[i];
    if (!lRow && rRow) {
      addedRows.push(rRow);
    } else if (lRow && !rRow) {
      removedRows.push(lRow);
    } else if (lRow && rRow) {
      for (const col of allCols) {
        const before = lRow[col] ?? '';
        const after = rRow[col] ?? '';
        if (before !== after) {
          modifiedCells.push({ rowIndex: i + 1, column: col, before, after });
        }
      }
    }
  }

  return { addedRows, removedRows, modifiedCells };
}
