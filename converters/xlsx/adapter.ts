import * as XLSX from "xlsx";
import { ConversionError } from "../../core/errors";
import { valuesToDataset } from "../../core/dataset/normalize";
import type { ParsedData } from "../../core/dataset/types";
import type { FormatAdapter, ParseOptions, WriteOptions } from "../../core/formats/types";

const xlsxMimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

function getWorksheetRows(workbook: XLSX.WorkBook, sheetName?: string): { rows: unknown[][]; selectedSheet: string } {
  const selectedSheet = sheetName ?? workbook.SheetNames[0];
  const worksheet = workbook.Sheets[selectedSheet];
  if (!worksheet) throw new ConversionError("INVALID_STRUCTURE", "The selected spreadsheet sheet could not be found.");
  return {
    selectedSheet,
    rows: XLSX.utils.sheet_to_json<unknown[]>(worksheet, { header: 1, defval: null, raw: true }),
  };
}

export async function getSpreadsheetSheetNames(file: File): Promise<string[]> {
  const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", bookSheets: true });
  return workbook.SheetNames;
}

export const xlsxAdapter: FormatAdapter = {
  id: "xlsx",
  async parse(file: File, options: ParseOptions = {}): Promise<ParsedData> {
    try {
      const workbook = XLSX.read(await file.arrayBuffer(), { type: "array", cellDates: false, dense: true });
      const { rows, selectedSheet } = getWorksheetRows(workbook, options.sheetName);
      return valuesToDataset(rows, "xlsx", { filename: file.name, format: "xlsx", fileSize: file.size, sheetName: selectedSheet });
    } catch (cause) {
      if (cause instanceof ConversionError) throw cause;
      throw new ConversionError("PARSE_ERROR", "We couldn't read this spreadsheet. Check that the workbook is valid.", cause);
    }
  },
  async write(data: ParsedData, options: WriteOptions = {}): Promise<Blob> {
    if (data.kind !== "tabular") throw new ConversionError("INVALID_STRUCTURE", "Spreadsheet output needs tabular data.");
    try {
      const rows = [data.columns.map((column) => column.name), ...data.rows.map((row) => data.columns.map((column) => row[column.name] ?? null))];
      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.aoa_to_sheet(rows);
      XLSX.utils.book_append_sheet(workbook, worksheet, options.sheetName ?? "Sheet1");
      const bytes = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
      return new Blob([bytes], { type: xlsxMimeType });
    } catch (cause) {
      throw new ConversionError("EXPORT_ERROR", "We couldn't create the spreadsheet file.", cause);
    }
  },
};

export { xlsxMimeType };
