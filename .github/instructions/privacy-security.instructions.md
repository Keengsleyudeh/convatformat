---
applyTo: "{app,core,converters,workers,lib}/**/*.{ts,tsx}"
---
# Convatformat privacy and security instructions

Convatformat is privacy-first by design. User files must be processed locally in the browser and must not be uploaded merely to convert them.

## Data handling

- Do not add API routes, cloud storage, databases, authentication, or third-party processing for conversion.
- Do not send file contents, dataset values, binary data, or sensitive filenames to analytics, logging, error reporting, or external services.
- Do not put uploaded files or dataset contents in localStorage, sessionStorage, cookies, or URL parameters.
- Keep file data alive only as long as the active conversion and preview require it.
- Never log raw parser errors containing data. Map technical failures to user-safe error codes and messages while keeping development diagnostics generic.

## Untrusted input

- Treat filenames, file metadata, parsed values, XML, YAML, JSON, and spreadsheet content as untrusted input.
- Never use `eval`, `Function`, dynamic script execution, or code generation based on file contents.
- Never render uploaded values with `dangerouslySetInnerHTML`.
- Escape or safely render filenames and cell values. Validate file type, size awareness, structure, source format, target format, and required options before conversion.
- Preserve the existing security headers and add a strict Content Security Policy where compatible with the Next.js deployment.

## User-facing behavior

- Explain limitations honestly, especially for large files and binary analytical formats.
- Show readable errors such as invalid format, parse failure, unsupported conversion, memory limitation, export failure, or cancellation; do not expose stack traces.
- Provide a manual download action even when automatic download is attempted.
