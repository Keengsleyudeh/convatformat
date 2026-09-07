---
applyTo: "**/*"
---
# Convatformat Agent Instructions

## Product Identity

Convatformat is a **privacy-first, browser-based Dataset Preparation & Quality Platform**.

Core promise: Upload a dataset → understand it → find problems → clean it → transform it → prepare it for ML → export it.

File-format conversion is a supporting capability, not the primary product. The application should feel like a lightweight combination of: dataset profiler, data cleaning workspace, transformation tool, EDA utility, ML preparation assistant, SQL playground, and format converter.

Always spell the product name `Convatformat`.

---

## Non-Negotiable Rules

1. **Never rebuild existing conversion work.** Inspect code before modifying any working module. Reuse existing format adapters, parsers, and exporters. Do not duplicate them.
2. **All file processing is local.** No API routes, cloud storage, databases, authentication, or third-party processing for conversion or dataset operations.
3. **Never use `eval`, `Function`, or `dangerouslySetInnerHTML`.** All user data is untrusted input.
4. **Never fake progress** with timers. Use indeterminate indicators when exact progress is unknown.
5. **Never expose stack traces** to users. Map errors to readable, user-safe messages.
6. **Never coerce values silently.** Do not turn `"00123"` into `123`. Do not flatten nested JSON/YAML/XML without warning.

---

## Architecture

```
Browser
 ├── Next.js App Router (server-renderable landing page)
 ├── DuckDB-Wasm          ← primary analytical engine
 ├── Web Worker           ← heavy processing off main thread
 ├── Apache Arrow
 └── Local file processing
```

Use **DuckDB-Wasm** (`@duckdb/duckdb-wasm` + `apache-arrow`) for ingestion, SQL queries, filtering, sorting, aggregation, profiling, transformations, and Parquet workflows. Prefer DuckDB SQL over manually iterating large JS arrays. Heavy operations run in a Web Worker.

Do not introduce FastAPI, Flask, PostgreSQL, Redis, Celery, or any cloud database.

---

## Core Workflow

```
UPLOAD → INGEST → PROFILE → QUALITY CHECK → EXPLORE → CLEAN → TRANSFORM → ML PREPARE → EXPORT
```

Users must not need to re-upload the same dataset between stages.

---

## Routes

- `/` — landing page (server-renderable, explains the product)
- `/app` — dataset workspace (client component)

---

## Format Support

Stable format IDs: `csv`, `json`, `jsonl`, `tsv`, `txt`, `xlsx`, `xls`, `parquet`, `feather`, `arrow`, `yaml`, `xml`

Libraries:
- CSV/TSV → **Papa Parse** (never split CSV lines manually)
- XLSX/XLS → **SheetJS** (expose sheet selection, never silently discard sheets)
- YAML → **js-yaml**
- XML → **fast-xml-parser**
- Parquet/Arrow/Feather → dedicated adapters, verified browser support only, never fake binary conversion
- Analytics → **DuckDB-Wasm** + **apache-arrow**

Load heavy adapters lazily. The landing page must not ship every parser.

---

## Dataset Workspace

After upload, users enter a unified workspace with navigation:

```
Profile | Explore | Clean | Transform | ML | SQL | Export
```

Always show: dataset name, file type, row count, column count, quality score, processing state.

### Profiling (auto-run after ingestion)

Dataset-level: rows, columns, duplicate rows, missing cells, overall missingness, file size.

Column-level: name, detected type, missing count/%, unique count/%, min, max, mean, median, std dev, top values, example values.

Quality signals to detect: missing values, duplicate rows, constant/near-constant columns, invalid values, mixed types, numeric-as-string, possible date columns, high-cardinality, possible ID/target columns, class imbalance, potential outliers.

Use cautious language: "Potential issue", "Likely identifier", "Possible date column". Never present heuristics as facts.

### Quality Score

Explainable score (e.g. 82/100) based on missingness, duplicates, invalid values, constant columns, type inconsistencies. It is an aid, not a guarantee.

### Data Explorer

Virtualized table with pagination/virtual scrolling, sorting, filtering, search, column visibility, column statistics, type indicators. Use `@tanstack/react-table` + `@tanstack/react-virtual`. Never render hundreds of thousands of rows into the DOM.

### Cleaning

