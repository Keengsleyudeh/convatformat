import { ConversionError } from "../../core/errors";
import { recordsToDataset } from "../../core/dataset/normalize";
import type { ParsedData, Row } from "../../core/dataset/types";
import type { FormatAdapter, WriteOptions } from "../../core/formats/types";

export const jsonAdapter: FormatAdapter = {
  id: "json",
  async parse(file: File): Promise<ParsedData> {
    try {
      const value: unknown = JSON.parse(await file.text());
      if (Array.isArray(value) && value.every((item) => item && typeof item === "object" && !Array.isArray(item))) {
        return recordsToDataset(value as Row[], "json", { filename: file.name, format: "json", fileSize: file.size });
      }
      return { kind: "structured", value, metadata: { filename: file.name, format: "json", fileSize: file.size } };
    } catch (cause) {
      throw new ConversionError("PARSE_ERROR", "We couldn't read this JSON file. Check that the file contains valid JSON.", cause);
    }
  },
  async write(data: ParsedData, options: WriteOptions = {}): Promise<Blob> {
    const value = data.kind === "tabular" ? data.rows : data.value;
    try {
      const text = JSON.stringify(value, null, options.pretty === false ? undefined : options.indent ?? 2);
      return new Blob([text], { type: "application/json;charset=utf-8" });
    } catch (cause) {
      throw new ConversionError("EXPORT_ERROR", "We couldn't create the JSON file.", cause);
    }
  },
};
