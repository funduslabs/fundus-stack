import type { ISecretEntry } from "@fundusstack/server-sdk/secrets";
import { isEntryBindable } from "./isEntryBindable.ts";

/**
 * What a source says about an entry, as attributes of `secret-entries`.
 *
 * @param entryPath - Where the entry is.
 * @param entry - The entry.
 * @returns The attributes, without a reference.
 */
export function entryAttributesOf(entryPath: string, entry: ISecretEntry): Record<string, unknown> {
  const { kind, name, version, updatedAt } = entry;
  return {
    kind,
    name,
    path: entryPath,
    isBindable: isEntryBindable(entry),
    ...(version === undefined ? {} : { version }),
    ...(updatedAt === undefined ? {} : { updatedAt: updatedAt.toISOString() }),
  };
}
