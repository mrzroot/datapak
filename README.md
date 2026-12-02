# DataPak (دیتاپاک)

[Open the DataPak workbench](https://mrzroot.github.io/datapak/?lang=en)

**Privacy-first, 100% client-side CSV/JSON cleaning, Iranian PII redaction, file diffing, and profiling laboratory.**  
[نسخه فارسی README.fa.md](./README.fa.md)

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
