import { adapters } from "../../converters";
import { ConversionError } from "../errors";
import type { FormatId } from "../dataset/types";
import type { ParsedData } from "../dataset/types";
import { getCompatibleTargets, isCompatible } from "../formats/compatibility";
import { formatRegistry } from "../formats/registry";
import type { ConversionResult, ParseOptions, WriteOptions } from "../formats/types";

function replaceExtension(filename: string, target: FormatId): string {
  const base = filename.replace(/\.[^./\\]+$/, "") || "converted-file";
  const extension = target === "jsonl" ? "jsonl" : target;
  return `${base}.${extension}`;
}

export interface ConvertInput {
  file: File;
  sourceFormat: FormatId;
  targetFormat: FormatId;
  parseOptions?: ParseOptions;
  writeOptions?: WriteOptions;
}

export async function convert(input: ConvertInput): Promise<ConversionResult> {
  const { file, sourceFormat, targetFormat } = input;
  if (!file) throw new ConversionError("INVALID_FILE", "Choose a file before converting.");
  if (!isCompatible(sourceFormat, targetFormat)) {
    throw new ConversionError("UNSUPPORTED_CONVERSION", `This conversion is not available yet. Choose one of: ${getCompatibleTargets(sourceFormat).join(", ") || "no compatible formats"}.`);
  }
  const sourceAdapter = adapters[sourceFormat];
  const targetAdapter = adapters[targetFormat];
  if (!sourceAdapter || !targetAdapter) throw new ConversionError("UNSUPPORTED_FORMAT", "This format is not available yet.");

  try {
    const parsed = await sourceAdapter.parse(file, input.parseOptions);
    return convertParsedData(parsed, file.name, sourceFormat, targetFormat, input.writeOptions, targetAdapter);
  } catch (cause) {
    if (cause instanceof ConversionError) throw cause;
    throw new ConversionError("UNKNOWN_ERROR", "We couldn't convert this file. Check its contents and try again.", cause);
  }
}

export async function convertParsedData(data: ParsedData, filename: string, sourceFormat: FormatId, targetFormat: FormatId, writeOptions?: WriteOptions, targetAdapter = adapters[targetFormat]): Promise<ConversionResult> {
  if (!isCompatible(sourceFormat, targetFormat)) {
    throw new ConversionError("UNSUPPORTED_CONVERSION", `This conversion is not available yet. Choose one of: ${getCompatibleTargets(sourceFormat).join(", ") || "no compatible formats"}.`);
  }
  if (!targetAdapter) throw new ConversionError("UNSUPPORTED_FORMAT", "This output format is not available yet.");
  try {
    const blob = await targetAdapter.write(data, writeOptions);
    return { blob, filename: replaceExtension(filename, targetFormat), mimeType: blob.type, size: blob.size, format: targetFormat };
  } catch (cause) {
    if (cause instanceof ConversionError) throw cause;
    throw new ConversionError("EXPORT_ERROR", "We couldn't export the active dataset.", cause);
  }
}

export { replaceExtension };

// Exports the active dataset back into its own format (e.g. downloading a cleaned CSV as CSV).
export async function exportInSameFormat(data: ParsedData, filename: string, format: FormatId, writeOptions?: WriteOptions): Promise<ConversionResult> {
  const adapter = adapters[format];
  const definition = formatRegistry.get(format);
  if (!adapter || !definition?.capabilities.canWrite) {
    throw new ConversionError("UNSUPPORTED_FORMAT", "Downloading in this format is not available yet.");
  }
  try {
    const blob = await adapter.write(data, writeOptions);
    return { blob, filename: replaceExtension(filename, format), mimeType: blob.type, size: blob.size, format };
  } catch (cause) {
    if (cause instanceof ConversionError) throw cause;
    throw new ConversionError("EXPORT_ERROR", "We couldn't export the active dataset.", cause);
  }
}
