import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { WEBHOOKS_PATH } from "../../../constants/WEBHOOKS_PATH.ts";
import { useWebhooksText } from "./useWebhooksText.ts";
import type { IUseDeleteWebhookArgs } from "../interfaces/IUseDeleteWebhookArgs.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";

/**
 * Deletes a subscription with `If-Match` (`DELETE /webhook-subscriptions/{id}`),
 * says so in a toast and goes back to the list.
 *
 * @param args What closes the confirmation and what reports a failure.
 * @returns The mutation, which takes the subscription as read.
 */
export function useDeleteWebhook({
  onSettled,
  onError,
}: IUseDeleteWebhookArgs): UseMutationResult<void, Error, IVersionedWebhookSubscription> {
  const t = useWebhooksText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const refresh = useRefreshWebhooks();
  return useMutation({
    mutationFn: (subscription: IVersionedWebhookSubscription) =>
      client.webhookSubscriptions.delete(subscription.id, { etag: subscription.etag }).then(valueOrThrow),
    onSuccess: () => {
      onSettled?.();
      toast(t.fixed("detailDeleted"), { variant: "success" });
      queryClient.removeQueries({ queryKey: platformQueryKey(scope, "webhookSubscriptions", "get") });
      void refresh();
      void navigate({ to: WEBHOOKS_PATH });
    },
    onError: (error) => {
      onSettled?.();
      onError(error);
    },
  });
}
