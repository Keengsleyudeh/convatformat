import type { CellValue, DataType, Dataset, Row } from "../dataset/types";

export type CleaningOperation =
  | { type: "drop_missing"; column?: string }
  | { type: "fill_missing"; column: string; value: CellValue }
  | { type: "remove_duplicates"; keep: "first" | "last" }
  | { type: "text_transform"; column: string; transform: "trim" | "lowercase" | "uppercase" }
  | { type: "rename_column"; column: string; nextName: string }
  | { type: "change_type"; column: string; dataType: Exclude<DataType, "object" | "array" | "unknown"> };

export interface CleaningResult {
  dataset: Dataset;
  operation: CleaningOperation;
  affectedRows: number;
  affectedCells: number;
}

export interface CleaningHistoryEntry {
  operation: CleaningOperation;
  affectedRows: number;
  affectedCells: number;
}

export function isMissing(value: unknown): boolean {
  return value === null || value === undefined || (typeof value === "string" && value.trim() === "");
}

export function cloneRows(rows: Row[]): Row[] {
  return rows.map((row) => ({ ...row }));
}
