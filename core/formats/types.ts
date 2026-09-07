import type { FormatId, ParsedData } from "../dataset/types";

export interface FormatCapabilities {
  canRead: boolean;
  canWrite: boolean;
  canPreview: boolean;
  supportsStreaming: boolean;
  supportsLargeFiles: boolean;
  supportsMultipleSheets: boolean;
  binary: boolean;
}

export interface FormatDefinition {
  id: FormatId;
  name: string;
  extensions: string[];
  mimeTypes: string[];
  description: string;
  capabilities: FormatCapabilities;
  implemented: boolean;
}

export interface ParseOptions {
  delimiter?: string;
  hasHeader?: boolean;
  sheetName?: string;
}

export interface WriteOptions {
  delimiter?: string;
  includeHeaders?: boolean;
  pretty?: boolean;
  indent?: number;
  sheetName?: string;
}

export interface FormatAdapter {
  id: FormatId;
  parse(file: File, options?: ParseOptions): Promise<ParsedData>;
  write(data: ParsedData, options?: WriteOptions): Promise<Blob>;
}

export interface DetectionResult {
  format: FormatId;
  confidence: "high" | "medium" | "low";
  reason: string;
  delimiter?: string;
}

export interface ConversionResult {
  blob: Blob;
  filename: string;
  mimeType: string;
  size: number;
  format: FormatId;
}
