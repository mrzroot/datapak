import { useState } from 'react';
import { EyeOff, FileSpreadsheet, GitCompare, Shield } from 'lucide-react';
import { HeroMatrix3D } from '../components/HeroMatrix3D';
import { redactTextPii } from '../lib/pii';
import { useDataStore } from '../store/useDataStore';

interface Props {
  onOpenApp: (tab?: string) => void;
}

export function LandingPage({ onOpenApp }: Props) {
  const { lang, loadDemoDataset, table } = useDataStore();
  const [rawText, setRawText] = useState(
    'مشتری: علی رضایی | موبایل: 09123456789 | کد ملی: 0010000005 | شبا: IR120170000000100200300405 | email: ali@example.ir',
  );

  const redacted = redactTextPii(
    rawText,
    ['national_id', 'sheba', 'bank_card', 'iran_mobile', 'email'],
    'mask',
  );

  const badgeCount = lang === 'fa' ? redacted.replacements.toLocaleString('fa-IR') : redacted.replacements;

  return (
    <main className="dp-wrap" style={{ paddingBottom: 56 }}>
      <section style={{ padding: '42px 0 32px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: 30, alignItems: 'center' }}>
        <div>
          <span className="badge ok" style={{ marginBottom: 14 }}>
            {lang === 'fa' ? '۱۰۰٪ داخل مرورگر · بدون آپلود به سرور' : '100% Client-Side · Zero Server Uploads'}
          </span>
          <h1 style={{ fontSize: 'clamp(28px, 4.2vw, 44px)', lineHeight: 1.2, margin: '0 0 14px', fontWeight: 900 }}>
            {lang === 'fa'
              ? 'آزمایشگاه حریم‌خصوصی‌محور پاک‌سازی، سانسور و مقایسه CSV و JSON'
              : 'Privacy-first browser lab for cleaning, redacting, diffing & profiling CSV/JSON'}
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 16, margin: '0 0 22px', maxWidth: '54ch' }}>
            {lang === 'fa'
              ? 'فایل‌های اکسل/CSV و JSON را بدون ارسال به هیچ سروری باز کنید؛ فاصله‌ها و حروف عربی را استاندارد کنید، ردیف‌های تکراری را حذف کنید و کدملی، شبا، کارت بانکی و موبایل ایرانی را قبل از اشتراک‌گذاری سانسور کنید.'
              : 'Process sensitive datasets locally inside your browser: deduplicate rows, normalize Persian characters & digits, redact Iranian National IDs / Sheba IBANs / bank cards, diff two files, and inspect distributions.'}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn primary" onClick={() => onOpenApp('workspace')}>
              {lang === 'fa' ? 'ورود به آزمایشگاه' : 'Open Data Lab'}
            </button>
            <button
              className="btn violet"
              onClick={() => {
                if (!table.rows.length) loadDemoDataset();
                onOpenApp('workspace');
              }}
            >
              {lang === 'fa' ? 'باز کردن با داده کثیف نمونه' : 'Try Dirty Demo CSV'}
            </button>
            <a className="btn" href="https://github.com/mrzroot/datapak" target="_blank" rel="noreferrer">GitHub ↗</a>
          </div>
        </div>

        <HeroMatrix3D lang={lang} />
      </section>

      {/* Live PII Redactor Sandbox */}
      <section className="card" style={{ marginBottom: 30 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 12 }}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <EyeOff size={17} color="var(--cobalt)" />
            {lang === 'fa' ? 'تست زنده سانسور داده‌های حساس ایرانی (کدملی، شبا، موبایل، ایمیل)' : 'Live Iranian PII Redaction Sandbox'}
          </strong>
          <span className="badge warn">
            {lang === 'fa' ? `${badgeCount} مورد شناسایی و ماسک شد` : `${badgeCount} sensitive matches masked`}
          </span>
        </div>
        <div className="grid-2">
          <textarea className="textarea" value={rawText} onChange={(e) => setRawText(e.target.value)} aria-label="Raw sensitive text" />
          <textarea className="textarea" readOnly value={redacted.text} aria-label="Redacted output" />
        </div>
      </section>

      <section className="grid-3">
        <article className="card">
          <FileSpreadsheet size={22} color="var(--cobalt)" />
          <h3 style={{ margin: '10px 0 6px' }}>{lang === 'fa' ? 'پاک‌سازی و فارسی‌سازی دقیق' : 'Persian Normalization & Dedupe'}</h3>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'fa' ? 'اصلاح ي/ك عربی، یکسان‌سازی ارقام فارسی/لاتین، حذف ردیف خالی و حذف تکراری‌ها با پشتیبانی Undo.' : 'Fix Arabic characters, unify digits, trim cells, drop blanks, and deduplicate with Undo.'}
          </p>
        </article>
        <article className="card">
          <Shield size={22} color="var(--violet)" />
          <h3 style={{ margin: '10px 0 6px' }}>{lang === 'fa' ? 'تشخیص الگوریتمی کدملی و کارت' : 'Checksum-Verified PII Redactor'}</h3>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'fa' ? 'تشخیص کدملی با رقم کنترلی mod-11 و شماره کارت ۱۶ رقمی با Luhn برای جلوگیری از خطای کاذب.' : 'Validates 10-digit Iranian National IDs and 16-digit Luhn cards before redacting.'}
          </p>
        </article>
        <article className="card">
          <GitCompare size={22} color="var(--emerald)" />
          <h3 style={{ margin: '10px 0 6px' }}>{lang === 'fa' ? 'مقایسه فایل و نمودار ستون‌ها' : 'File Diff & Column Profiling'}</h3>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'fa' ? 'مقایسه سطر به سطر دو نسخه CSV/JSON و مشاهده min/max/avg و فراوانی مقادیر.' : 'Compare two CSV/JSON versions cell-by-cell and visualize column distributions.'}
          </p>
        </article>
      </section>
    </main>
  );
}
