import type { ISecretSourceResult } from "@fundusstack/server-sdk/secrets";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { ROOT_PATH } from "../constants/ROOT_PATH.ts";
import type { IBoundSecret } from "../interfaces/IBoundSecret.ts";
import type { IBoundSourceSecret } from "../interfaces/IBoundSourceSecret.ts";
import { pathInSourceOf } from "./pathInSourceOf.ts";
import { readSourceValues } from "./readSourceValues.ts";

/**
 * Reads the values of the bound secrets that are in sources, each source
 * asked once for all of them, all at the same time.
 *
 * @param tenant - The tenant.
 * @param bound - The bound secrets; those of the internal store are left out.
 * @returns What the sources answered, by binding.
 */
export async function resolveSourceSecrets(
  tenant: ITenant,
  bound: readonly IBoundSecret[],
): Promise<ReadonlyMap<string, ISecretSourceResult>> {
  const ofSources = bound.filter((secret): secret is IBoundSourceSecret => secret.source !== null);
  const sourceIds = [...new Set(ofSources.map((secret) => secret.source.id))];
  const answered = await Promise.all(
    sourceIds.map(async (sourceId) => {
      const secrets = ofSources.filter((secret) => secret.source.id === sourceId);
      const [first] = secrets;
      if (first === undefined) return [];
      const results = await readSourceValues(tenant, first.source, secrets.map(locationOf));
      return secrets.flatMap((secret, index): [string, ISecretSourceResult][] => {
        const result = results[index];
        return result === undefined ? [] : [[secret.bindingId, result]];
      });
    }),
  );
  return new Map(answered.flat());
}

/** Where a secret is in its source. */
function locationOf(secret: IBoundSourceSecret): { readonly path: string; readonly name: string } {
  return { path: pathInSourceOf(secret.sourcePath, secret.entryPath ?? ROOT_PATH), name: secret.name };
}
