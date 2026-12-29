import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import type { ICreateWebhookInput } from "../interfaces/ICreateWebhookInput.ts";
import type { IUseCreateWebhookArgs } from "../interfaces/IUseCreateWebhookArgs.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";

/**
 * Creates a webhook subscription (`POST /webhook-subscriptions`), without
 * an `Idempotency-Key`, so the platform keeps no copy of the answer, which
 * holds the secret, for replays. The secret leaves the mutation through
 * `onCreated`, never as its result, so it does not stay in the mutation
 * cache.
 *
 * @param args What reports the creation, what gets the created subscription, and what gets a refusal.
 * @returns The mutation; it settles once `onCreated` has the subscription.
 */
export function useCreateWebhook({
  flow,
  onCreated,
  onError,
}: IUseCreateWebhookArgs): UseMutationResult<void, Error, ICreateWebhookInput> {
  const { client } = usePlatformClient();
  const refresh = useRefreshWebhooks();
  const create = flow.track(async (input: ICreateWebhookInput) =>
    valueOrThrow(
      await client.webhookSubscriptions.create({
        url: input.url,
        eventTypes: [...input.eventTypes],
        ...(input.description === "" ? {} : { description: input.description }),
      }),
    ),
  );
  return useMutation({
    mutationFn: async (input: ICreateWebhookInput) => {
      const created = await create(input);
      void refresh();
      onCreated(created);
    },
    onError,
  });
}
