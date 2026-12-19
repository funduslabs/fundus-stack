import {
  formatSecretReference,
  type ISecretResolveContext,
  type IVaultSecretReference,
} from "@fundusstack/secrets";
import { z } from "zod";
import { encodeVaultPath } from "./encodeVaultPath.ts";
import type { KvSecret } from "./interfaces/KvSecret.ts";
import type { VaultProviderContext } from "./interfaces/VaultProviderContext.ts";
import { stringFieldsOf } from "./stringFieldsOf.ts";
import { unexpectedVaultAnswer } from "./unexpectedVaultAnswer.ts";
import { vaultErrorOf } from "./vaultErrorOf.ts";

/** The part of a KV v2 read the provider uses. */
const kvResponseSchema = z.object({
  data: z.object({
    data: z.record(z.string(), z.unknown()),
    metadata: z.object({ version: z.number().int().positive() }),
  }),
});

/** Reads a KV v2 secret, from the cache when it is fresh.
 *
 * @param provider - The configuration, client and cache of the provider.
 * @param reference - The `vault://` reference with mount, path and optional version.
 * @param context - The tenant that asks and the signal that aborts the request.
 * @returns The secret's fields and version; the error of the Vault answer when it cannot be read.
 */
export async function readKvSecret(
  provider: VaultProviderContext,
  reference: IVaultSecretReference,
  context: ISecretResolveContext,
): Promise<KvSecret> {
  const subject = formatSecretReference(reference);
  const key = `${context.tenantId}\u0000${reference.mount}/${reference.path}\u0000${reference.version ?? ""}`;
  const cached = provider.cache.get(key);
  if (cached !== undefined) return cached;
  const query = reference.version === undefined ? "" : `?version=${reference.version}`;
  const response = await provider.client.request({
    method: "GET",
    path: `${reference.mount}/data/${encodeVaultPath(reference.path)}${query}`,
    signal: context.signal,
  });
  if (response.status !== 200) throw vaultErrorOf(response.status, subject);
  const parsed = kvResponseSchema.safeParse(response.body);
  if (!parsed.success) throw unexpectedVaultAnswer(subject);
  const secret = {
    data: stringFieldsOf(parsed.data.data.data),
    version: parsed.data.data.metadata.version,
  };
  provider.cache.set(key, secret);
  return secret;
}
