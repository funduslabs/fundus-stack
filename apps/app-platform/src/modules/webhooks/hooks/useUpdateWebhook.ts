import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { FundusError } from "@fundusstack/platform-sdk/core";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import type { IUseUpdateWebhookArgs } from "../interfaces/IUseUpdateWebhookArgs.ts";
import type { IWebhookInput } from "../interfaces/IWebhookInput.ts";
import { webhookChangesOf } from "../services/webhookChangesOf.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * Changes the endpoint, description and event types of a subscription with
 * `If-Match` (`PATCH /webhook-subscriptions/{id}`) and says so in a toast.
 * After a lost race (`412`) the subscriptions are read again.
 *
 * @param args The subscription, what is told of the saved change and what gets a refusal.
 * @returns The mutation, which takes the entries of the form.
 */
export function useUpdateWebhook({
  subscription,
  onSaved,
  onError,
}: IUseUpdateWebhookArgs): UseMutationResult<IVersionedWebhookSubscription, Error, IWebhookInput> {
  const t = useWebhooksText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const refresh = useRefreshWebhooks();
  return useMutation({
    mutationFn: (input: IWebhookInput) =>
      client.webhookSubscriptions
        .update(subscription.id, { etag: subscription.etag, ...webhookChangesOf(subscription, input) })
        .then(valueOrThrow),
    onSuccess: (updated) => {
      // The answer carries the new ETag; the next change needs it at once.
      queryClient.setQueryData(platformQueryKey(scope, "webhookSubscriptions", "get", updated.id), updated);
      toast(t.fixed("detailSaved"), { variant: "success" });
      void refresh();
      onSaved();
    },
    onError: (error, input) => {
      if (error instanceof FundusError && error.status === 412) void refresh();
      onError(error, input);
    },
  });
}
