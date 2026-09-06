import { csvAdapter } from "../csv/adapter";
import type { FormatAdapter } from "../../core/formats/types";

export const tsvAdapter: FormatAdapter = {
  id: "tsv",
  parse: (file, options = {}) => csvAdapter.parse(file, { ...options, delimiter: "\t" }).then((data) => ({ ...data, metadata: { ...data.metadata, format: "tsv", delimiter: "\t" } })),
  write: (data, options = {}) => csvAdapter.write(data, { ...options, delimiter: "\t" }).then((blob) => new Blob([blob], { type: "text/tab-separated-values;charset=utf-8" })),
};
