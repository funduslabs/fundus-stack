import type { IWebhookSubscription } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import type { IUseRotateSecretArgs } from "../interfaces/IUseRotateSecretArgs.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";

/**
 * Rotates the secret of a subscription (`POST /webhook-subscriptions/{id}/rotate-secret`),
 * without an `Idempotency-Key`, so the platform keeps no copy of the answer
 * for replays. The new secret leaves the mutation through `onRotated`,
 * never as its result, so it does not stay in the mutation cache.
 *
 * @param args What gets the new secret and what reports a failure.
 * @returns The mutation, which takes the subscription.
 */
export function useRotateSecret({
  onRotated,
  onError,
}: IUseRotateSecretArgs): UseMutationResult<void, Error, Pick<IWebhookSubscription, "id">> {
  const { client } = usePlatformClient();
  const refresh = useRefreshWebhooks();
  return useMutation({
    mutationFn: async ({ id }: Pick<IWebhookSubscription, "id">) => {
      const rotated = valueOrThrow(await client.webhookSubscriptions.rotateSecret(id));
      onRotated(rotated.secret);
    },
    onSuccess: () => void refresh(),
    onError,
  });
}
