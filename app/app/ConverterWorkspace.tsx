"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { adapters } from "../../converters";
import { getSpreadsheetSheetNames } from "../../converters/xlsx/adapter";
import { convertParsedData, streamConversion } from "../../core/conversion";
import { applyCleaningOperation } from "../../core/cleaning";
import type { CleaningHistoryEntry, CleaningOperation } from "../../core/cleaning";
import { analyzeDataset } from "../../core/quality";
import type { QualityReport } from "../../core/quality";
import { detectFormat } from "../../core/detection";
import { ConversionError } from "../../core/errors";
import type { FormatId, ParsedData } from "../../core/dataset/types";
import { formatRegistry } from "../../core/formats";
import { getCompatibleTargets } from "../../core/formats";
import type { ConversionResult } from "../../core/formats/types";
import { downloadConversion, formatBytes } from "../../lib/download";
import { canStreamSave, createFileStreamSink } from "../../lib/stream-save";

const supportedAccept = ".csv,.json,.jsonl,.ndjson,.tsv,.txt,.xlsx,.xls,.yaml,.yml,.xml";
const LARGE_FILE_THRESHOLD = 250 * 1024 * 1024;
const streamableFormats: FormatId[] = ["csv", "tsv", "txt", "jsonl"];

function displayValue(value: unknown): string {
  if (value === null || value === undefined) return "null";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export default function ConverterWorkspace() {
  const inputRef = useRef<HTMLInputElement>(null);
  const conversionController = useRef<AbortController | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [sourceFormat, setSourceFormat] = useState<FormatId | null>(null);
  const [detectedReason, setDetectedReason] = useState("");
  const [parsed, setParsed] = useState<ParsedData | null>(null);
  const [originalParsed, setOriginalParsed] = useState<ParsedData | null>(null);
  const [cleaningHistory, setCleaningHistory] = useState<CleaningHistoryEntry[]>([]);
  const [cleanColumn, setCleanColumn] = useState("");
  const [fillValue, setFillValue] = useState("");
  const [qualityReport, setQualityReport] = useState<QualityReport | null>(null);
  const [targetFormat, setTargetFormat] = useState<FormatId>("json");
  const [delimiter, setDelimiter] = useState(",");
  const [pretty, setPretty] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<ConversionResult | null>(null);
  const [streamedResult, setStreamedResult] = useState<{ filename: string; rowsWritten: number } | null>(null);
  const [progress, setProgress] = useState(0);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState("");

  async function loadFile(nextFile: File | undefined) {
    if (!nextFile) return;
    setFile(nextFile);
    setParsed(null);
    setOriginalParsed(null);
    setCleaningHistory([]);
    setQualityReport(null);
    setResult(null);
    setStreamedResult(null);
    setError("");
    setProgress(0);
    setStatus("detecting");
    try {
      const detection = await detectFormat(nextFile);
      const adapter = adapters[detection.format];
      if (!adapter) throw new ConversionError("UNSUPPORTED_FORMAT", "This file format is not available yet.");
      const nextSheetNames = detection.format === "xlsx" || detection.format === "xls" ? await getSpreadsheetSheetNames(nextFile) : [];
      const nextSelectedSheet = nextSheetNames[0] ?? "";
      const nextParsed = nextFile.size > LARGE_FILE_THRESHOLD ? null : await adapter.parse(nextFile, { delimiter: detection.delimiter, sheetName: nextSelectedSheet });
      const compatible = getCompatibleTargets(detection.format);
      setSourceFormat(detection.format);
      setDetectedReason(detection.reason);
      setTargetFormat(compatible[0] ?? "json");
      setParsed(nextParsed);
      setOriginalParsed(nextParsed);
      setQualityReport(nextParsed?.kind === "tabular" ? analyzeDataset(nextParsed) : null);
      setCleaningHistory([]);
      setCleanColumn(nextParsed?.kind === "tabular" ? nextParsed.columns[0]?.name ?? "" : "");
      setSheetNames(nextSheetNames);
      setSelectedSheet(nextSelectedSheet);
      setStatus("ready");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof ConversionError ? cause.userMessage : "We couldn't read this file. Check its format and try again.");
    }
  }

  async function changeSheet(sheetName: string) {
    if (!file || !sourceFormat || (sourceFormat !== "xlsx" && sourceFormat !== "xls")) return;
    setSelectedSheet(sheetName);
    setStatus("detecting");
    try {
      const nextParsed = await adapters[sourceFormat].parse(file, { sheetName });
      setParsed(nextParsed);
      setOriginalParsed(nextParsed);
      setQualityReport(nextParsed.kind === "tabular" ? analyzeDataset(nextParsed) : null);
      setCleaningHistory([]);
      setCleanColumn(nextParsed.kind === "tabular" ? nextParsed.columns[0]?.name ?? "" : "");
      setStatus("ready");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof ConversionError ? cause.userMessage : "We couldn't read that spreadsheet sheet.");
    }
  }

  async function handleConvert() {
    if (!file || !sourceFormat) return;
    setStatus("converting");
    setError("");
    conversionController.current = new AbortController();
    try {
      if (file.size > LARGE_FILE_THRESHOLD) {
        if (!streamableFormats.includes(sourceFormat) || !streamableFormats.includes(targetFormat)) {
          throw new ConversionError("UNSUPPORTED_CONVERSION", "Large-file mode currently supports CSV, TSV, TXT, and JSONL conversions only.");
        }
        if (!canStreamSave()) {
          throw new ConversionError("EXPORT_ERROR", "This large file needs a Chromium-based browser so Convatformat can write directly to disk without keeping the output in memory.");
        }
        const outputName = `${file.name.replace(/\.[^./\\]+$/, "") || "converted-file"}.${targetFormat}`;
        const sink = await createFileStreamSink(outputName, targetFormat === "jsonl" ? "application/x-ndjson" : "text/plain");
        try {
          const nextStreamedResult = await streamConversion({ file, sourceFormat: sourceFormat as "csv" | "tsv" | "txt" | "jsonl", targetFormat: targetFormat as "csv" | "tsv" | "txt" | "jsonl", sink, delimiter, signal: conversionController.current.signal, onProgress: setProgress });
          setStreamedResult({ filename: nextStreamedResult.filename, rowsWritten: nextStreamedResult.rowsWritten });
          setStatus("complete");
          return;
        } catch (cause) {
          await sink.abort(cause);
          throw cause;
        }
      }
      if (!parsed) throw new ConversionError("INVALID_STRUCTURE", "This file is not ready to export yet.");
      const nextResult = await convertParsedData(parsed, file.name, sourceFormat, targetFormat, { delimiter, pretty });
      setResult(nextResult);
      setStatus("complete");
    } catch (cause) {
      setStatus("error");
      setError(cause instanceof ConversionError ? cause.userMessage : "We couldn't convert this file. Try a different output format.");
    } finally {
      conversionController.current = null;
    }
  }

  function applyOperation(operation: CleaningOperation) {
    if (!parsed || parsed.kind !== "tabular") return;
    const cleaningResult = applyCleaningOperation(parsed, operation);
    setParsed(cleaningResult.dataset);
    setQualityReport(analyzeDataset(cleaningResult.dataset));
    setCleaningHistory((history) => [...history, { operation, affectedRows: cleaningResult.affectedRows, affectedCells: cleaningResult.affectedCells }]);
    setResult(null);
    setStreamedResult(null);
    setError("");
  }

  function undoCleaning() {
    if (!originalParsed || originalParsed.kind !== "tabular" || cleaningHistory.length === 0) return;
    const nextHistory = cleaningHistory.slice(0, -1);
    const nextDataset = nextHistory.reduce((dataset, entry) => applyCleaningOperation(dataset, entry.operation).dataset, originalParsed);
    setParsed(nextDataset);
    setQualityReport(analyzeDataset(nextDataset));
    setCleaningHistory(nextHistory);
    setResult(null);
    setStreamedResult(null);
  }

  function cancelConversion() {
    conversionController.current?.abort();
  }

  function applySafeFixes() {
    if (!parsed || parsed.kind !== "tabular") return;
    let nextDataset = parsed;
    const operations: CleaningOperation[] = [{ type: "remove_duplicates", keep: "first" }, ...parsed.columns.map((column) => ({ type: "text_transform" as const, column: column.name, transform: "trim" as const }))];
    for (const operation of operations) {
      const result = applyCleaningOperation(nextDataset, operation);
      nextDataset = result.dataset;
      setCleaningHistory((history) => [...history, { operation, affectedRows: result.affectedRows, affectedCells: result.affectedCells }]);
    }
    setParsed(nextDataset);
    setQualityReport(analyzeDataset(nextDataset));
    setResult(null);
    setStreamedResult(null);
  }

  function reset() {
    conversionController.current?.abort();
    setFile(null);
    setSourceFormat(null);
    setSheetNames([]);
    setSelectedSheet("");
    setParsed(null);
    setOriginalParsed(null);
    setCleaningHistory([]);
    setQualityReport(null);
    setResult(null);
    setStreamedResult(null);
    setProgress(0);
    setError("");
    setStatus("idle");
    if (inputRef.current) inputRef.current.value = "";
  }

  const rows = parsed?.kind === "tabular" ? parsed.rows : [];
  const columns = parsed?.kind === "tabular" ? parsed.columns : [];
  const targets = sourceFormat ? getCompatibleTargets(sourceFormat) : [];
  const isBusy = status === "detecting" || status === "converting";
  const isLargeFile = Boolean(file && file.size > LARGE_FILE_THRESHOLD);
  const largeFileSupported = Boolean(sourceFormat && streamableFormats.includes(sourceFormat) && streamableFormats.includes(targetFormat));
  const canClean = Boolean(parsed?.kind === "tabular" && !isLargeFile);
  const visibleAnomalies = qualityReport?.anomalies.slice(0, 12) ?? [];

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
            <small>CSV · JSON · JSONL · TSV · TXT · XLSX · YAML · XML</small>
          </label>
        ) : (
          <div className="workspace-grid">
            <section className="workspace-panel file-panel">
              <div className="panel-heading"><div><p className="eyebrow">Input file</p><h2>{file.name}</h2></div><button className="quiet-button" type="button" onClick={reset}>Remove</button></div>
              <div className="file-meta"><span>{formatBytes(file.size)}</span>{sourceFormat ? <span>{formatRegistry.get(sourceFormat)?.name}</span> : null}<span>{status === "detecting" ? "Detecting..." : detectedReason}</span></div>
              {sheetNames.length > 1 ? <label className="sheet-picker" htmlFor="sheet-name"><span>Workbook sheet</span><select id="sheet-name" value={selectedSheet} onChange={(event) => void changeSheet(event.target.value)}>{sheetNames.map((sheet) => <option key={sheet} value={sheet}>{sheet}</option>)}</select></label> : null}
              {isLargeFile ? <div className="large-file-notice" role="status"><strong>Large-file mode</strong><span>This file is processed in chunks and written directly to disk. Preview is disabled to protect browser memory.</span>{sourceFormat && !streamableFormats.includes(sourceFormat) ? <span>Streaming is currently available for CSV, TSV, TXT, and JSONL only.</span> : null}</div> : null}
              {status === "error" ? <div className="status-message status-error" role="alert">{error}</div> : null}
              {parsed?.kind === "structured" ? <div className="structured-preview"><span className="preview-kicker">Structured data</span><pre>{JSON.stringify(parsed.value, null, 2).slice(0, 2400)}</pre></div> : null}
              {isLargeFile && status === "converting" ? <div className="stream-progress" role="status"><div><strong>Streaming conversion</strong><span>{progress}% of input read</span></div><progress max="100" value={progress} /></div> : null}
              {parsed?.kind === "tabular" ? <div className="preview-wrap"><div className="preview-heading"><div><p className="eyebrow">Dataset preview</p><strong>{parsed.metadata.rowCount?.toLocaleString()} rows · {parsed.metadata.columnCount} columns</strong></div><span>Showing {Math.min(rows.length, 100)} rows</span></div><div className="table-scroll"><table><thead><tr>{columns.map((column) => <th key={column.id}>{column.name}</th>)}</tr></thead><tbody>{rows.slice(0, 100).map((row, rowIndex) => <tr key={rowIndex}>{columns.map((column) => <td key={column.id}>{displayValue(row[column.name])}</td>)}</tr>)}</tbody></table></div></div> : null}
              {qualityReport ? <section className="quality-panel" aria-labelledby="quality-heading"><div className="quality-heading"><div><p className="eyebrow">Quality check</p><h3 id="quality-heading">Dataset health</h3></div><div className={`quality-score ${qualityReport.score < 70 ? "quality-score-warning" : ""}`}><strong>{qualityReport.score}</strong><span>/100</span></div></div><div className="quality-metrics"><span><strong>{qualityReport.issueCount.toLocaleString()}</strong> issues</span><span><strong>{qualityReport.totalMissing.toLocaleString()}</strong> missing</span><span><strong>{qualityReport.duplicateRows.toLocaleString()}</strong> duplicates</span><span><strong>{qualityReport.outlierCells.toLocaleString()}</strong> outliers</span></div>{visibleAnomalies.length ? <div className="anomaly-list" aria-label="Detected dataset issues">{visibleAnomalies.map((anomaly) => <article className={`anomaly-item anomaly-${anomaly.severity}`} key={anomaly.id}><div><strong>{anomaly.message}</strong><p>{anomaly.explanation}</p></div><span>{anomaly.kind.replaceAll("_", " ")}</span></article>)}</div> : <p className="cleaning-note">No potential issues detected in the current checks.</p>}{qualityReport.anomalies.length > visibleAnomalies.length ? <p className="quality-more">Showing 12 of {qualityReport.anomalies.length} detected signals.</p> : null}{canClean ? <button className="button button-outline safe-fix-button" type="button" onClick={applySafeFixes}>Apply safe fixes</button> : null}</section> : null}
              {canClean ? <section className="cleaning-tools" aria-labelledby="cleaning-heading"><div className="cleaning-heading"><div><p className="eyebrow">Clean dataset</p><h3 id="cleaning-heading">Make a safe first pass.</h3></div><button className="quiet-button" type="button" onClick={undoCleaning} disabled={!cleaningHistory.length}>Undo last</button></div><label className="field-label" htmlFor="clean-column">Column</label><select id="clean-column" value={cleanColumn} onChange={(event) => setCleanColumn(event.target.value)}>{columns.map((column) => <option key={column.id} value={column.name}>{column.name}</option>)}</select><div className="cleaning-actions"><button type="button" onClick={() => applyOperation({ type: "text_transform", column: cleanColumn, transform: "trim" })}>Trim text</button><button type="button" onClick={() => applyOperation({ type: "text_transform", column: cleanColumn, transform: "lowercase" })}>Lowercase</button><button type="button" onClick={() => applyOperation({ type: "text_transform", column: cleanColumn, transform: "uppercase" })}>Uppercase</button><button type="button" onClick={() => applyOperation({ type: "drop_missing", column: cleanColumn })}>Drop missing</button><button type="button" onClick={() => applyOperation({ type: "remove_duplicates", keep: "first" })}>Remove duplicates</button></div><div className="fill-control"><input aria-label={`Value for missing ${cleanColumn}`} value={fillValue} onChange={(event) => setFillValue(event.target.value)} placeholder="Fill missing with..." /><button type="button" onClick={() => applyOperation({ type: "fill_missing", column: cleanColumn, value: fillValue })} disabled={!fillValue}>Fill missing</button></div>{cleaningHistory.length ? <ol className="operation-history" aria-label="Cleaning history">{cleaningHistory.map((entry, index) => <li key={`${entry.operation.type}-${index}`}><span>{entry.operation.type.replaceAll("_", " ")}</span><small>{entry.affectedRows.toLocaleString()} rows · {entry.affectedCells.toLocaleString()} cells</small></li>)}</ol> : <p className="cleaning-note">Changes are applied to an active copy. Your original file stays unchanged.</p>}</section> : null}
            </section>
            <section className="workspace-panel conversion-panel">
              <div className="panel-heading"><div><p className="eyebrow">Output</p><h2>Convert to</h2></div><span className="local-badge">Local only</span></div>
              <label className="field-label" htmlFor="target-format">Format</label>
              <select id="target-format" value={targetFormat} onChange={(event) => setTargetFormat(event.target.value as FormatId)} disabled={isBusy || !targets.length}>{targets.map((target) => <option key={target} value={target}>{formatRegistry.get(target)?.name}</option>)}</select>
              {(targetFormat === "csv" || targetFormat === "tsv" || targetFormat === "txt") ? <><label className="field-label" htmlFor="delimiter">Delimiter</label><select id="delimiter" value={delimiter} onChange={(event) => setDelimiter(event.target.value)}><option value=",">Comma (,)</option><option value="\t">Tab</option><option value=";">Semicolon (;)</option><option value="|">Pipe (|)</option></select></> : null}
              {targetFormat === "json" ? <label className="checkbox-label"><input type="checkbox" checked={pretty} onChange={(event) => setPretty(event.target.checked)} /> Pretty-print JSON</label> : null}
              {status === "error" ? <div className="status-message status-error" role="alert">{error}</div> : null}
              {status === "complete" && result ? <div className="status-message status-success" role="status"><strong>Conversion complete</strong><span>{result.filename} · {formatBytes(result.size)}</span><button className="button button-primary" type="button" onClick={() => downloadConversion(result)}>Download file <span aria-hidden="true">-&gt;</span></button></div> : null}
              {status === "complete" && streamedResult ? <div className="status-message status-success" role="status"><strong>Conversion complete</strong><span>{streamedResult.filename} · {streamedResult.rowsWritten.toLocaleString()} rows written directly to disk</span></div> : null}
              {isLargeFile && sourceFormat && !largeFileSupported && status !== "error" ? <div className="status-message status-error" role="alert">Large-file mode does not support this input/output combination yet.</div> : null}
              {status !== "complete" ? <button className={`button ${status === "converting" && isLargeFile ? "button-outline" : "button-primary"} convert-button`} type="button" onClick={() => status === "converting" && isLargeFile ? cancelConversion() : void handleConvert()} disabled={isBusy && !isLargeFile || !targets.length || isLargeFile && !largeFileSupported}>{status === "converting" ? isLargeFile ? "Cancel conversion" : "Converting..." : isLargeFile ? "Convert & save to disk" : "Convert & download"}<span aria-hidden="true">-&gt;</span></button> : <button className="button button-outline convert-button" type="button" onClick={reset}>Convert another file</button>}
              <p className="panel-note">Conversion and cleaning happen locally in this browser. Dataset values are not uploaded or stored.</p>
            </section>
          </div>
        )}
        {file && status !== "error" ? <button className="start-over" type="button" onClick={reset}>Start over</button> : null}
      </section>
    </main>
  );
}
