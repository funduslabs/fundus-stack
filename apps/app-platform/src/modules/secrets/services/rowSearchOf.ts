import type { ISecretRow } from "../interfaces/ISecretRow.ts";
import { folderSearchOf } from "./folderSearchOf.ts";

/**
 * The search parameters of `/organization/secrets` that open a row.
 *
 * @param row The folder or secret.
 * @returns The parameters; `undefined` for an entry of a source that cannot be opened.
 */
export function rowSearchOf({ kind, target }: ISecretRow): Record<string, string> | undefined {
  if (target === undefined) return undefined;
  return kind === "folder" ? folderSearchOf(target) : { reference: target };
}
