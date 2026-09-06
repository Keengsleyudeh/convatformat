export type ConversionErrorCode =
  | "UNSUPPORTED_FORMAT"
  | "INVALID_FILE"
  | "PARSE_ERROR"
  | "INVALID_STRUCTURE"
  | "UNSUPPORTED_CONVERSION"
  | "EXPORT_ERROR"
  | "CANCELLED"
  | "UNKNOWN_ERROR";

export class ConversionError extends Error {
  readonly code: ConversionErrorCode;
  readonly userMessage: string;

  constructor(code: ConversionErrorCode, userMessage: string, cause?: unknown) {
    super(userMessage, { cause });
    this.name = "ConversionError";
    this.code = code;
    this.userMessage = userMessage;
  }
}
