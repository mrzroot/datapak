import { useState } from 'react';
import { compareTables } from '../lib/diff';
import { parseCsv } from '../lib/parser';
import { useDataStore } from '../store/useDataStore';

export function DiffPage() {
  const { lang } = useDataStore();
  const [leftCsv, setLeftCsv] = useState('id,name,city\n1,Ali,Tehran\n2,Sara,Mashhad');
  const [rightCsv, setRightCsv] = useState('id,name,city\n1,Ali,Shiraz\n2,Sara,Mashhad\n3,Reza,Tabriz');

  const diff = compareTables(parseCsv(leftCsv), parseCsv(rightCsv));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="grid-2">
        <div className="card">
          <label htmlFor="diff-before"><strong>{lang === 'fa' ? 'فایل اول (قبلی)' : 'Left CSV (Before)'}</strong></label>
          <textarea id="diff-before" dir="auto" className="textarea" style={{ marginTop: 8 }} value={leftCsv} onChange={(e) => setLeftCsv(e.target.value)} />
        </div>
        <div className="card">
          <label htmlFor="diff-after"><strong>{lang === 'fa' ? 'فایل دوم (جدید)' : 'Right CSV (After)'}</strong></label>
          <textarea id="diff-after" dir="auto" className="textarea" style={{ marginTop: 8 }} value={rightCsv} onChange={(e) => setRightCsv(e.target.value)} />
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 12 }}>
          <span className="badge ok">+{diff.addedRows.length} {lang === 'fa' ? 'ردیف اضافه‌شده' : 'added rows'}</span>
          <span className="badge warn">-{diff.removedRows.length} {lang === 'fa' ? 'ردیف حذف‌شده' : 'removed rows'}</span>
          <span className="badge">{diff.modifiedCells.length} {lang === 'fa' ? 'سلول تغییریافته' : 'modified cells'}</span>
        </div>

        {diff.modifiedCells.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">{lang === 'fa' ? 'ردیف' : 'Row'}</th>
                  <th scope="col">{lang === 'fa' ? 'ستون' : 'Column'}</th>
                  <th scope="col">{lang === 'fa' ? 'قبل' : 'Before'}</th>
                  <th scope="col">{lang === 'fa' ? 'بعد' : 'After'}</th>
                </tr>
              </thead>
              <tbody>
                {diff.modifiedCells.map((c, idx) => (
                  <tr key={idx}>
                    <td>{c.rowIndex}</td>
                    <td>{c.column}</td>
                    <td style={{ color: 'var(--red)' }}>{c.before}</td>
                    <td style={{ color: 'var(--emerald)' }}>{c.after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
