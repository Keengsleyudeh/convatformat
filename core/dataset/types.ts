export type FormatId =
  | "csv"
  | "json"
  | "jsonl"
  | "tsv"
  | "txt"
  | "xlsx"
  | "xls"
  | "parquet"
  | "feather"
  | "arrow"
  | "yaml"
  | "xml";

export type DataType =
  | "string"
  | "integer"
  | "float"
  | "boolean"
  | "date"
  | "datetime"
  | "null"
  | "object"
  | "array"
  | "unknown";

export type CellValue = string | number | boolean | null | Record<string, unknown> | unknown[];
export type Row = Record<string, CellValue>;

export interface Column {
  id: string;
  name: string;
  index: number;
  dataType: DataType;
  nullable: boolean;
}

export interface DatasetMetadata {
  filename?: string;
  format: FormatId;
  fileSize?: number;
  rowCount?: number;
  columnCount?: number;
  encoding?: string;
  delimiter?: string;
  sheetName?: string;
}

export interface Dataset {
  kind: "tabular";
  columns: Column[];
  rows: Row[];
  metadata: DatasetMetadata;
}

export interface StructuredData {
  kind: "structured";
  value: unknown;
  metadata: DatasetMetadata;
}

export type ParsedData = Dataset | StructuredData;
