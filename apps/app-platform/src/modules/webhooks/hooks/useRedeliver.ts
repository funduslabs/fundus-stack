import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/module-sdk/components";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { IRedelivery } from "../interfaces/IRedelivery.ts";
import { useRedeliveryFailed } from "./useRedeliveryFailed.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * Delivers deliveries again (`POST /webhook-deliveries/{id}/redeliver`),
 * each at most once at a time, says how it went in a toast and reads the
 * log again.
 *
 * @returns The deliveries being redelivered, and what redelivers one.
 */
export function useRedeliver(): IRedelivery {
  const t = useWebhooksText();
  const { client, tenantId, principalId } = usePlatformClient();
  const queryClient = useQueryClient();
  const [redelivering, setRedelivering] = useState<ReadonlySet<string>>(new Set());
  const { mutate } = useMutation({
    mutationFn: async (deliveryId: string) =>
      valueOrThrow(
        await client.webhookDeliveries.redeliver(deliveryId, { idempotencyKey: crypto.randomUUID() }),
      ),
    onSuccess: () => {
      toast(t.fixed("deliveriesRedelivered"), { variant: "success" });
      // Without cancelling a page that "Load more" is reading.
      void queryClient.invalidateQueries(
        { queryKey: platformQueryKey({ tenantId, principalId }, "webhookDeliveries") },
        { cancelRefetch: false },
      );
    },
    onError: useRedeliveryFailed(),
    // Here, not at `mutate`: every redelivery settles, not only the latest.
    onSettled: (_data, _error, deliveryId) =>
      setRedelivering((ids) => new Set([...ids].filter((id) => id !== deliveryId))),
  });
  const redeliver = (deliveryId: string): void => {
    if (redelivering.has(deliveryId)) return;
    setRedelivering((ids) => new Set(ids).add(deliveryId));
    mutate(deliveryId);
  };
  return { redelivering, redeliver };
}
