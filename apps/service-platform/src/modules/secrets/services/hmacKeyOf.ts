import type { IResult } from "@fundusstack/platform-sdk/core";
import { generateDataKey } from "@fundusstack/server-sdk/secrets";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IDatabaseContext } from "../../../interfaces/IDatabaseContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { decryptSecret } from "../../../services/decryptSecret.ts";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import { findSecretsHmacKey } from "../repositories/findSecretsHmacKey.ts";
import { insertSecretsHmacKey } from "../repositories/insertSecretsHmacKey.ts";
import { hmacKeyBindingOf } from "./hmacKeyBindingOf.ts";

/**
 * The key of a tenant for the HMACs of its secret values, made on first use.
 *
 * @param context - The trace of the work.
 * @param tenantId - The tenant.
 * @returns The key, or why it cannot be read.
 */
export async function hmacKeyOf(
  context: IDatabaseContext,
  tenantId: string,
): Promise<IResult<string, IRequestError>> {
  const keyRing = await keyRingOf(tenantId);
  if (!keyRing.isOk) return keyRing;
  const associatedData = hmacKeyBindingOf(tenantId);
  const created = encryptSecret({ keyRing: keyRing.value, plaintext: generateDataKey(), associatedData });
  if (!created.isOk) return created;
  const ciphertext = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const stored = await findSecretsHmacKey(transaction);
      if (stored !== undefined) return stored;
      await insertSecretsHmacKey(transaction, created.value);
      return (await findSecretsHmacKey(transaction)) ?? created.value;
    },
  });
  return decryptSecret({ keyRing: keyRing.value, ciphertext, associatedData });
}
