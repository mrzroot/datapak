import { profileColumns } from '../lib/cleaner';
import { label } from '../lib/i18n';
import { useDataStore } from '../store/useDataStore';

export function VisualizePage() {
  const { lang, table, loadDemoDataset } = useDataStore();

  if (!table.columns.length) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 36 }}>
        <p style={{ color: 'var(--muted)' }}>{lang === 'fa' ? 'ابتدا یک فایل یا داده نمونه بارگذاری کنید.' : 'Load a dataset first.'}</p>
        <button className="btn violet" onClick={loadDemoDataset}>{label(lang, 'loadDemo')}</button>
      </div>
    );
  }

  const profiles = profileColumns(table);

  return (
    <div className="grid-2">
      {profiles.map((p) => {
        const topMax = Math.max(1, ...p.topValues.map((v) => v.count));
        return (
          <div key={p.name} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontFamily: 'var(--mono)' }}>{p.name}</strong>
              <span className="badge">{p.inferredType}</span>
            </div>
            <div style={{ fontSize: 12.5, color: 'var(--muted)', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <span>non-empty: {p.nonEmpty}</span>
              <span>missing: {p.missing}</span>
              <span>unique: {p.unique}</span>
            </div>
            {p.inferredType === 'number' && p.min !== undefined && (
              <div style={{ fontSize: 12.5, fontFamily: 'var(--mono)', background: 'var(--bg)', padding: 8, borderRadius: 6 }}>
                min={p.min} · max={p.max} · avg={p.avg}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {p.topValues.map((tv) => (
                <div key={tv.value}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontFamily: 'var(--mono)' }}>
                    <span>{tv.value}</span>
                    <span>{tv.count}</span>
                  </div>
                  <div style={{ height: 7, background: 'var(--bg2)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${(tv.count / topMax) * 100}%`, background: 'var(--cobalt)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
