import type { FormatAdapter } from "../core/formats/types";
import { csvAdapter } from "./csv/adapter";
import { jsonAdapter } from "./json/adapter";
import { jsonlAdapter } from "./jsonl/adapter";
import { tsvAdapter } from "./tsv/adapter";
import { txtAdapter } from "./txt/adapter";
import { xlsAdapter } from "./xls/adapter";
import { xlsxAdapter } from "./xlsx/adapter";
import { yamlAdapter } from "./yaml/adapter";
import { xmlAdapter } from "./xml/adapter";

export const adapters: Record<string, FormatAdapter> = {
  csv: csvAdapter,
  json: jsonAdapter,
  jsonl: jsonlAdapter,
  tsv: tsvAdapter,
  txt: txtAdapter,
  xlsx: xlsxAdapter,
  xls: xlsAdapter,
  yaml: yamlAdapter,
  xml: xmlAdapter,
};
