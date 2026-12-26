import { isSecretName } from "@fundusstack/platform-sdk/secrets";
import type { ISecretPickerEntry } from "../../secretControls/interfaces/ISecretPickerEntry.ts";
import type { ISecretResource } from "../interfaces/ISecretResource.ts";
import { sourceLabelOf } from "./sourceLabelOf.ts";

/**
 * Secrets as entries of a picker. One whose name is no valid name of an
 * environment variable, which only a secret source can have, is not bindable.
 *
 * @param secrets The secrets of the platform.
 * @returns The entries, in the same order.
 */
export function toSecretEntries(secrets: readonly ISecretResource[]): readonly ISecretPickerEntry[] {
  return secrets.flatMap((secret) => {
    const { name, path } = secret.attributes;
    if (name === undefined || path === undefined) return [];
    return [{ kind: "secret", path, name, isBindable: isSecretName(name), ...sourceLabelOf(secret) }];
  });
}
