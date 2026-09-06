import Papa from "papaparse";
import { ConversionError } from "../../core/errors";
import { recordsToDataset, valuesToDataset } from "../../core/dataset/normalize";
import type { Dataset, ParsedData, Row } from "../../core/dataset/types";
import type { FormatAdapter, ParseOptions, WriteOptions } from "../../core/formats/types";

export const csvAdapter: FormatAdapter = {
  id: "csv",
  async parse(file: File, options: ParseOptions = {}): Promise<Dataset> {
    const text = await file.text();
    const result = Papa.parse<string[]>(text, { header: false, delimiter: options.delimiter ?? "", skipEmptyLines: true });
    if (result.errors.length) throw new ConversionError("PARSE_ERROR", "We couldn't read this CSV file. Check its delimiter and quoting.");
    return valuesToDataset(result.data, "csv", { filename: file.name, format: "csv", fileSize: file.size, delimiter: result.meta.delimiter }, options.hasHeader ?? true);
  },
  async write(data: ParsedData, options: WriteOptions = {}): Promise<Blob> {
    const rows = data.kind === "tabular" ? data.rows : Array.isArray(data.value) ? data.value : null;
    if (!rows || !rows.every((row) => row && typeof row === "object" && !Array.isArray(row))) throw new ConversionError("INVALID_STRUCTURE", "CSV needs tabular data or an array of records.");
    return new Blob([Papa.unparse(rows, { delimiter: options.delimiter ?? ",", header: options.includeHeaders ?? true })], { type: "text/csv;charset=utf-8" });
  },
};

export function recordsDataset(rows: Record<string, unknown>[], format: "csv" | "tsv" | "txt", file?: File): Dataset {
  return recordsToDataset(rows as Row[], format, { filename: file?.name, format, fileSize: file?.size });
}
