import type { VersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/ui";
import { type UseMutationResult, useMutation, useQueryClient } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import type { IWebhookStatus } from "../interfaces/IWebhookStatus.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";

/**
 * Enables or disables a subscription with `If-Match` (`PATCH /webhook/subscriptions/{id}`)
 * and says so in a toast.
 *
 * @param subscription The subscription as read.
 * @param onError Reports a failure.
 * @returns The mutation.
 */
export function useSetWebhookStatus(
  subscription: VersionedWebhookSubscription,
  onError: (error: Error) => void,
): UseMutationResult<VersionedWebhookSubscription, Error, IWebhookStatus> {
  const { i18n } = useHost();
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
      toast(i18n.t(updated.status === "active" ? "webhooks.detail.enabled" : "webhooks.detail.disabled"), {
        variant: "success",
      });
      void refresh();
    },
    onError,
  });
}
