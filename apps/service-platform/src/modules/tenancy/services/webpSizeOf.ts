import type { ILogoSize } from "../interfaces/ILogoSize.ts";

/**
 * The largest dimensions a WebP states: of its canvas and of every picture in
 * it, because a picture is decoded whole, however small the canvas is.
 *
 * @param file - The bytes of the file.
 * @returns The dimensions, or `undefined` when the file states none.
 */
export function webpSizeOf(file: Buffer): ILogoSize | undefined {
  // Behind the header of the file.
  return largestOf(sizesIn(file.subarray(12)));
}

/** The dimensions that chunks state, those inside the frames of an animation included; a frame holds no others. */
function sizesIn(chunks: Buffer, isFrame = false): ILogoSize[] {
  const sizes: ILogoSize[] = [];
  let offset = 0;
  while (offset + 8 <= chunks.length) {
    const length = chunks.readUInt32LE(offset + 4);
    const chunk = chunks.subarray(offset, offset + 8 + length);
    const size = chunkSizeOf(chunk);
    if (size !== undefined) sizes.push(size);
    // The chunks of a frame stand behind its position, dimensions and duration.
    const hasPictures = !isFrame && chunk.toString("latin1", 0, 4) === "ANMF";
    if (hasPictures) sizes.push(...sizesIn(chunk.subarray(24), true));
    // Padded to an even length.
    offset += 8 + length + (length % 2);
  }
  return sizes;
}

/** The size with the most pixels. */
function largestOf(sizes: readonly ILogoSize[]): ILogoSize | undefined {
  return sizes.toSorted((a, b) => b.width * b.height - a.width * a.height)[0];
}

/** The dimensions a chunk states: extended, lossy or lossless; `undefined` for any other. */
function chunkSizeOf(chunk: Buffer): ILogoSize | undefined {
  const type = chunk.toString("latin1", 0, 4);
  if (type === "VP8X") return { width: chunk.readUIntLE(12, 3) + 1, height: chunk.readUIntLE(15, 3) + 1 };
  if (type === "VP8 ")
    return { width: chunk.readUInt16LE(14) % 16_384, height: chunk.readUInt16LE(16) % 16_384 };
  if (type !== "VP8L") return undefined;
  // Fourteen bits each, less one.
  const bits = chunk.readUInt32LE(9);
  return { width: (bits % 16_384) + 1, height: (Math.floor(bits / 16_384) % 16_384) + 1 };
}
