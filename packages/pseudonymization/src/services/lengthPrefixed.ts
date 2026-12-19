/**
 * The fields as UTF-8, each preceded by its byte length (4 bytes, big endian), so no two lists encode alike.
 *
 * @param fields - The strings to encode, in order.
 * @returns The encoded bytes.
 */
export function lengthPrefixed(fields: readonly string[]): Buffer {
  const parts: Buffer[] = [];
  for (const field of fields) {
    const bytes = Buffer.from(field, "utf8");
    const length = Buffer.alloc(4);
    length.writeUInt32BE(bytes.length);
    parts.push(length, bytes);
  }
  return Buffer.concat(parts);
}
