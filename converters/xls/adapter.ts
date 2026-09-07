import { getSpreadsheetSheetNames, xlsxAdapter } from "../xlsx/adapter";
import type { FormatAdapter } from "../../core/formats/types";

export const xlsAdapter: FormatAdapter = {
  id: "xls",
  parse: (file, options) => xlsxAdapter.parse(file, options).then((data) => ({ ...data, metadata: { ...data.metadata, format: "xls" } })),
  write: async () => { throw new Error("Legacy XLS output is not supported."); },
};

export { getSpreadsheetSheetNames };
