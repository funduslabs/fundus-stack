import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { useState } from "react";
import type { IRotateSecret } from "../interfaces/IRotateSecret.ts";
import type { IUseRotateSecretArgs } from "../interfaces/IUseRotateSecretArgs.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";

/**
 * Rotates the secret of a subscription (`POST /webhook/subscriptions/{id}/rotate-secret`).
 * Not a TanStack mutation, so the new secret does not stay in the mutation
 * cache, and without an `Idempotency-Key`, so the platform keeps no copy of
 * the answer for replays.
 *
 * @param args The subscription, what gets the new secret and what reports a failure.
 * @returns What rotates the secret, and whether the platform has not answered yet.
 */
export function useRotateSecret({ subscription, onRotated, onError }: IUseRotateSecretArgs): IRotateSecret {
  const { client } = usePlatformClient();
  const refresh = useRefreshWebhooks();
  const [isPending, setIsPending] = useState(false);
  const run = async (): Promise<void> => {
    setIsPending(true);
    try {
      const rotated = await client.webhookSubscriptions.rotateSecret(subscription.id).then(valueOrThrow);
      onRotated(rotated.secret);
      void refresh();
    } catch (error) {
      onError(error);
    } finally {
      setIsPending(false);
    }
  };
  return { run, isPending };
}
