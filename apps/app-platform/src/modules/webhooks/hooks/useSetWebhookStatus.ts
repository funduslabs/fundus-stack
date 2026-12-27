import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useWebhooksText } from "./useWebhooksText.ts";
import type { IWebhookStatus } from "../interfaces/IWebhookStatus.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";

/**
 * Enables or disables a subscription with `If-Match` (`PATCH /webhook-subscriptions/{id}`)
 * and says so in a toast.
 *
 * @param subscription The subscription as read.
 * @param onError Reports a failure.
 * @returns The mutation.
 */
export function useSetWebhookStatus(
  subscription: IVersionedWebhookSubscription,
  onError: (error: Error) => void,
): UseMutationResult<IVersionedWebhookSubscription, Error, IWebhookStatus> {
  const t = useWebhooksText();
  const { client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  const refresh = useRefreshWebhooks();
  return useMutation({
    mutationFn: (status: IWebhookStatus) =>
      client.webhookSubscriptions
        .update(subscription.id, { etag: subscription.etag, status })
        .then(valueOrThrow),
    onSuccess: (updated) => {
      // The answer carries the new ETag; the next change needs it at once.
      queryClient.setQueryData(
        platformQueryKey(scope, "webhookSubscriptions", "get", subscription.id),
        updated,
      );
      toast(t(updated.status === "active" ? "detailEnabled" : "detailDisabled"), {
        variant: "success",
      });
      void refresh();
    },
    onError,
  });
}
