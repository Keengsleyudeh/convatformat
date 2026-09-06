import { csvAdapter } from "../csv/adapter";
import type { FormatAdapter } from "../../core/formats/types";

export const txtAdapter: FormatAdapter = {
  id: "txt",
  parse: (file, options = {}) => csvAdapter.parse(file, { ...options, delimiter: options.delimiter ?? "," }).then((data) => ({ ...data, metadata: { ...data.metadata, format: "txt" } })),
  write: (data, options = {}) => csvAdapter.write(data, { ...options, delimiter: options.delimiter ?? "," }).then((blob) => new Blob([blob], { type: "text/plain;charset=utf-8" })),
};
