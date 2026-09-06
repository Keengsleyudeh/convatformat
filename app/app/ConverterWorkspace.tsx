"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { adapters } from "../../converters";
import { convert } from "../../core/conversion";
import { detectFormat } from "../../core/detection";
import { ConversionError } from "../../core/errors";
import type { FormatId, ParsedData } from "../../core/dataset/types";
import { formatRegistry } from "../../core/formats";
import { getCompatibleTargets } from "../../core/formats";
import type { ConversionResult } from "../../core/formats/types";
import { downloadConversion, formatBytes } from "../../lib/download";

const supportedAccept = ".csv,.json,.jsonl,.ndjson,.tsv,.txt";

function displayValue(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default function ConverterWorkspace() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourceFormat, setSourceFormat] = useState<FormatId | null>(null);
  const [detectedReason, setDetectedReason] = useState("");
  const [parsed, setParsed] = useState<ParsedData | null>(null);
  const [targetFormat, setTargetFormat] = useState<FormatId>("json");
  const [delimiter, setDelimiter] = useState(",");
  const [pretty, setPretty] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<ConversionResult | null>(null);

  async function loadFile(nextFile: File | undefined) {
    if (!nextFile) return;
    setFile(nextFile);
    setParsed(null);
    setResult(null);
    setError("");
    setStatus("detecting");
    try {
      const detection = await detectFormat(nextFile);
      const adapter = adapters[detection.format];
      if (!adapter) throw new ConversionError("UNSUPPORTED_FORMAT", "This file format is not available yet.");
      const nextParsed = await adapter.parse(nextFile, { delimiter: detection.delimiter });
      const compatible = getCompatibleTargets(detection.format);
      setSourceFormat(detection.format);
      setDetectedReason(detection.reason);
      setTargetFormat(compatible[0] ?? "json");
      setParsed(nextParsed);
      setStatus("ready");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof ConversionError ? cause.userMessage : "We couldn't read this file. Check its format and try again.");
    }
  }

  async function handleConvert() {
    if (!file || !sourceFormat) return;
    setStatus("converting");
    setError("");
    try {
      const nextResult = await convert({ file, sourceFormat, targetFormat, parseOptions: { delimiter }, writeOptions: { delimiter, pretty } });
      setResult(nextResult);
      setStatus("complete");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof ConversionError ? cause.userMessage : "We couldn't convert this file. Try a different output format.");
    }
  }

  function reset() {
    setFile(null);
    setSourceFormat(null);
    setParsed(null);
    setResult(null);
    setError("");
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
  }

  const rows = parsed?.kind === "tabular" ? parsed.rows : [];
  const columns = parsed?.kind === "tabular" ? parsed.columns : [];
  const targets = sourceFormat ? getCompatibleTargets(sourceFormat) : [];
  const isBusy = status === "detecting" || status === "converting";

  return (
    <main className="workspace-shell">
      <header className="workspace-header section-wrap">
        <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true"><span className="brand-mark-line brand-mark-line-top" /><span className="brand-mark-line brand-mark-line-bottom" /></span><span>Convatformat</span></Link>
        <Link className="workspace-back" href="/">Back to home <span aria-hidden="true">-&gt;</span></Link>
      </header>
      <section className="workspace-content section-wrap">
        <div className="workspace-intro">
          <p className="eyebrow"><span className="eyebrow-dot" /> Local conversion workspace</p>
          <h1>Convert your <em>data.</em></h1>
          <p>Upload one file, choose an output format, and download the result. Your file stays in your browser.</p>
        </div>

        {!file ? (
          <label className={`upload-zone ${isDragging ? "upload-zone-active" : ""}`} onDragOver={(event) => { event.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={(event) => { event.preventDefault(); setIsDragging(false); void loadFile(event.dataTransfer.files[0]); }}>
            <input ref={inputRef} type="file" accept={supportedAccept} onChange={(event) => void loadFile(event.target.files?.[0])} />
            <span className="upload-icon" aria-hidden="true">&#8593;</span>
            <strong>{isDragging ? "Release to upload" : "Drop your file here"}</strong>
            <span>or browse from your device</span>
            <small>CSV · JSON · JSONL · TSV · TXT</small>
          </label>
        ) : (
          <div className="workspace-grid">
            <section className="workspace-panel file-panel">
              <div className="panel-heading"><div><p className="eyebrow">Input file</p><h2>{file.name}</h2></div><button className="quiet-button" type="button" onClick={reset}>Remove</button></div>
              <div className="file-meta"><span>{formatBytes(file.size)}</span>{sourceFormat ? <span>{formatRegistry.get(sourceFormat)?.name}</span> : null}<span>{status === "detecting" ? "Detecting..." : detectedReason}</span></div>
              {status === "error" ? <div className="status-message status-error" role="alert">{error}</div> : null}
              {parsed?.kind === "structured" ? <div className="structured-preview"><span className="preview-kicker">Structured data</span><pre>{JSON.stringify(parsed.value, null, 2).slice(0, 2400)}</pre></div> : null}
              {parsed?.kind === "tabular" ? <div className="preview-wrap"><div className="preview-heading"><div><p className="eyebrow">Dataset preview</p><strong>{parsed.metadata.rowCount?.toLocaleString()} rows · {parsed.metadata.columnCount} columns</strong></div><span>Showing {Math.min(rows.length, 100)} rows</span></div><div className="table-scroll"><table><thead><tr>{columns.map((column) => <th key={column.id}>{column.name}</th>)}</tr></thead><tbody>{rows.slice(0, 100).map((row, rowIndex) => <tr key={rowIndex}>{columns.map((column) => <td key={column.id}>{displayValue(row[column.name])}</td>)}</tr>)}</tbody></table></div></div> : null}
            </section>
            <section className="workspace-panel conversion-panel">
              <div className="panel-heading"><div><p className="eyebrow">Output</p><h2>Convert to</h2></div><span className="local-badge">Local only</span></div>
              <label className="field-label" htmlFor="target-format">Format</label>
              <select id="target-format" value={targetFormat} onChange={(event) => setTargetFormat(event.target.value as FormatId)} disabled={isBusy || !targets.length}>{targets.map((target) => <option key={target} value={target}>{formatRegistry.get(target)?.name}</option>)}</select>
              {(targetFormat === "csv" || targetFormat === "tsv" || targetFormat === "txt") ? <><label className="field-label" htmlFor="delimiter">Delimiter</label><select id="delimiter" value={delimiter} onChange={(event) => setDelimiter(event.target.value)}><option value=",">Comma (,)</option><option value="\t">Tab</option><option value=";">Semicolon (;)</option><option value="|">Pipe (|)</option></select></> : null}
              {targetFormat === "json" ? <label className="checkbox-label"><input type="checkbox" checked={pretty} onChange={(event) => setPretty(event.target.checked)} /> Pretty-print JSON</label> : null}
              {status === "error" ? <div className="status-message status-error" role="alert">{error}</div> : null}
              {status === "complete" && result ? <div className="status-message status-success" role="status"><strong>Conversion complete</strong><span>{result.filename} · {formatBytes(result.size)}</span><button className="button button-primary" type="button" onClick={() => downloadConversion(result)}>Download file <span aria-hidden="true">-&gt;</span></button></div> : null}
              {status !== "complete" ? <button className="button button-primary convert-button" type="button" onClick={() => void handleConvert()} disabled={isBusy || !targets.length}>{status === "converting" ? "Converting..." : "Convert & download"}<span aria-hidden="true">-&gt;</span></button> : <button className="button button-outline convert-button" type="button" onClick={reset}>Convert another file</button>}
              <p className="panel-note">Conversion happens locally in this browser. Dataset values are not uploaded or stored.</p>
            </section>
          </div>
        )}
        {file && status !== "error" ? <button className="start-over" type="button" onClick={reset}>Start over</button> : null}
      </section>
    </main>
  );
}
