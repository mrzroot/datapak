import type { Lang, PiiMatchKind } from '../types';

export const PII_LABELS: Record<PiiMatchKind, { fa: string; en: string }> = {
  national_id: { fa: 'کد ملی معتبر ایران', en: 'Iranian National ID' },
  sheba: { fa: 'شماره شبا (IR-IBAN)', en: 'Sheba IBAN (IR)' },
  bank_card: { fa: 'شماره کارت بانکی (Luhn)', en: 'Bank Card (16-digit Luhn)' },
  iran_mobile: { fa: 'شماره موبایل ایران', en: 'Iranian Mobile' },
  email: { fa: 'آدرس ایمیل', en: 'Email Address' },
};

export const dt = {
  fa: {
    brand: 'دیتاپاک',
    openApp: 'ورود به آزمایشگاه',
    backIntro: 'معرفی محصول',
    navWorkspace: 'فضای داده',
    navClean: 'پاک‌سازی و فارسی‌سازی',
    navPii: 'حریم خصوصی و سانسور',
    navDiff: 'مقایسه دو فایل (Diff)',
    navCharts: 'پروفایل و نمودار',
    loadDemo: 'بارگذاری داده کثیف نمونه',
    undo: 'بازگشت (Undo)',
    exportCsv: 'خروجی CSV',
    exportJson: 'خروجی JSON',
  },
  en: {
    brand: 'DataPak',
    openApp: 'Open Lab',
    backIntro: 'Product Intro',
    navWorkspace: 'Data Grid',
    navClean: 'Clean & Normalize',
    navPii: 'Privacy & PII Redact',
    navDiff: 'File Diff',
    navCharts: 'Profile & Charts',
    loadDemo: 'Load Dirty Demo CSV',
    undo: 'Undo',
    exportCsv: 'Export CSV',
    exportJson: 'Export JSON',
  },
} as const;

export function label(lang: Lang, k: keyof typeof dt.fa): string {
  return dt[lang][k];
}
