import { useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { label } from '../lib/i18n';
import { formatActionNotice, useDataStore } from '../store/useDataStore';

export function CleanPipelinePage() {
  const { lang, table, history, lastAction, applyTrim, applyRemoveEmpty, applyDedupe, applyNormalizePersian, undo, loadDemoDataset } = useDataStore();
  const [dedupeCol, setDedupeCol] = useState('');
  const [digitMode, setDigitMode] = useState<'latin' | 'persian'>('latin');
  const summaryText = formatActionNotice(lastAction, lang);

  if (!table.columns.length) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: 36 }}>
        <p style={{ color: 'var(--muted)' }}>{lang === 'fa' ? 'ابتدا یک فایل یا داده نمونه بارگذاری کنید.' : 'Load a dataset or demo CSV first.'}</p>
        <button className="btn violet" onClick={loadDemoDataset}>{label(lang, 'loadDemo')}</button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {summaryText && (
        <div className="badge ok" style={{ padding: '10px 14px', borderRadius: 8 }}>{summaryText}</div>
      )}

      <div className="grid-2">
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <strong>{lang === 'fa' ? 'پاک‌سازی ساختاری ردیف‌ها' : 'Structural Cleaning'}</strong>
          <button className="btn" onClick={applyTrim}><Sparkles size={14} /> {lang === 'fa' ? 'حذف فاصله‌های اضافه (Trim)' : 'Trim All Cells'}</button>
          <button className="btn" onClick={applyRemoveEmpty}>{lang === 'fa' ? 'حذف ردیف‌های کاملاً خالی' : 'Remove Empty Rows'}</button>
          <div style={{ display: 'flex', gap: 8 }}>
            <select className="select" value={dedupeCol} onChange={(e) => setDedupeCol(e.target.value)}>
              <option value="">{lang === 'fa' ? 'مقایسه کل ردیف (همه ستون‌ها)' : 'Full row match'}</option>
              {table.columns.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <button className="btn primary" onClick={() => applyDedupe(dedupeCol || undefined)}>
              {lang === 'fa' ? 'حذف تکراری‌ها' : 'Deduplicate'}
            </button>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <strong>{lang === 'fa' ? 'استانداردسازی متن و ارقام فارسی' : 'Persian Text & Digit Normalization'}</strong>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>
            {lang === 'fa' ? 'تبدیل ي/ك عربی به ی/ک فارسی، یکسان‌سازی فاصله و تبدیل اعداد.' : 'Converts Arabic ي/ك to Persian ی/ک, collapses spaces, and standardizes digits.'}
          </p>
          <select className="select" value={digitMode} onChange={(e) => setDigitMode(e.target.value as 'latin' | 'persian')}>
            <option value="latin">{lang === 'fa' ? 'اعداد انگلیسی (0-9 — مناسب دیتابیس)' : 'Latin digits (0-9)'}</option>
            <option value="persian">{lang === 'fa' ? 'اعداد فارسی (۰-۹ — مناسب چاپ)' : 'Persian digits (۰-۹)'}</option>
          </select>
          <button className="btn primary" onClick={() => applyNormalizePersian(digitMode)}>
            {lang === 'fa' ? 'اجرای فارسی‌سازی روی جدول' : 'Normalize Persian Table'}
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <div>
          <button className="btn" onClick={undo}><RotateCcw size={14} /> {label(lang, 'undo')} ({history.length})</button>
        </div>
      )}
    </div>
  );
}
