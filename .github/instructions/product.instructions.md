---
applyTo: "**/*"
---
# Convatformat product instructions

Convatformat is a privacy-first browser-based Dataset Preparation & Quality Platform for analysts, developers, researchers, and data scientists. Its core workflow is:

1. Upload one supported dataset.
2. Ingest and profile it locally.
3. Find quality issues and inspect the data.
4. Clean and transform the active dataset.
5. Prepare it for analysis or ML.
6. Export the current or derived dataset.

File conversion is an important export/interoperability capability, not the
primary product identity.

## Scope

- The landing page lives at `/` and explains the product clearly.
- The conversion workspace lives at `/app`.
- No account, signup, database, cloud storage, or required backend is part of the MVP.
- Build the workspace incrementally: ingestion, profiling, explorer, cleaning,
	transformations, ML preparation, visualization, SQL, then advanced export.
- Do not implement every future module at once. Stabilize each stage before
	adding the next one.
- Support one file at a time in the primary UI; keep the engine extensible for batch work later.

## Dataset workspace

- The `/app` route is the unified workspace and should avoid requiring users to
	re-upload the same dataset between stages.
- Make the active dataset, file type, row count, column count, quality state,
	processing state, and unsaved transformation state visible.
- Use workspace navigation that can grow toward: `Profile | Explore | Clean |
	Transform | ML | SQL | Export`.
- Distinguish the original dataset, active dataset, transformation operations,
	and exported results. Never silently mutate the original source.

## Analytical architecture

- Prefer DuckDB-Wasm and Apache Arrow for ingestion, SQL, filtering, sorting,
	aggregation, profiling, transformations, and Parquet/analytical workflows.
- Prefer DuckDB SQL over manually iterating large JavaScript object arrays.
- Use Web Workers for heavy processing and virtualized tables for large previews.
- Use Recharts for focused exploratory visualizations; this is not a full BI
	platform.

## Product positioning

Describe Convatformat as a browser-based workspace for understanding, cleaning,
transforming, preparing, and exporting datasets. Do not lead with “file
converter” language when describing the product.

## Naming and brand

- Always spell the product name `Convatformat`.
- Use the product logo consistently in the header, favicon, metadata, and relevant empty states.
- Do not invent GitHub, payment, social, or production URLs. Read them from public configuration and hide optional links when unset.
- Use concise, truthful copy. Prefer “Your data stays in your browser” over unsupported claims such as “unlimited” or “perfect conversion.”

## Engineering decisions

- Prefer simple, production-quality browser-side solutions and open-source libraries already specified by the project.
- Keep business logic out of JSX. UI components should consume the format registry and conversion service rather than maintaining their own format lists.
- Preserve user data. Warn before flattening nested structures or when a target format cannot represent input information without loss.
- Use cautious quality language such as “Potential issue”, “Likely identifier”,
	and “Possible date column”. Quality scores and leakage warnings are aids, not
	guarantees.
- Keep the original data available conceptually through an operation history or
	transformation pipeline wherever practical.
- Do not add authentication, persistence, analytics containing file data, or remote processing without an explicit product requirement.
