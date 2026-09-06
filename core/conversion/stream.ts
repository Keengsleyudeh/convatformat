import Papa from "papaparse";
import { ConversionError } from "../errors";
import type { FormatId } from "../dataset/types";

export interface StreamSink {
  write(chunk: string): Promise<void>;
  close(): Promise<void>;
  abort(reason?: unknown): Promise<void>;
}

export interface StreamConversionInput {
  file: File;
  sourceFormat: Extract<FormatId, "csv" | "tsv" | "txt" | "jsonl">;
  targetFormat: Extract<FormatId, "csv" | "tsv" | "txt" | "jsonl">;
  sink: StreamSink;
  delimiter?: string;
  signal?: AbortSignal;
  onProgress?: (progress: number) => void;
}

export interface StreamConversionResult {
  filename: string;
  format: FormatId;
  bytesRead: number;
  rowsWritten: number;
}

function outputExtension(format: FormatId): string {
  return format === "jsonl" ? "jsonl" : format;
}

function outputFilename(filename: string, target: FormatId): string {
  const base = filename.replace(/\.[^./\\]+$/, "") || "converted-file";
  return `${base}.${outputExtension(target)}`;
}

function stringifyCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  return typeof value === "object" ? JSON.stringify(value) : String(value);
}

function escapeDelimited(value: unknown, delimiter: string): string {
  const text = stringifyCell(value);
  return text.includes(delimiter) || /["\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function createFormatter(target: StreamConversionInput["targetFormat"], delimiter: string) {
  let firstRecord = true;
  let headers: string[] | undefined;

  return (record: Record<string, unknown>): string => {
    if (target === "jsonl") return `${JSON.stringify(record)}\n`;
    if (!headers) headers = Object.keys(record);
    const values = headers.map((header) => escapeDelimited(record[header], delimiter));
    if (target === "csv" || target === "tsv" || target === "txt") {
      const headerLine = firstRecord ? `${headers.map((header) => escapeDelimited(header, delimiter)).join(delimiter)}\n` : "";
      firstRecord = false;
      return `${headerLine}${values.join(delimiter)}\n`;
    }
    return "";
  };
}

function ensureNotAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new ConversionError("CANCELLED", "Conversion cancelled.");
}

async function streamJsonLines(input: StreamConversionInput, formatDelimiter: string): Promise<number> {
  const reader = input.file.stream().getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const formatter = createFormatter(input.targetFormat, formatDelimiter);
  let carry = "";
  let lineNumber = 0;
  let rowsWritten = 0;
  let bytesRead = 0;

  try {
    while (true) {
      ensureNotAborted(input.signal);
      const chunk = await reader.read();
      if (chunk.done) break;
      bytesRead += chunk.value.byteLength;
      carry += decoder.decode(chunk.value, { stream: true });
      const lines = carry.split(/\r?\n/);
      carry = lines.pop() ?? "";
      for (const line of lines) {
        lineNumber += 1;
        if (!line.trim()) continue;
        let value: unknown;
        try { value = JSON.parse(line); } catch (cause) { throw new ConversionError("PARSE_ERROR", `Line ${lineNumber} contains invalid JSON.`, cause); }
        if (!value || typeof value !== "object" || Array.isArray(value)) throw new ConversionError("INVALID_STRUCTURE", `Line ${lineNumber} is not a JSON record.`);
        await input.sink.write(formatter(value as Record<string, unknown>));
        rowsWritten += 1;
      }
      input.onProgress?.(Math.min(99, Math.round((bytesRead / Math.max(input.file.size, 1)) * 100)));
    }
    carry += decoder.decode();
    if (carry.trim()) {
      lineNumber += 1;
      let value: unknown;
      try { value = JSON.parse(carry); } catch (cause) { throw new ConversionError("PARSE_ERROR", `Line ${lineNumber} contains invalid JSON.`, cause); }
      if (!value || typeof value !== "object" || Array.isArray(value)) throw new ConversionError("INVALID_STRUCTURE", `Line ${lineNumber} is not a JSON record.`);
      await input.sink.write(formatter(value as Record<string, unknown>));
      rowsWritten += 1;
    }
    return rowsWritten;
  } finally {
    await reader.cancel();
  }
}

export async function streamConversion(input: StreamConversionInput): Promise<StreamConversionResult> {
  if (input.sourceFormat === "jsonl") {
    const rowsWritten = await streamJsonLines(input, input.delimiter ?? ",");
    await input.sink.close();
    return { filename: outputFilename(input.file.name, input.targetFormat), format: input.targetFormat, bytesRead: input.file.size, rowsWritten };
  }

  const delimiter = input.sourceFormat === "tsv" ? "\t" : input.delimiter ?? (input.sourceFormat === "csv" ? "," : ",");
  const formatter = createFormatter(input.targetFormat, input.targetFormat === "tsv" ? "\t" : input.delimiter ?? delimiter);
  let rowsWritten = 0;
  let bytesRead = 0;
  let sourceHeaders: string[] | undefined;
  let pending = Promise.resolve();

  await new Promise<void>((resolve, reject) => {
    Papa.parse<string[]>(input.file, {
      delimiter,
      skipEmptyLines: true,
      dynamicTyping: false,
      chunkSize: 1024 * 1024,
      chunk: (results, parser) => {
        parser.pause();
        bytesRead = Math.min(input.file.size, bytesRead + delimiter.length + results.data.length);
        pending = pending.then(async () => {
          ensureNotAborted(input.signal);
          const rows = results.data;
          if (!rows.length) return;
          if (!sourceHeaders) {
            sourceHeaders = rows[0].map((value, index) => String(value || `column_${index + 1}`));
            rows.shift();
          }
          for (const values of rows) {
            const record = Object.fromEntries(sourceHeaders.map((header, index) => [header, values[index] ?? null]));
            await input.sink.write(formatter(record));
            rowsWritten += 1;
          }
          input.onProgress?.(Math.min(99, Math.round((bytesRead / Math.max(input.file.size, 1)) * 100)));
        }).then(() => parser.resume()).catch((cause) => { parser.abort(); reject(cause); });
      },
      complete: () => { pending.then(() => resolve()).catch(reject); },
      error: (error) => reject(new ConversionError("PARSE_ERROR", "We couldn't read this delimited file.", error)),
    });
  });

  await input.sink.close();
  input.onProgress?.(100);
  return { filename: outputFilename(input.file.name, input.targetFormat), format: input.targetFormat, bytesRead: input.file.size, rowsWritten };
}
