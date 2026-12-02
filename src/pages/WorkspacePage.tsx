import { useState } from 'react';
import { Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { toCsv, toJsonDataset } from '../lib/parser';
import { label } from '../lib/i18n';
import { useDataStore } from '../store/useDataStore';

export function WorkspacePage() {
  const { lang, table, fileName, history, loadCsvText, loadJsonText, loadDemoDataset, undo, clearDataset } = useDataStore();
  const [pasteText, setPasteText] = useState('');
  const [search, setSearch] = useState('');
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const f = ev.target.files?.[0];
    if (!f) return;
    try {
      const text = await f.text();
      if (f.name.toLowerCase().endsWith('.json')) loadJsonText(text, f.name);
      else loadCsvText(text, f.name);
      setErr(null);
    } catch (e) {
      setErr(String(e));
    }
  };

  const loadPasted = () => {
    if (!pasteText.trim()) return;
    try {
      if (pasteText.trim().startsWith('[') || pasteText.trim().startsWith('{')) {
        loadJsonText(pasteText, 'pasted.json');
      } else {
        loadCsvText(pasteText, 'pasted.csv');
      }
      setErr(null);
    } catch {
      setErr(lang === 'fa' ? 'فرمت CSV یا JSON معتبر نیست.' : 'Invalid CSV or JSON input.');
    }
  };

  const download = (content: string, name: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const q = search.trim().toLowerCase();
  const visibleRows = table.rows
    .filter((r) => !q || table.columns.some((c) => (r[c] ?? '').toLowerCase().includes(q)))
    .slice(0, 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {err && <div className="card" style={{ borderColor: 'var(--red)', color: 'var(--red)' }}>{err}</div>}

      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <label className="btn primary" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> {lang === 'fa' ? 'بارگذاری CSV / JSON' : 'Upload CSV / JSON'}
            <input type="file" accept=".csv,.json,text/csv,application/json" style={{ display: 'none' }} onChange={handleFile} />
          </label>
          <button className="btn violet" onClick={loadDemoDataset}>{label(lang, 'loadDemo')}</button>
          {history.length > 0 && (
            <button className="btn" onClick={undo}><RotateCcw size={14} /> {label(lang, 'undo')}</button>
          )}
        </div>

        {table.rows.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button className="btn" onClick={() => download('\uFEFF' + toCsv(table), 'cleaned.csv', 'text/csv;charset=utf-8')}>
              <Download size={14} /> {label(lang, 'exportCsv')}
            </button>
            <button className="btn" onClick={() => download(toJsonDataset(table), 'cleaned.json', 'application/json')}>
              <Download size={14} /> {label(lang, 'exportJson')}
            </button>
            <button className="btn danger" onClick={clearDataset}><Trash2 size={14} /></button>
          </div>
        )}
      </div>

      {!table.rows.length ? (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <strong>{lang === 'fa' ? 'یا داده CSV / JSON را اینجا Paste کنید:' : 'Or paste raw CSV / JSON array below:'}</strong>
          <textarea className="textarea" value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder="name,mobile,city&#10;Ali,09123456789,Tehran" />
          <div><button className="btn primary" onClick={loadPasted}>{lang === 'fa' ? 'پردازش و نمایش جدول' : 'Parse Dataset'}</button></div>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              <strong>{fileName}</strong> · {table.rows.length} {lang === 'fa' ? 'سطر' : 'rows'} × {table.columns.length} {lang === 'fa' ? 'ستون' : 'cols'}
            </div>
            <input className="input" style={{ maxWidth: 260 }} placeholder={lang === 'fa' ? 'جستجو در جدول...' : 'Filter rows...'} value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  {table.columns.map((c) => <th key={c}>{c}</th>)}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, idx) => (
                  <tr key={idx}>
                    <td>{idx + 1}</td>
                    {table.columns.map((c) => <td key={c}>{row[c] ?? ''}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
