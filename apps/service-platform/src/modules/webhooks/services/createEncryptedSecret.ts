import { createWebhookSecret } from "@fundusstack/server-sdk/webhooks";
import { keyRingOf } from "../../../services/keyRingOf.ts";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { encryptSecret } from "../../../services/encryptSecret.ts";
import type { ICreateEncryptedSecretArgs } from "../interfaces/ICreateEncryptedSecretArgs.ts";
import { webhookSecretBindingOf } from "./webhookSecretBindingOf.ts";

/**
 * A new signing secret of a subscription, plain and encrypted with the
 * tenant's data key, bound to the subscription (`webhookSecretBindingOf`).
 *
 * @param input - The tenant and the subscription.
 * @returns The plain secret, shown once, and its ciphertext, or why it could not be encrypted.
 */
export async function createEncryptedSecret(
  input: ICreateEncryptedSecretArgs,
): Promise<IResult<{ secret: string; encrypted: string }, IRequestError>> {
  const secret = createWebhookSecret();
  const ring = await keyRingOf(input.tenantId);
  if (!ring.isOk) return ring;
  const keyRing = ring.value;
  const encrypted = encryptSecret({
    keyRing,
    plaintext: secret,
    associatedData: webhookSecretBindingOf(input.tenantId, input.subscriptionId),
  });
  return encrypted.isOk ? ok({ secret, encrypted: encrypted.value }) : encrypted;
}
