import type { FormatAdapter } from "../core/formats/types";
import { csvAdapter } from "./csv/adapter";
import { jsonAdapter } from "./json/adapter";
import { jsonlAdapter } from "./jsonl/adapter";
import { tsvAdapter } from "./tsv/adapter";
import { txtAdapter } from "./txt/adapter";

export const adapters: Record<string, FormatAdapter> = {
  csv: csvAdapter,
  json: jsonAdapter,
  jsonl: jsonlAdapter,
  tsv: tsvAdapter,
  txt: txtAdapter,
};
