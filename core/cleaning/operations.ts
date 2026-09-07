import type { CellValue, DataType, Dataset, Row } from "../dataset/types";
import { cloneRows, isMissing } from "./types";
import type { CleaningOperation, CleaningResult } from "./types";

function rebuildDataset(dataset: Dataset, rows: Row[], operation: CleaningOperation, affectedRows: number, affectedCells: number, columns = dataset.columns): CleaningResult {
  return {
    operation,
    affectedRows,
    affectedCells,
    dataset: {
      ...dataset,
      columns,
      rows,
      metadata: { ...dataset.metadata, rowCount: rows.length, columnCount: columns.length },
    },
  };
}

function convertValue(value: unknown, dataType: Exclude<DataType, "object" | "array" | "unknown">): unknown {
  if (isMissing(value)) return null;
  const text = String(value);
  if (dataType === "string") return text;
  if (dataType === "integer") {
    const parsed = Number.parseInt(text, 10);
    return Number.isNaN(parsed) ? value : parsed;
  }
  if (dataType === "float") {
    const parsed = Number.parseFloat(text);
    return Number.isNaN(parsed) ? value : parsed;
  }
  if (dataType === "boolean") {
    if (text.toLowerCase() === "true") return true;
    if (text.toLowerCase() === "false") return false;
  }
  return value;
}

export function applyCleaningOperation(dataset: Dataset, operation: CleaningOperation): CleaningResult {
  if (operation.type === "drop_missing") {
    const columns = operation.column ? [operation.column] : dataset.columns.map((column) => column.name);
    const rows = dataset.rows.filter((row) => !columns.some((column) => isMissing(row[column])));
    return rebuildDataset(dataset, cloneRows(rows), operation, dataset.rows.length - rows.length, 0);
  }

  if (operation.type === "fill_missing") {
    let affectedRows = 0;
    let affectedCells = 0;
    const rows = cloneRows(dataset.rows).map((row) => {
      if (!isMissing(row[operation.column])) return row;
      affectedRows += 1;
      affectedCells += 1;
      return { ...row, [operation.column]: operation.value };
    });
    return rebuildDataset(dataset, rows, operation, affectedRows, affectedCells);
  }

  if (operation.type === "remove_duplicates") {
    const seen = new Set<string>();
    const indexes = dataset.rows.map((_, index) => index);
    const orderedIndexes = operation.keep === "last" ? indexes.reverse() : indexes;
    const keepIndexes = new Set<number>();
    for (const index of orderedIndexes) {
      const key = JSON.stringify(dataset.rows[index]);
      if (!seen.has(key)) {
        seen.add(key);
        keepIndexes.add(index);
      }
    }
    const rows = dataset.rows.filter((_, index) => keepIndexes.has(index));
    return rebuildDataset(dataset, cloneRows(rows), operation, dataset.rows.length - rows.length, 0);
  }

  if (operation.type === "text_transform") {
    let affectedRows = 0;
    let affectedCells = 0;
    const rows = cloneRows(dataset.rows).map((row) => {
      const value = row[operation.column];
      if (typeof value !== "string") return row;
      const transformed = operation.transform === "trim" ? value.trim() : operation.transform === "lowercase" ? value.toLowerCase() : value.toUpperCase();
      if (transformed === value) return row;
      affectedRows += 1;
      affectedCells += 1;
      return { ...row, [operation.column]: transformed };
    });
    return rebuildDataset(dataset, rows, operation, affectedRows, affectedCells);
  }

  if (operation.type === "rename_column") {
    const rows: Row[] = dataset.rows.map((row) => {
      const nextRow: Row = { ...row };
      if (Object.prototype.hasOwnProperty.call(nextRow, operation.column)) {
        nextRow[operation.nextName] = nextRow[operation.column];
        delete nextRow[operation.column];
      }
      return nextRow;
    });
    const columns = dataset.columns.map((column) => column.name === operation.column ? { ...column, name: operation.nextName } : column);
    return rebuildDataset(dataset, rows, operation, 0, dataset.rows.length, columns);
  }

  let affectedRows = 0;
  let affectedCells = 0;
  const rows: Row[] = cloneRows(dataset.rows).map((row) => {
    const value = row[operation.column];
    const converted = convertValue(value, operation.dataType);
    if (converted === value) return row;
    affectedRows += 1;
    affectedCells += 1;
    return { ...row, [operation.column]: converted as CellValue };
  });
  const columns = dataset.columns.map((column) => column.name === operation.column ? { ...column, dataType: operation.dataType } : column);
  return rebuildDataset(dataset, rows, operation, affectedRows, affectedCells, columns);
}
