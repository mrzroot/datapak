<p align="center"><a href="https://mrzroot.github.io/datapak/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="DataPak — Clean data. Keep it local." width="100%"></picture></a></p>

<p align="center">
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/github/license/mrzroot/datapak?style=flat-square"></a>
  <img alt="TypeScript &amp; React" src="https://img.shields.io/badge/TypeScript-React%20%2B%20Three.js-1d4ed8?style=flat-square">
  <img alt="100% Client-Side" src="https://img.shields.io/badge/privacy-100%25%20in--browser-047857?style=flat-square">
  <a href="https://github.com/mrzroot/datapak/commits"><img alt="Last commit" src="https://img.shields.io/github/last-commit/mrzroot/datapak?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/datapak/?lang=en">Website &amp; Data Lab</a> · <a href="https://mrzroot.github.io/datapak/?lang=fa">سایت فارسی</a> · <a href="README.fa.md">فارسی</a> · <a href="LICENSE">License</a></p>

# DataPak (دیتاپاک)

**Privacy-first, 100% client-side CSV/JSON cleaning, Iranian PII redaction, file diffing, and profiling laboratory.**

## Features
- **Zero Server Uploads**: All parsing, cleaning, redaction, and visualization happen strictly inside browser memory.
- **RFC 4180 CSV & JSON Engine**: Handles quoted commas, escaped quotes, UTF-8 BOM Excel CSVs, and JSON arrays.
- **Persian Normalization**: Fixes Arabic `ي`/`ك` → `ی`/`ک`, collapses duplicate spaces/ZWNJ, converts Persian/Arabic/Latin digits, and deduplicates rows with an **Undo** stack.
- **Algorithmic Iranian PII Redactor**: Validates Iranian 10-digit National IDs (mod-11 checksum), 16-digit bank cards (Luhn), Sheba IBANs (`IR...`), mobile numbers (`09...`), and emails before masking or tagging `[REDACTED]`.
- **Dataset Diff & Column Profiler**: Compare two CSV versions cell-by-cell and inspect min/max/avg + categorical distributions.

## Local Setup & Verification
```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

## Security & Limitations
- No network requests are made with your datasets.
- Very large datasets (>50 MB) are bounded by browser tab RAM; the table preview renders up to 100 filtered rows at a time while exports include the full dataset.

## License
MIT © Mohammadreza Zare (`mrzroot`)