Missing values: drop rows, fill mean/median/mode/custom, forward/backward fill.
Duplicates: detect, remove, keep first/last.
Columns: rename, drop, reorder, change type.
Text: trim, lowercase, uppercase, normalize whitespace.
Numeric: convert strings, handle invalid values, detect outliers.
Dates: parse, standardize, extract year/month/day.

Never silently destroy the original dataset. Provide undo or operation history where practical.

### Transformations

Select columns, filter rows, sort, create derived columns, group/aggregate, join (where practical), encode categoricals, scale/normalize numerics. Represent as an operation list conceptually:

```
Original → Remove duplicates → Fill missing age → Encode gender → Scale income → Prepared Dataset
```

### ML Preparation

Select target column, inspect features, view target distribution, detect missing targets, encode categoricals, scale numerics, split dataset.

Common splits: 70/15/15, 80/10/10, 80/20, 70/30. Support custom splits, reproducible random seeds, stratification for classification.

Show class distribution before and after splitting.

### Data Leakage Warnings

Warn (never claim absolutely) when: target is in features, suspiciously target-like columns exist, extremely high target correlation, duplicate records across train/test splits.

Example: `⚠ Possible Data Leakage — "final_status" appears strongly related to the selected target.`

### SQL Mode

DuckDB-powered SQL workspace. Users run queries, see errors clearly, inspect results, export results. SQL is a first-class feature.

### Visualization

Use **recharts** for lightweight exploratory charts: histogram, bar, line, scatter, missing-value chart, class distribution, correlation view. Goal is rapid dataset understanding, not a full BI platform.

### Export

Export from any meaningful stage: current, cleaned, transformed, filtered, SQL result, ML train/val/test sets.

Supported output: CSV, JSON, JSONL, XLSX, Parquet, Arrow/Feather (where supported).

Reuse existing conversion/export implementation. Do not duplicate exporters.

---

## Frontend Standards

Fonts: **Plus Jakarta Sans** (display), **Nunito Sans** (interface/body).

Colors: indigo `#5B5FEF`, violet `#7C5CFC`, mint `#35D0BA`, background `#F8FAFC`, text `#111827`, muted `#64748B`, border `#E2E8F0`. Dark mode base `#0B1020` — do not mechanically invert light mode.

Radii: buttons 12–14px, inputs 12–16px, cards 18–24px, dropzone ~24px.

Icons: **lucide-react** only. No copyrighted format logos.

Accessibility: visible focus states, semantic HTML, `aria-live` status updates, keyboard-accessible file picker, drag-and-drop. Never communicate status by color alone. Respect `prefers-reduced-motion`.

Loading states: "Reading your dataset...", "Preparing download...", "Analyzing columns..." — meaningful, not fake.

Mobile: stack controls, allow preview tables to scroll horizontally, keep primary actions visible.

---

## Engineering Decisions

- Keep business logic out of JSX. Components consume the format registry and conversion service.
- Centralize design tokens (colors, spacing, radii, shadows, transitions).
- Use the canonical data model pipeline: `File → detector → adapter → canonical model → optional transform → adapter → Blob → download`.
- Maintain an explicit compatibility matrix; return typed, user-safe errors for unsupported conversions.
- Generate output filenames by replacing the source extension, not appending a second one.
- Revoke object URLs after use.
- Do not put file data in localStorage, sessionStorage, cookies, or URL params.
- Keep file data alive only as long as the active conversion/preview requires it.
- Do not add auth, persistence, analytics containing file data, or remote processing without an explicit product requirement.
- Honest copy only: "Your data stays in your browser", "Designed for datasets that can reasonably be processed within your browser's available resources."

---

## Testing

- Unit-test detection, registry, compatibility, normalization, filename generation, download metadata.
- Round-trip tests for CSV, JSON, JSONL, TSV, TXT, XLSX, XLS, YAML, XML. Parquet/Feather/Arrow only after browser adapters are verified.
- Cover edge cases: empty files, one row/column, nulls, booleans, decimals, dates, duplicate headers, Unicode, emojis, quoted commas, embedded newlines, malformed input, nested objects, mixed types.
- Verify leading zeros and nested structures are not silently destroyed.
- Playwright E2E: landing page, `/app` navigation, CSV upload, conversions, unsupported files, reset, download, mobile layout, accessibility.
- No real private data in tests. Use small local fixtures and realistic synthetic values.
- Run lint and production build for application changes.
