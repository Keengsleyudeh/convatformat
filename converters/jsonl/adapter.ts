import { ConversionError } from "../../core/errors";
import { recordsToDataset } from "../../core/dataset/normalize";
import type { ParsedData, Row } from "../../core/dataset/types";
import type { FormatAdapter } from "../../core/formats/types";

export const jsonlAdapter: FormatAdapter = {
  id: "jsonl",
  async parse(file: File): Promise<ParsedData> {
    const lines = (await file.text()).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const values: unknown[] = [];
    for (const [index, line] of lines.entries()) {
      try { values.push(JSON.parse(line)); } catch (cause) { throw new ConversionError("PARSE_ERROR", `Line ${index + 1} contains invalid JSON.`, cause); }
    }
    if (values.every((item) => item && typeof item === "object" && !Array.isArray(item))) {
      return recordsToDataset(values as Row[], "jsonl", { filename: file.name, format: "jsonl", fileSize: file.size });
    }
    return { kind: "structured", value: values, metadata: { filename: file.name, format: "jsonl", fileSize: file.size } };
  },
  async write(data: ParsedData): Promise<Blob> {
    const value = data.kind === "tabular" ? data.rows : data.value;
    if (!Array.isArray(value)) throw new ConversionError("INVALID_STRUCTURE", "JSON Lines output needs an array of records.");
    return new Blob([value.map((item) => JSON.stringify(item)).join("\n") + "\n"], { type: "application/x-ndjson;charset=utf-8" });
  },
};
