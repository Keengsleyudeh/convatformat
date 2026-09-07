import type { FormatId } from "../dataset/types";
import type { FormatDefinition } from "./types";

export const formatDefinitions: FormatDefinition[] = [
  { id: "csv", name: "CSV", extensions: [".csv"], mimeTypes: ["text/csv"], description: "Comma-separated values", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: true, supportsLargeFiles: true, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "json", name: "JSON", extensions: [".json"], mimeTypes: ["application/json", "text/json"], description: "Structured data", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: false, supportsLargeFiles: false, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "jsonl", name: "JSON Lines", extensions: [".jsonl", ".ndjson"], mimeTypes: ["application/x-ndjson"], description: "Line-delimited JSON records", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: true, supportsLargeFiles: true, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "tsv", name: "TSV", extensions: [".tsv"], mimeTypes: ["text/tab-separated-values"], description: "Tab-separated values", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: true, supportsLargeFiles: true, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "txt", name: "Delimited text", extensions: [".txt"], mimeTypes: ["text/plain"], description: "Delimited plain text", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: false, supportsLargeFiles: true, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "xlsx", name: "XLSX", extensions: [".xlsx"], mimeTypes: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"], description: "Excel workbook", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: false, supportsLargeFiles: false, supportsMultipleSheets: true, binary: true }, implemented: true },
  { id: "xls", name: "XLS", extensions: [".xls"], mimeTypes: ["application/vnd.ms-excel"], description: "Legacy Excel workbook", capabilities: { canRead: true, canWrite: false, canPreview: true, supportsStreaming: false, supportsLargeFiles: false, supportsMultipleSheets: true, binary: true }, implemented: true },
  { id: "yaml", name: "YAML", extensions: [".yaml", ".yml"], mimeTypes: ["application/yaml", "text/yaml"], description: "Human-readable structured data", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: false, supportsLargeFiles: false, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "xml", name: "XML", extensions: [".xml"], mimeTypes: ["application/xml", "text/xml"], description: "Extensible markup", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: false, supportsLargeFiles: false, supportsMultipleSheets: false, binary: false }, implemented: true },
  ...(["parquet", "feather", "arrow"] as FormatId[]).map((id) => ({ id, name: id.toUpperCase(), extensions: [`.${id}`], mimeTypes: [], description: "Available in a future adapter", capabilities: { canRead: false, canWrite: false, canPreview: false, supportsStreaming: false, supportsLargeFiles: false, supportsMultipleSheets: false, binary: true }, implemented: false })),
];

export const formatRegistry = {
  get(id: FormatId) {
    return formatDefinitions.find((format) => format.id === id);
  },
  list() {
    return formatDefinitions;
  },
  implemented() {
    return formatDefinitions.filter((format) => format.implemented);
  },
};
