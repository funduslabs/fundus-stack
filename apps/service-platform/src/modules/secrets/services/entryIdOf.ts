import { createHash } from "node:crypto";
import type { IEntryIdOfArgs } from "../interfaces/IEntryIdOfArgs.ts";

/**
 * The id of an entry of a source. Nothing of a source is stored, so the id
 * is derived: always the same for the same folder, path, name and kind, in
 * the form of a UUIDv7 whose time is that of the folder. It cannot be turned
 * back into the entry; its reference names it.
 *
 * @param input - The folder and the entry.
 * @returns The id.
 */
export function entryIdOf(input: IEntryIdOfArgs): string {
  const { origin, entryPath, name, kind } = input;
  const digest = createHash("sha256").update([origin.id, kind, entryPath, name].join("\n")).digest("hex");
  const time = origin.createdAt.getTime().toString(16).padStart(12, "0");
  // The variant 10 of RFC 9562 leaves two bits of its digit to the digest.
  const variant = (8 + (Number.parseInt(digest.slice(3, 4), 16) % 4)).toString(16);
  return [
    time.slice(0, 8),
    time.slice(8),
    `7${digest.slice(0, 3)}`,
    `${variant}${digest.slice(4, 7)}`,
    digest.slice(7, 19),
  ].join("-");
}
