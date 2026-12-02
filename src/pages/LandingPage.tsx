import { useRef, useState } from 'react';
import { ArrowDown, Database, EyeOff, FileSpreadsheet, GitCompare, Shield } from 'lucide-react';
import type { PiiMatchKind } from '../types';
import { HeroMatrix3D } from '../components/HeroMatrix3D';
import { PurifyPrismCanvas } from '../components/PurifyPrismCanvas';
import { redactTextPii } from '../lib/pii';
import { useDataStore } from '../store/useDataStore';
import './landing.css';

const kinds: PiiMatchKind[] = ['national_id', 'sheba', 'bank_card', 'iran_mobile', 'email'];
const sample = 'ردیف آزمایشی / Sample row: INV-001 | sample@example.invalid';
const path = [
  { icon: Database, fa: 'ابتدا بخوانید', en: 'Inspect the source', bodyFa: 'فایل CSV خروجی اکسل یا آرایهٔ JSON را وارد کنید. قبل از تغییر، چند ردیف را کنار نسخهٔ اصلی نگاه کنید.', bodyEn: 'Open a CSV exported by your spreadsheet editor or a JSON array, then inspect a few rows against the original.', tab: 'workspace' },
  { icon: FileSpreadsheet, fa: 'بی‌نظمی را جدا کنید', en: 'Clean a working copy', bodyFa: 'فاصله‌ها و شکل حروف را یکدست کنید. ستون کلید را برای پیدا کردن تکراری‌ها انتخاب کنید و نتیجه را با Undo قابل برگشت نگه دارید.', bodyEn: 'Normalize spacing and letter forms. Decide which columns define a duplicate; the cleaning workspace supports Undo.', tab: 'clean' },
  { icon: EyeOff, fa: 'پیش از خروجی بپوشانید', en: 'Review sensitive fields', bodyFa: 'فقط دسته‌های لازم را برای پوشاندن انتخاب کنید و قبل از خروجی، نمونهٔ نتیجه را دستی مرور کنید.', bodyEn: 'Select which recognized patterns to redact, then manually review the result before export.', tab: 'pii' },
  { icon: GitCompare, fa: 'نتیجه را مقایسه کنید', en: 'Compare the versions', bodyFa: 'نسخهٔ اولیه و نسخهٔ آماده را کنار هم بگذارید و تغییرات سلول‌ها را ببینید.', bodyEn: 'Compare the original and the prepared version side by side to see changed cells.', tab: 'diff' },
];

