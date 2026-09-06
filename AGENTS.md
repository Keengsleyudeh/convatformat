<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Convatformat project guidance

Convatformat is a privacy-first browser application for converting data-analysis
and data-science files between common formats. The product should feel like a
calm, polished data utility: users upload one file, choose an output format,
convert locally, and download the result. A product logo and favicon are part
of the brand and should be treated as first-class assets.

## Core principles

- Process user files in the browser whenever technically possible.
- Never add a server upload, remote file store, database, authentication flow,
	or paid API for the core conversion workflow.
- Keep format-specific code behind adapters and use one canonical internal data
	model instead of building independent format-to-format converters.
- Treat uploaded files and their contents as untrusted. Do not log or transmit
	dataset values.
- Prefer existing project patterns and small, maintainable changes over broad
	abstractions or speculative features.
- Use the current Next.js documentation in `node_modules/next/dist/docs/` before
	changing framework APIs, as required by the generated guidance above.

## Product vocabulary

- Product name: **Convatformat**
- Primary workflow: **Upload -> Convert -> Download**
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
