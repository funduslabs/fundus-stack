import { crc32 } from "node:zlib";

/** A chunk of a PNG: its length, type, data and checksum. */
function chunkOf(type: string, data: Buffer): Buffer {
  const content = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const [length, checksum] = [Buffer.alloc(4), Buffer.alloc(4)];
  length.writeUInt32BE(data.length);
  checksum.writeUInt32BE(crc32(content));
  return Buffer.concat([length, content, checksum]);
}

/** A PNG in black and white, one bit per pixel, with the compressed rows `data`. */
export function pngOf(input: {
  readonly width: number;
  readonly height: number;
  readonly data: Buffer;
}): Buffer {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(input.width, 0);
  header.writeUInt32BE(input.height, 4);
  header.writeUInt8(1, 8);
  return Buffer.concat([
    Buffer.from("\x89PNG\r\n\x1a\n", "latin1"),
    chunkOf("IHDR", header),
    chunkOf("IDAT", input.data),
    chunkOf("IEND", Buffer.alloc(0)),
  ]);
}
