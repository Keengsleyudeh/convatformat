---
applyTo: "{tests,app,core,converters,workers}/**/*.{test,spec}.{ts,tsx}"
---
# Convatformat testing instructions

Every conversion feature needs executable tests. Test the engine and adapters independently from the React preview and download UI.

## Required coverage

- Unit-test detection, registry capabilities, compatibility decisions, normalization, filename generation, and download metadata.
- Test parser/writer round trips for CSV, JSON, JSONL, TSV, TXT, XLSX, XLS, YAML, and XML. Add dedicated tests for Parquet, Feather, and Arrow only after their browser-capable adapters are verified.
- Cover empty files and datasets, one row/column, missing values, nulls, booleans, decimals, dates, duplicate headers, Unicode, accented names, emojis, quoted commas, embedded newlines, tabs, pipes, malformed JSON/YAML/XML, nested objects, arrays, and mixed types.
- Verify that leading zeros and nested structures are not silently destroyed.
- Test that unsupported or ambiguous conversions return typed errors and that JSONL reports malformed record lines.

## End-to-end coverage

Use Playwright for the real workflow: landing page load, navigation to `/app`, CSV upload, CSV/JSON/JSONL/XLSX conversions, unsupported files, reset, visible download, mobile layout, accessible upload, and preview behavior.

## Validation

- Run the narrowest relevant test after each adapter or engine change, then run the full suite before completion.
- Run lint and a production build for application changes.
- Include accessibility checks for keyboard focus, labels, status announcements, contrast, reduced motion, and non-color status communication.
- Tests must not upload real private data or assert against remote services. Use small local fixtures and realistic synthetic values.
