import type { CellValue, Column, DataType, Dataset, FormatId, Row, StructuredData } from "./types";

export function inferDataType(value: CellValue): DataType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (typeof value === "boolean") return "boolean";
  if (typeof value === "number") return Number.isInteger(value) ? "integer" : "float";
  if (typeof value === "object") return "object";
  return "string";
}

function uniqueColumnNames(rows: Row[]): string[] {
  const names = rows.flatMap((row) => Object.keys(row));
  return [...new Set(names)];
}

export function recordsToDataset(rows: Row[], format: FormatId, metadata: Dataset["metadata"]): Dataset {
  const names = uniqueColumnNames(rows);
  const columns: Column[] = names.map((name, index) => {
    const values = rows.map((row) => row[name] ?? null);
    const nonNull = values.find((value) => value !== null);
    return {
      id: `column-${index}`,
      name,
      index,
      dataType: nonNull === undefined ? "null" : inferDataType(nonNull),
      nullable: values.some((value) => value === null),
    };
  });

  return {
    kind: "tabular",
    columns,
    rows,
    metadata: { ...metadata, format, rowCount: rows.length, columnCount: names.length },
  };
}

export function valuesToDataset(values: unknown[][], format: FormatId, metadata: Dataset["metadata"], hasHeader = true): Dataset {
  const firstRow = values[0] ?? [];
  const headers = hasHeader
    ? firstRow.map((value, index) => String(value || `column_${index + 1}`))
    : firstRow.map((_, index) => `column_${index + 1}`);
  const dataRows = hasHeader ? values.slice(1) : values;
  const rows = dataRows.map((valuesRow) => Object.fromEntries(headers.map((header, index) => [header, valuesRow[index] ?? null])) as Row);
  return recordsToDataset(rows, format, metadata);
}

export function datasetToStructured(dataset: Dataset): StructuredData {
  return { kind: "structured", value: dataset.rows, metadata: dataset.metadata };
}
