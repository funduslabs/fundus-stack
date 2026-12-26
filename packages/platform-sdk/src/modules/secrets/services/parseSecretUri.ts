import type { ISecretUri } from "../interfaces/ISecretUri.ts";
import { isSecretName } from "./isSecretName.ts";
import { isSecretPath } from "./isSecretPath.ts";

const SCHEME = "secret://";

/**
 * Parses a secret reference, `secret://<folder>/<NAME>`: the folder's path
 * without its leading `/`, then the name, such as
 * `secret://payments/db/DB_PASSWORD`, or `secret://DB_PASSWORD` for a secret
 * at the top level.
 *
 * Returns `undefined` for anything else: another scheme, a folder that is
 * not a path of `isSecretPath`, a name that is not one of `isSecretName`, a
 * query or a fragment.
 *
 * @param text - The reference text, such as from a stored record.
 * @returns The parsed reference, or `undefined` when the text is not a valid reference.
 */
export function parseSecretUri(text: string): ISecretUri | undefined {
  if (!text.startsWith(SCHEME)) return undefined;
  const rest = text.slice(SCHEME.length);
  const slash = rest.lastIndexOf("/");
  if (slash === 0) return undefined;
  const folder = `/${slash === -1 ? "" : rest.slice(0, slash)}`;
  const name = rest.slice(slash + 1);
  if (!isSecretName(name) || !isSecretPath(folder)) return undefined;
  return { folder, name };
}
