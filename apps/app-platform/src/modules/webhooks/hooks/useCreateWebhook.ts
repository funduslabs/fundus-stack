import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { useState } from "react";
import type { ICreateWebhook } from "../interfaces/ICreateWebhook.ts";
import type { ICreateWebhookInput } from "../interfaces/ICreateWebhookInput.ts";
import type { IUseCreateWebhookArgs } from "../interfaces/IUseCreateWebhookArgs.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";

/**
 * Creates a webhook subscription (`POST /webhook/subscriptions`). Not a
 * TanStack mutation: its answer holds the secret, which must not stay in
 * the mutation cache; and without an `Idempotency-Key`, so the platform
 * keeps no copy of the answer for replays.
 *
 * @param args What gets the created subscription, and what gets a refusal.
 * @returns What sends a subscription, and whether one is on its way.
 */
export function useCreateWebhook({ onCreated, onError }: IUseCreateWebhookArgs): ICreateWebhook {
  const { client } = usePlatformClient();
  const refresh = useRefreshWebhooks();
  const [isPending, setIsPending] = useState(false);
  const run = async (input: ICreateWebhookInput): Promise<void> => {
    setIsPending(true);
    try {
      const created = await client.webhookSubscriptions
        .create({
          url: input.url,
          eventTypes: [...input.eventTypes],
          ...(input.description === "" ? {} : { description: input.description }),
        })
        .then(valueOrThrow);
      void refresh();
      onCreated(created);
    } catch (error) {
      onError(error, input);
    } finally {
      setIsPending(false);
    }
  };
  return { run, isPending };
}
