import type { FormatId } from "../dataset/types";

const coreFormats: FormatId[] = ["csv", "json", "jsonl", "tsv", "txt"];

export function getCompatibleTargets(source: FormatId): FormatId[] {
  return coreFormats.filter((target) => target !== source && isCompatible(source, target));
}

export function isCompatible(source: FormatId, target: FormatId): boolean {
  return coreFormats.includes(source) && coreFormats.includes(target) && source !== target;
}
