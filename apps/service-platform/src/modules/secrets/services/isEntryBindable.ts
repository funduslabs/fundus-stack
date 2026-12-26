import { isSecretName, isSecretPath } from "@fundusstack/platform-sdk/secrets";
import { type ISecretEntry } from "@fundusstack/server-sdk/secrets";

/**
 * Whether the platform can use an entry of a source: a secret by a valid
 * name of an environment variable, a folder by a valid segment of a path.
 *
 * @param entry - The entry.
 * @returns `false` when no reference can name it.
 */
export function isEntryBindable(entry: Pick<ISecretEntry, "kind" | "name">): boolean {
  if (entry.kind === "secret") return isSecretName(entry.name);
  return !entry.name.includes("/") && isSecretPath(`/${entry.name}`);
}
