import Papa from "papaparse";
import type { DetectionResult } from "../formats/types";
import type { FormatId } from "../dataset/types";

const extensionMap: Record<string, FormatId> = {
  csv: "csv", json: "json", jsonl: "jsonl", ndjson: "jsonl", tsv: "tsv", txt: "txt",
  xlsx: "xlsx", xls: "xls", yaml: "yaml", yml: "yaml", xml: "xml",
};

function extensionOf(name: string): string {
  return name.toLowerCase().split(".").pop() ?? "";
}

function looksLikeJsonLines(text: string): boolean {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  return lines.length > 1 && lines.every((line) => {
    try { JSON.parse(line); return true; } catch { return false; }
  });
}

function detectDelimiter(text: string): string | undefined {
  const sample = text.split(/\r?\n/).filter(Boolean).slice(0, 5);
  const candidates = [",", "\t", ";", "|"];
  const scores = candidates.map((delimiter) => ({ delimiter, score: sample.reduce((total, line) => total + (line.split(delimiter).length - 1), 0) }));
  const best = scores.sort((a, b) => b.score - a.score)[0];
  return best && best.score > 0 ? best.delimiter : undefined;
}

export async function detectFormat(file: File): Promise<DetectionResult> {
  const extension = extensionOf(file.name);
  const extensionFormat = extensionMap[extension];
  if (extensionFormat === "xlsx" || extensionFormat === "xls" || extensionFormat === "yaml" || extensionFormat === "xml") {
    return { format: extensionFormat, confidence: "high", reason: `${extensionFormat.toUpperCase()} extension detected` };
  }
  const text = await file.slice(0, 64 * 1024).text();
  const trimmed = text.trim();

  if (extensionFormat === "json" || (!extensionFormat && (trimmed.startsWith("{") || trimmed.startsWith("[")))) {
    try {
      JSON.parse(trimmed);
      return { format: "json", confidence: "high", reason: "Valid JSON content" };
    } catch {
      if (looksLikeJsonLines(trimmed)) return { format: "jsonl", confidence: "high", reason: "Each non-empty line is valid JSON" };
      if (extensionFormat === "json") throw new Error("Invalid JSON");
    }
  }

  if (extensionFormat === "jsonl" || (!extensionFormat && looksLikeJsonLines(trimmed))) {
    return { format: "jsonl", confidence: extensionFormat ? "high" : "medium", reason: "Line-delimited JSON records" };
  }

  const delimiter = extensionFormat === "tsv" ? "\t" : extensionFormat === "csv" ? "," : detectDelimiter(text);
  if (extensionFormat === "csv" || extensionFormat === "tsv" || extensionFormat === "txt" || delimiter) {
    const parsed = Papa.parse<string[]>(text, { delimiter: delimiter ?? "", preview: 5 });
    if (!parsed.errors.length && parsed.data.length > 0) {
      return { format: extensionFormat ?? (delimiter === "\t" ? "tsv" : "txt"), confidence: extensionFormat ? "high" : "medium", reason: delimiter ? `Detected ${delimiter === "\t" ? "tab" : "delimiter"}-separated text` : "Delimited text content", delimiter };
    }
  }

  throw new Error("Unsupported file format");
}
