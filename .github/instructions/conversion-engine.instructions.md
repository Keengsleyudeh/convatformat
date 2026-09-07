---
applyTo: "{core,converters,workers,lib}/**/*.{ts,tsx}"
---
# Convatformat conversion and data-engine instructions

Conversion is one capability inside the broader Convatformat dataset
workspace. Extend the existing conversion layer for export and interoperability
features; do not rebuild it when adding profiling, cleaning, SQL, or ML stages.

All conversion follows this pipeline:

`File -> detector -> format adapter -> canonical data model -> optional transformation -> format adapter -> Blob -> browser download`

Never create separate direct implementations for every format pair when both formats can use the canonical model.

## Registry and model

- Keep one central format registry with ID, name, extensions, MIME types, description, icon identifier, capabilities, and adapter loading information.
- Analytical ingestion, profiling, SQL, filtering, aggregation, transformations,
	and Parquet workflows should prefer DuckDB-Wasm and Apache Arrow over manual
	iteration through large JavaScript object arrays.
- Keep active dataset state separate from the original file and represent
	cleaning/transformation changes as explicit operations where practical.
- Use stable format IDs: `csv`, `json`, `jsonl`, `tsv`, `txt`, `xlsx`, `xls`, `parquet`, `feather`, `arrow`, `yaml`, and `xml`.
- Every format declares capabilities such as read, write, preview, streaming, large-file support, multiple sheets, and binary/text classification.
- Keep tabular data and structured data distinct. Do not flatten nested JSON, YAML, or XML silently.
- Preserve values conservatively. In particular, do not coerce identifiers such as `00123` into numbers merely because they look numeric.
- Metadata must be factual: filename, format, byte size, row/column counts when known, encoding, delimiter, and sheet name when available.

## Adapters

- Adapters expose consistent detection, parsing, and writing contracts, but do not implement irrelevant capabilities.
- Use Papa Parse for CSV/TSV and proper delimiter handling; never split CSV lines manually.
- Treat JSONL as independent JSON records, with clear line-specific errors for malformed input.
- Use SheetJS for XLS/XLSX and expose sheet selection. Never silently discard additional sheets.
- Use `js-yaml` for YAML and `fast-xml-parser` for XML, while warning when structure cannot map safely to rows.
- Isolate Parquet, Feather, and Arrow in dedicated adapters. Verify current browser support and package APIs before implementing them; never fake successful binary conversion.
- Load heavy adapters lazily so the landing page does not ship every parser.

## Engine behavior

- A central `convert` service validates source, target, compatibility, options, and structure before parsing and writing.
- Maintain an explicit compatibility matrix and return a typed, user-safe error for unsupported or ambiguous conversions.
- Conversion results include a Blob, generated filename, MIME type, byte size, and output format.
- Generate output names by replacing the source extension, not by appending a second extension.
- Use native Blob/object URL/download APIs and revoke object URLs after use.
- Use workers for genuinely expensive operations and support cancellation where possible. Use indeterminate progress when exact progress cannot be calculated.
- Conversion/export should accept meaningful workspace outputs such as the
	current dataset, cleaned dataset, transformed dataset, filtered result, SQL
	result, and ML train/validation/test sets without duplicating writers.
