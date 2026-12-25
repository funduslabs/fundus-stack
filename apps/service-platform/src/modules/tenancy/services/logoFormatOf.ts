import type { ILogoFormat } from "../interfaces/ILogoFormat.ts";

/**
 * The format of an uploaded file by its first bytes, never by a name or a
 * type somebody sent with it.
 *
 * @param bytes - The bytes of the file.
 * @returns The format, or `undefined` for anything that is not accepted.
 */
export function logoFormatOf(bytes: Uint8Array): ILogoFormat | undefined {
  const start = Buffer.from(bytes.subarray(0, 12)).toString("latin1");
  if (start.startsWith("\x89PNG\r\n\x1a\n")) return "png";
  if (start.startsWith("\xff\xd8\xff")) return "jpeg";
  return start.startsWith("RIFF") && start.endsWith("WEBP") ? "webp" : undefined;
}
