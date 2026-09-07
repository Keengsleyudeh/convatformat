<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Convatformat project guidance

Convatformat is a privacy-first browser-based Dataset Preparation & Quality
Platform for analysts, developers, researchers, and data scientists. The
product workflow is:

`Upload -> Understand -> Find problems -> Clean -> Transform -> Prepare -> Export`

File-format conversion remains important, but it is a supporting capability
inside the dataset workspace. The product should feel like a focused
combination of a profiler, data-cleaning workspace, transformation tool, EDA
utility, ML preparation assistant, SQL playground, and format converter.

A product logo and favicon are first-class brand assets.

## Core principles

- Process user files in the browser whenever technically possible.
- Use DuckDB-Wasm and Apache Arrow for analytical ingestion, profiling, SQL,
  filtering, aggregation, transformations, and analytical format workflows.
- Run heavy processing in Web Workers and keep preview rendering bounded or
  virtualized.
- Never add a server upload, remote file store, database, authentication flow,
	or paid API for the core conversion workflow.
- Do not claim unlimited dataset size. Explain browser resource limits honestly.
- Keep format-specific code behind adapters and use one canonical internal data
	model instead of building independent format-to-format converters.
- Preserve the original dataset. Represent cleaning and transformation work as
  an operation pipeline so undo, reproducibility, and export remain possible.
- Treat uploaded files and their contents as untrusted. Do not log or transmit
	dataset values.
- Prefer existing project patterns and small, maintainable changes over broad
	abstractions or speculative features.
- Use the current Next.js documentation in `node_modules/next/dist/docs/` before
	changing framework APIs, as required by the generated guidance above.

## Product vocabulary

- Product name: **Convatformat**
- Primary workflow: **Upload -> Profile -> Clean -> Prepare -> Export**
- Main routes: `/` for the landing page and `/app` for the converter workspace
- Brand direction: premium, modern, technical, calm, friendly, trustworthy
- Core promise: user data stays on the user's device

## Instruction files

Read the scoped instruction file that matches the work before editing:

- `.github/instructions/product.instructions.md` for product scope and naming
- `.github/instructions/frontend.instructions.md` for UI, accessibility, and brand
- `.github/instructions/conversion-engine.instructions.md` for formats and adapters
- `.github/instructions/privacy-security.instructions.md` for local processing and input safety
- `.github/instructions/testing.instructions.md` for validation and test coverage
- `.github/instructions/agent.instructions.md` for the full dataset-workspace
	product brief and implementation sequence
