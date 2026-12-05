<p align="center"><a href="https://mrzroot.github.io/datapak/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="دیتاپاک (DataPak) — داده را تمیز کن، همین‌جا نگهش دار" width="100%"></picture></a></p>

<p align="center">
  <a href="LICENSE"><img alt="مجوز MIT" src="https://img.shields.io/github/license/mrzroot/datapak?style=flat-square"></a>
  <img alt="TypeScript و React" src="https://img.shields.io/badge/TypeScript-React%20%2B%20Three.js-1d4ed8?style=flat-square">
  <img alt="صددرصد محلی" src="https://img.shields.io/badge/privacy-100%25%20in--browser-047857?style=flat-square">
  <a href="https://github.com/mrzroot/datapak/commits"><img alt="آخرین کمیت" src="https://img.shields.io/github/last-commit/mrzroot/datapak?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/datapak/?lang=fa">سایت و آزمایشگاه داده</a> · <a href="README.md">English README</a> · <a href="LICENSE">مجوز MIT</a></p>

# دیتاپاک (`DataPak`)

**آزمایشگاه حریم‌خصوصی‌محور و کاملاً آفلاین برای پاک‌سازی، سانسور داده‌های حساس ایرانی، مقایسه و نمودارگیری CSV و JSON داخل مرورگر.**

## امکانات کلیدی
- **۱۰۰٪ سمت کلاینت (بدون آپلود به سرور):** هیچ داده‌ای از سیستم شما خارج نمی‌شود.
- **پاک‌سازی و فارسی‌سازی:** اصلاح `ي`/`ك` عربی به `ی`/`ک` فارسی، تبدیل ارقام فارسی و انگلیسی، حذف ردیف خالی و حذف ردیف تکراری با پشتیبانی از **Undo**.
- **سانسور هوشمند داده‌های حساس ایران:** تشخیص الگوریتمی کد ملی (کنترل رقم mod-11)، شماره شبا (`IR`)، کارت بانکی ۱۶ رقمی (Luhn)، موبایل و ایمیل.
- **مقایسه دو فایل (Diff) و پروفایل ستون‌ها:** نمایش تغییرات سلول‌به‌سلول و آمار کمینه/بیشینه/میانگین و نمودار فراوانی.

## نصب و اجرای محلی
```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

## مجوز
MIT © محمدرضا زارع (`mrzroot`)