export function LandingPage({ onOpenApp }: { onOpenApp: (tab?: string) => void }) {
  const { lang, loadDemoDataset, table } = useDataStore();
  const fa = lang === 'fa';
  const t = (en: string, ir: string) => fa ? ir : en;
  const [raw, setRaw] = useState(sample);
  const [mode, setMode] = useState<'mask' | 'remove'>('mask');
  const [step, setStep] = useState(0);
  const heroHostRef = useRef<HTMLElement | null>(null);
  const preview = redactTextPii(raw, kinds, mode);
  const current = path[step];
  const example = () => { if (!table.rows.length) loadDemoDataset(); onOpenApp('workspace'); };

  return <main className="dp-wrap dp-story">
    <section className="dp-hero-stage" ref={heroHostRef} aria-labelledby="dp-h1">
      <PurifyPrismCanvas hostRef={heroHostRef} />
      <div className="dp-story-hero">
        <div>
          <p className="dp-kicker">{t('01 / IN-BROWSER DATA LAB', '۰۱ / آزمایشگاه داده در مرورگر')}</p>
          <h1 id="dp-h1">{t('Clean data.\nKeep it local.', 'داده را تمیز کن.\nهمین‌جا نگهش دار.')}</h1>
          <p className="dp-intro">{t('Turn a messy CSV or JSON file into a dataset you can review and share on your terms. DataPak works inside your browser without uploading the file.', 'CSV یا JSON نامرتب را به داده‌ای قابل‌بررسی تبدیل کنید. دیتاپاک داده را داخل مرورگر پردازش می‌کند و فایل را آپلود نمی‌کند.')}</p>
          <div className="dp-story-actions">
            <button className="btn primary" onClick={() => onOpenApp('workspace')}>{t('Open Data Lab', 'ورود به آزمایشگاه')}</button>
            <button className="btn" onClick={example}>{t('Try sample dataset', 'امتحان دادهٔ نمونه')}</button>
            <a className="btn" href="#privacy-preview" onClick={e => { e.preventDefault(); const target = document.querySelector<HTMLElement>('#privacy-preview'); target?.focus({ preventScroll: true }); target?.scrollIntoView(); }}>{t('Try redaction', 'امتحان پوشاندن داده')} <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          <p style={{ marginTop: 12, fontSize: '0.84rem', color: 'var(--muted)' }}>
            {t('Click anywhere in the backdrop to stream a batch through the purification prism.', 'برای عبور موج داده‌های خام از منشور پالایش و سانسور، در پس‌زمینه کلیک کنید.')}
          </p>
        </div>
        <HeroMatrix3D lang={lang} />
      </div>
    </section>

    <section className="dp-story-section dp-preview" id="privacy-preview" tabIndex={-1} aria-labelledby="dp-preview-title">
      <header>
        <p className="dp-kicker">{t('02 / LIVE REDACTION', '۰۲ / پوشاندن زنده')}</p>
        <h2 id="dp-preview-title">{t('See what gets hidden','ببینید چه چیزی پوشانده می‌شود')}</h2>
        <p>{t('Edit the fictional sample. The live preview uses the same local redaction function as the tool. A recognized pattern is not proof of identity.', 'نمونهٔ ساختگی را ویرایش کنید. پیش‌نمایش از همان تابع محلی ابزار استفاده می‌کند. تطابق الگو هویت کسی را اثبات نمی‌کند.')}</p>
      </header>
      <div className="dp-mode" role="group" aria-label={t('Redaction method', 'روش پوشاندن')}>
        <button className="btn" aria-pressed={mode === 'mask'} onClick={() => setMode('mask')}>{t('Partial mask', 'پوشاندن بخشی')}</button>
        <button className="btn" aria-pressed={mode === 'remove'} onClick={() => setMode('remove')}>{t('Replace with type tag', 'جایگزینی با برچسب نوع')}</button>
        <button className="btn" onClick={() => { setRaw(sample); setMode('mask'); }}>{t('Reset example', 'بازنشانی نمونه')}</button>
      </div>
      <div className="dp-preview-grid">
        <label>{t('Input text', 'متن ورودی')}<textarea className="textarea" dir="auto" maxLength={4000} value={raw} onChange={(e) => setRaw(e.target.value)} /></label>
        <label>{t('Redacted output', 'خروجی پوشانده‌شده')}<textarea className="textarea" dir="auto" readOnly value={preview.text} /></label>
      </div>
      <output aria-live="polite">{t('Matches replaced: ', 'تعداد موارد جایگزین‌شده: ')}{preview.replacements.toLocaleString(fa ? 'fa-IR' : 'en')}</output>
    </section>

    <section className="dp-story-section dp-runbook" aria-labelledby="dp-process">
      <p className="dp-kicker">{t('03 / WORKFLOW', '۰۳ / گردش کار')}</p>
      <h2 id="dp-process">{t('Follow one file through the lab','یک فایل، از ورودی تا نتیجه')}</h2>
      <div className="dp-story-steps" role="group" aria-label={t('Workflow steps','مرحله‌های گردش کار')}>
        {path.map((stage, i) => <button key={stage.tab} className="btn" aria-pressed={i === step} onClick={() => setStep(i)}><span>{String(i + 1).padStart(2, '0')}</span>{t(stage.en, stage.fa)}</button>)}
      </div>
      <article className="dp-stage" key={current.tab}>
        <current.icon size={38} aria-hidden="true" />
        <div><h3>{t(current.en, current.fa)}</h3><p>{t(current.bodyEn, current.bodyFa)}</p></div>
        <button className="btn" onClick={() => onOpenApp(current.tab)}>{t('Open this tool','باز کردن این ابزار')}</button>
      </article>
    </section>

    <section className="dp-story-section dp-method" aria-labelledby="dp-method">
      <div>
        <p className="dp-kicker">{t('04 / INSPECTION', '۰۴ / بررسی')}</p>
        <h2 id="dp-method">{t('Validate changes before export','پیش از خروجی، تغییرات را بسنجید')}</h2>
        <p>{t('A useful export is not just neat. Check that the row count changed as expected, that identifiers retained their leading zeros, and that your chosen columns still mean the same thing.', 'خروجی مرتب کافی نیست. تعداد ردیف‌ها را بررسی کنید، صفرهای ابتدای شناسه را ببینید و مطمئن شوید معنی ستون‌ها تغییر نکرده است.')}</p>
        <a className="btn" href="https://github.com/mrzroot/datapak#local-setup--verification">{t('Code and local setup', 'کد و راه‌اندازی محلی')}</a>
      </div>
      <figure className="dp-figure" aria-labelledby="dp-figure-title">
        <svg viewBox="0 0 360 128" aria-hidden="true" focusable="false">
          <g fill="none" stroke="currentColor" strokeWidth="2"><rect x="14" y="23" width="118" height="82" rx="8"/><rect x="228" y="23" width="118" height="82" rx="8"/><path d="M25 47h96m-96 17h96m-96 17h96m118-34h96m-96 17h96m-96 17h96m-180-17h50m-13-10 13 10-13 10"/></g>
          <path fill="currentColor" opacity=".22" d="M25 56h96v16H25zm214 17h96v16h-96z"/>
        </svg>
        <figcaption id="dp-figure-title">{t('Illustration: compare the working copy against its source.','شکل: نسخهٔ کاری را با منبع آن مقایسه کنید.')}</figcaption>
      </figure>
    </section>

    <section className="dp-story-section dp-questions" aria-labelledby="dp-faq">
      <p className="dp-kicker">{t('05 / BOUNDARIES', '۰۵ / دامنهٔ ابزار')}</p>
      <h2 id="dp-faq">{t('Know what stays in your hands','چه چیزی همچنان با شماست؟')}</h2>
      <details><summary>{t('Can I share the output without reviewing it?', 'می‌توانم خروجی را بدون بررسی ارسال کنم؟')}</summary><p>{t('No. Other sensitive fields, unusual formats and contextual clues may remain. Partial masks preserve fragments. Treat either mode as one review step, not guaranteed anonymization.', 'نه. فیلدهای حساس دیگر، قالب‌های نامعمول یا نشانه‌های بافتی ممکن است باقی بمانند. پوشاندن بخشی، تکه‌هایی از مقدار را نگه می‌دارد. هر دو حالت فقط یک مرحلهٔ بازبینی‌اند، نه تضمین ناشناس‌سازی.')}</p></details>
      <details><summary>{t('What file formats should I use?', 'چه قالب فایلی استفاده کنم؟')}</summary><p>{t('Use CSV or a JSON array. For an Excel workbook, first export the worksheet as CSV. Browser memory limits how much data the local app can handle at once.', 'از CSV یا آرایهٔ JSON استفاده کنید. در اکسل، ابتدا برگه را به CSV تبدیل کنید. مقدار حافظهٔ مرورگر اندازهٔ فایل قابل‌پردازش را محدود می‌کند.')}</p></details>
      <details><summary>{t('How do the checks work?', 'بررسی‌ها چطور کار می‌کنند؟')}</summary><p>{t('Recognizers match text patterns. National IDs and cards also get checksum checks. A checksum or correct format does not establish that an identifier is real or owned by anyone.', 'تشخیص بر پایهٔ الگوهای متنی است. کد ملی و شماره کارت بررسی رقم کنترلی هم دارند، اما قالب یا رقم کنترلی درست وجود یا مالکیت شناسه را ثابت نمی‌کند.')}</p></details>
      <footer><Shield size={17} aria-hidden="true" />{t('The website cannot replace a release or privacy review.','این سایت جایگزین بازبینی انتشار یا حریم خصوصی نیست.')}</footer>
    </section>
  </main>;
}
