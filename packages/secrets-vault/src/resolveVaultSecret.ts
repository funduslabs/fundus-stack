import {
  formatSecretReference,
  parseSecretReference,
  type IResolvedSecret,
  type ISecretResolveContext,
  type IVaultSecretReference,
} from "@fundusstack/secrets";
import { authorizePath } from "./authorizePath.ts";
import { fieldOf } from "./fieldOf.ts";
import type { VaultProviderContext } from "./interfaces/VaultProviderContext.ts";
import { issueDynamicSecret } from "./issueDynamicSecret.ts";
import { malformedReference } from "./malformedReference.ts";
import { readKvSecret } from "./readKvSecret.ts";
import { revokeVaultLease } from "./revokeVaultLease.ts";

/** Resolves a `vault://` reference: a KV v2 field, or a field of a newly issued dynamic secret with its lease. */
export async function resolveVaultSecret(
  provider: VaultProviderContext,
  input: IVaultSecretReference,
  context: ISecretResolveContext,
): Promise<IResolvedSecret> {
  const reference = parseSecretReference(formatSecretReference(input));
  if (reference?.scheme !== "vault") throw malformedReference("The secret reference is malformed.");
  const subject = formatSecretReference(reference);
  const { mount, path } = reference;
  const authorized = authorizePath({
    config: provider.config,
    tenantId: context.tenantId,
    mount,
    path,
    subject,
  });
  if (authorized.kind === "kv") {
    const secret = await readKvSecret(provider, reference, context);
    return {
      value: fieldOf({ data: secret.data, field: reference.field, subject }),
      version: String(secret.version),
    };
  }
  if (reference.version !== undefined) throw malformedReference("Only KV secrets have versions.");
  const secret = await issueDynamicSecret(provider, reference, context);
  const { id, renewable, expiresAt } = secret.lease;
  try {
    return {
      value: fieldOf({ data: secret.data, field: reference.field, subject }),
      expiresAt,
      lease: { id, isRenewable: renewable },
    };
  } catch (error) {
    await revokeVaultLease(provider, { id, subject }).catch(() => undefined);
    throw error;
  }
}
