import { adapters } from "../../converters";
import { ConversionError } from "../errors";
import type { FormatId } from "../dataset/types";
import { getCompatibleTargets, isCompatible } from "../formats/compatibility";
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
    const blob = await targetAdapter.write(parsed, input.writeOptions);
    return { blob, filename: replaceExtension(file.name, targetFormat), mimeType: blob.type, size: blob.size, format: targetFormat };
  } catch (cause) {
    if (cause instanceof ConversionError) throw cause;
    throw new ConversionError("UNKNOWN_ERROR", "We couldn't convert this file. Check its contents and try again.", cause);
  }
}

export { replaceExtension };
