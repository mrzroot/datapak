import { useState } from 'react';
import { EyeOff } from 'lucide-react';
import { PII_LABELS, label } from '../lib/i18n';
import { detectPiiInTable } from '../lib/pii';
import { formatActionNotice, useDataStore } from '../store/useDataStore';
import type { PiiMatchKind } from '../types';

export function PrivacyPiiPage() {
  const { lang, table, lastAction, applyRedactPii, loadDemoDataset } = useDataStore();
  const [selected, setSelected] = useState<PiiMatchKind[]>(['national_id', 'sheba', 'bank_card', 'iran_mobile', 'email']);
  const [mode, setMode] = useState<'mask' | 'remove'>('mask');
  const summaryText = formatActionNotice(lastAction, lang);

  if (!table.columns.length) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 36 }}>
        <p style={{ color: 'var(--muted)' }}>{lang === 'fa' ? 'ابتدا یک فایل یا داده نمونه بارگذاری کنید.' : 'Load a dataset first.'}</p>
        <button className="btn violet" onClick={loadDemoDataset}>{label(lang, 'loadDemo')}</button>
      </div>
    );
  }

  const findings = detectPiiInTable(table);

  const toggleKind = (k: PiiMatchKind) => {
    setSelected((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {summaryText && <div className="badge ok" style={{ padding: '10px 14px', borderRadius: 8 }}>{summaryText}</div>}

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <strong>{lang === 'fa' ? 'اسکن خودکار داده‌های حساس در جدول' : 'Detected Sensitive Fields'}</strong>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {findings.map((f) => (
            <label
              key={f.kind}
              style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8,
                padding: '9px 12px', background: 'var(--bg)', borderRadius: 8, cursor: 'pointer',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={selected.includes(f.kind)} onChange={() => toggleKind(f.kind)} />
                <strong>{PII_LABELS[f.kind][lang]}</strong>
              </span>
              <span className={`badge ${f.count > 0 ? 'warn' : ''}`}>
                {f.count} {lang === 'fa' ? 'مورد' : 'matches'}
                {f.samples.length ? ` · ${f.samples[0]}` : ''}
              </span>
            </label>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <select className="select" style={{ maxWidth: 260 }} value={mode} onChange={(e) => setMode(e.target.value as 'mask' | 'remove')}>
            <option value="mask">{lang === 'fa' ? 'ماسک جزئی (مثلاً 091***789)' : 'Partial Mask (091***789)'}</option>
            <option value="remove">{lang === 'fa' ? 'جایگزینی کامل با [REDACTED]' : 'Full [REDACTED] tag'}</option>
          </select>
          <button className="btn primary" disabled={!selected.length} onClick={() => applyRedactPii(selected, mode)}>
            <EyeOff size={15} /> {lang === 'fa' ? 'سانسور موارد انتخاب‌شده' : 'Redact Selected PII'}
          </button>
        </div>
      </div>
    </div>
  );
}
