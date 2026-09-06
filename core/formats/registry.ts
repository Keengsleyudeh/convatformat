import type { FormatId } from "../dataset/types";
import type { FormatDefinition } from "./types";

export const formatDefinitions: FormatDefinition[] = [
  { id: "csv", name: "CSV", extensions: [".csv"], mimeTypes: ["text/csv"], description: "Comma-separated values", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: true, supportsLargeFiles: true, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "json", name: "JSON", extensions: [".json"], mimeTypes: ["application/json", "text/json"], description: "Structured data", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: false, supportsLargeFiles: false, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "jsonl", name: "JSON Lines", extensions: [".jsonl", ".ndjson"], mimeTypes: ["application/x-ndjson"], description: "Line-delimited JSON records", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: true, supportsLargeFiles: true, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "tsv", name: "TSV", extensions: [".tsv"], mimeTypes: ["text/tab-separated-values"], description: "Tab-separated values", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: true, supportsLargeFiles: true, supportsMultipleSheets: false, binary: false }, implemented: true },
  { id: "txt", name: "Delimited text", extensions: [".txt"], mimeTypes: ["text/plain"], description: "Delimited plain text", capabilities: { canRead: true, canWrite: true, canPreview: true, supportsStreaming: false, supportsLargeFiles: true, supportsMultipleSheets: false, binary: false }, implemented: true },
  ...(["xlsx", "xls", "parquet", "feather", "arrow", "yaml", "xml"] as FormatId[]).map((id) => ({ id, name: id.toUpperCase(), extensions: [`.${id}`], mimeTypes: [], description: "Available in a future adapter", capabilities: { canRead: false, canWrite: false, canPreview: false, supportsStreaming: false, supportsLargeFiles: false, supportsMultipleSheets: false, binary: ["xlsx", "xls", "parquet", "feather", "arrow"].includes(id), }, implemented: false })),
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
