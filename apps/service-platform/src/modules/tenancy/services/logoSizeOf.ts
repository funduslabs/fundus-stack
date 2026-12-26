import { attemptSync } from "@fundusstack/platform-sdk/core";
import type { ILogoFormat } from "../interfaces/ILogoFormat.ts";
import type { ILogoSize } from "../interfaces/ILogoSize.ts";
import { jpegSizeOf } from "./jpegSizeOf.ts";
import { webpSizeOf } from "./webpSizeOf.ts";

/**
 * The dimensions an uploaded file states in its header, read before anything
 * is decoded. The conversion compares the dimensions of the decoded image with
 * the limit once more (`convertLogo`).
 *
 * @param bytes - The bytes of the file.
 * @param format - The format its content has.
 * @returns The dimensions, or `undefined` when the header is broken or states none.
 */
export function logoSizeOf(bytes: Uint8Array, format: ILogoFormat): ILogoSize | undefined {
  const file = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // Reading beyond the end of the file throws.
  const read = attemptSync(() => READERS[format](file));
  const size = read.isOk ? read.value : undefined;
  return size === undefined || size.width === 0 || size.height === 0 ? undefined : size;
}

/** The dimensions of a PNG, whose first chunk is always its header. */
function pngSizeOf(file: Buffer): ILogoSize | undefined {
  if (file.toString("latin1", 12, 16) !== "IHDR") return undefined;
  return { width: file.readUInt32BE(16), height: file.readUInt32BE(20) };
}

/** The reader of the dimensions of each format. */
const READERS = { png: pngSizeOf, jpeg: jpegSizeOf, webp: webpSizeOf } as const;
