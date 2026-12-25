import { LOGO_LIMITS } from "../constants/LOGO_LIMITS.ts";
import type { ILogoSize } from "../interfaces/ILogoSize.ts";

/** The marker in front of every scan, `FF DA`, in Latin-1; the data of a scan never holds it. */
const SCAN = "\u00ff\u00da";

/**
 * The dimensions of a JPEG: walks from segment to segment to the start of the
 * frame. A file with more than `LOGO_LIMITS.scans` scans is refused with it:
 * every scan goes over the whole image, even an empty one of a few bytes.
 * Throws when a segment ends beyond the file.
 *
 * @param file - The bytes of the file.
 * @returns The dimensions, or `undefined` when the file has none before its picture data or too many scans.
 */
export function jpegSizeOf(file: Buffer): ILogoSize | undefined {
  if (hasTooManyScans(file)) return undefined;
  let offset = 2;
  while (file.readUInt8(offset) === 0xff) {
    const marker = file.readUInt8(offset + 1);
    if (isFrame(marker))
      return { width: file.readUInt16BE(offset + 7), height: file.readUInt16BE(offset + 5) };
    // A marker may be padded with any number of bytes 0xff.
    if (marker !== 0xff && !isInFront(marker)) return undefined;
    offset += marker === 0xff ? 1 : 2 + file.readUInt16BE(offset + 2);
  }
  return undefined;
}

/** Whether a marker starts a frame (`SOF0` to `SOF15`), whose segment states the dimensions. */
function isFrame(marker: number): boolean {
  return marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
}

/**
 * Whether a segment may stand in front of the frame: tables (`DHT`, `DAC`,
 * `DQT`, `DRI`), data of applications and comments, all with a length. The
 * decoder skips others, such as `FF 00`, without one, so who took the next
 * bytes for a length would read another file than the decoder.
 */
function isInFront(marker: number): boolean {
  return [0xc4, 0xcc, 0xdb, 0xdd, 0xfe].includes(marker) || (marker >= 0xe0 && marker <= 0xef);
}

/** Whether a file has more scans than a real one. */
function hasTooManyScans(file: Buffer): boolean {
  let scans = 0;
  for (let offset = file.indexOf(SCAN, 0, "latin1"); offset !== -1; scans += 1) {
    offset = file.indexOf(SCAN, offset + 2, "latin1");
  }
  return scans > LOGO_LIMITS.scans;
}
