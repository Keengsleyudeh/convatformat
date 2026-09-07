import { XMLBuilder, XMLParser, XMLValidator } from "fast-xml-parser";
import { ConversionError } from "../../core/errors";
import type { FormatAdapter, WriteOptions } from "../../core/formats/types";
import type { ParsedData } from "../../core/dataset/types";

const xmlOptions = { ignoreAttributes: false, attributeNamePrefix: "@_", textNodeName: "#text", parseTagValue: false, parseAttributeValue: false, processEntities: false };

export const xmlAdapter: FormatAdapter = {
  id: "xml",
  async parse(file: File): Promise<ParsedData> {
    const text = await file.text();
    const validation = XMLValidator.validate(text);
    if (validation !== true) throw new ConversionError("PARSE_ERROR", "We couldn't read this XML file. Check its structure.");
    try {
      const value: unknown = new XMLParser(xmlOptions).parse(text);
      return { kind: "structured", value, metadata: { filename: file.name, format: "xml", fileSize: file.size } };
    } catch (cause) {
      throw new ConversionError("PARSE_ERROR", "We couldn't read this XML file. Check its structure.", cause);
    }
  },
  async write(data: ParsedData, options: WriteOptions = {}): Promise<Blob> {
    try {
      const value = data.kind === "tabular" ? { row: data.rows } : data.value;
      const output = new XMLBuilder({ ...xmlOptions, format: options.pretty !== false, indentBy: " ".repeat(options.indent ?? 2) }).build(value);
      return new Blob([output], { type: "application/xml;charset=utf-8" });
    } catch (cause) {
      throw new ConversionError("EXPORT_ERROR", "We couldn't create the XML file.", cause);
    }
  },
};
