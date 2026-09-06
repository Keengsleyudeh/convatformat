---
applyTo: "**/*"
---
# Convatformat product instructions

Convatformat is a browser-based data conversion and preparation toolkit for analysts, developers, researchers, and data scientists. Its core workflow is:

1. Upload one supported file.
2. Detect and inspect the input.
3. Choose a compatible output format.
4. Convert locally in the browser.
5. Download the generated file.

## Scope

- The landing page lives at `/` and explains the product clearly.
- The conversion workspace lives at `/app`.
- No account, signup, database, cloud storage, or required backend is part of the MVP.
- Keep future profiling, cleaning, schema, and transformation work extensible but do not implement it unless requested.
- Support one file at a time in the primary UI; keep the engine extensible for batch work later.

## Naming and brand

- Always spell the product name `Convatformat`.
- Use the product logo consistently in the header, favicon, metadata, and relevant empty states.
- Do not invent GitHub, payment, social, or production URLs. Read them from public configuration and hide optional links when unset.
- Use concise, truthful copy. Prefer “Your data stays in your browser” over unsupported claims such as “unlimited” or “perfect conversion.”

## Engineering decisions

- Prefer simple, production-quality browser-side solutions and open-source libraries already specified by the project.
- Keep business logic out of JSX. UI components should consume the format registry and conversion service rather than maintaining their own format lists.
- Preserve user data. Warn before flattening nested structures or when a target format cannot represent input information without loss.
- Do not add authentication, persistence, analytics containing file data, or remote processing without an explicit product requirement.
