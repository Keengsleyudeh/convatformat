import type { FormatId } from "../dataset/types";
import { formatRegistry } from "./registry";

const coreFormats: FormatId[] = ["csv", "json", "jsonl", "tsv", "txt", "xlsx", "xls", "yaml", "xml"];

export function getCompatibleTargets(source: FormatId): FormatId[] {
  return coreFormats.filter((target) => target !== source && isCompatible(source, target));
}

export function isCompatible(source: FormatId, target: FormatId): boolean {
  const sourceDefinition = formatRegistry.get(source);
  const targetDefinition = formatRegistry.get(target);
  return Boolean(sourceDefinition?.capabilities.canRead && targetDefinition?.capabilities.canWrite && source !== target);
}
