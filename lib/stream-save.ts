import { ConversionError } from "../core/errors";
import type { StreamSink } from "../core/conversion/stream";

interface SavePickerOptions {
  suggestedName?: string;
  types?: Array<{ description?: string; accept: Record<string, string[]> }>;
}

interface SavePickerWindow extends Window {
  showSaveFilePicker?: (options?: SavePickerOptions) => Promise<FileSystemFileHandle>;
}

export function canStreamSave(): boolean {
  return typeof window !== "undefined" && typeof (window as SavePickerWindow).showSaveFilePicker === "function";
}

export async function createFileStreamSink(filename: string, mimeType: string): Promise<StreamSink> {
  if (!canStreamSave()) throw new ConversionError("EXPORT_ERROR", "Large-file conversion requires a Chromium-based browser with local file saving enabled.");
  const picker = (window as SavePickerWindow).showSaveFilePicker;
  if (!picker) throw new ConversionError("EXPORT_ERROR", "This browser cannot save large conversions directly to disk.");
  let handle: FileSystemFileHandle;
  try {
    handle = await picker({ suggestedName: filename, types: [{ description: "Converted data", accept: { [mimeType]: [`.${filename.split(".").pop() ?? "txt"}`] } }] });
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === "AbortError") throw new ConversionError("CANCELLED", "Conversion cancelled.");
    throw new ConversionError("EXPORT_ERROR", "We couldn't open a local output file.", cause);
  }
  const writable = await handle.createWritable();
  return {
    write: async (chunk) => { await writable.write(chunk); },
    close: async () => { await writable.close(); },
    abort: async (reason) => { await writable.abort(reason); },
  };
}
