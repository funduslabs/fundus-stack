import type { IWebhookSubscription, IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { useReadCurrent } from "../../../hooks/useReadCurrent.ts";

/**
 * Reads a webhook of the list with its `ETag` before an action of its menu.
 *
 * @returns The function that reads it and passes it on.
 */
export function useReadWebhook(): (
  row: IWebhookSubscription,
  onRead: (current: IVersionedWebhookSubscription) => void,
) => void {
  const { client } = usePlatformClient();
  return useReadCurrent(({ id }: IWebhookSubscription) =>
    client.webhookSubscriptions.get(id).then(valueOrThrow),
  );
}
