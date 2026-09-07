import { dump, load } from "js-yaml";
import { ConversionError } from "../../core/errors";
import { recordsToDataset } from "../../core/dataset/normalize";
import type { ParsedData, Row } from "../../core/dataset/types";
import type { FormatAdapter, WriteOptions } from "../../core/formats/types";

function isRecordArray(value: unknown): value is Row[] {
  return Array.isArray(value) && value.every((item) => item !== null && typeof item === "object" && !Array.isArray(item));
}

export const yamlAdapter: FormatAdapter = {
  id: "yaml",
  async parse(file: File): Promise<ParsedData> {
    try {
      const value: unknown = load(await file.text());
      if (isRecordArray(value)) return recordsToDataset(value, "yaml", { filename: file.name, format: "yaml", fileSize: file.size });
      return { kind: "structured", value, metadata: { filename: file.name, format: "yaml", fileSize: file.size } };
    } catch (cause) {
      throw new ConversionError("PARSE_ERROR", "We couldn't read this YAML file. Check its indentation and structure.", cause);
    }
  },
  async write(data: ParsedData, options: WriteOptions = {}): Promise<Blob> {
    try {
      const value = data.kind === "tabular" ? data.rows : data.value;
      return new Blob([dump(value, { indent: options.indent ?? 2, noRefs: true })], { type: "application/yaml;charset=utf-8" });
    } catch (cause) {
      throw new ConversionError("EXPORT_ERROR", "We couldn't create the YAML file.", cause);
    }
  },
};
