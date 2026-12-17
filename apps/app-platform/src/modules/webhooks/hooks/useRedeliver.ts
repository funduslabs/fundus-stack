import { FundusError } from "@fundusstack/core";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { toast } from "@fundusstack/ui";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IRedelivery } from "../interfaces/IRedelivery.ts";

/**
 * Delivers deliveries again (`POST /webhook/deliveries/{id}/redeliver`),
 * says how it went in a toast and reads the log again; a subscription that
 * was disabled meanwhile is read again too.
 *
 * @returns The deliveries being redelivered, and what redelivers one.
 */
export function useRedeliver(): IRedelivery {
  const { i18n } = useHost();
  const { client, tenantId, principalId } = usePlatformClient();
  const scope = { tenantId, principalId };
  const queryClient = useQueryClient();
  const [redelivering, setRedelivering] = useState<ReadonlySet<string>>(new Set());
  const redeliver = async (deliveryId: string): Promise<void> => {
    if (redelivering.has(deliveryId)) return;
    setRedelivering((ids) => new Set(ids).add(deliveryId));
    try {
      await client.webhookDeliveries
        .redeliver(deliveryId, { idempotencyKey: crypto.randomUUID() })
        .then(valueOrThrow);
      toast(i18n.t("webhooks.deliveries.redelivered"), { variant: "success" });
      // Without cancelling a page that "Load more" is reading.
      void queryClient.invalidateQueries(
        { queryKey: platformQueryKey(scope, "webhookDeliveries") },
        { cancelRefetch: false },
      );
    } catch (error) {
      if (error instanceof FundusError && error.code === "subscription_disabled") {
        toast(i18n.t("webhooks.deliveries.redeliverDisabled"), { variant: "error" });
        void queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "webhookSubscriptions") });
      } else {
        const description = error instanceof Error ? error.message : String(error);
        toast(i18n.t("webhooks.deliveries.redeliverFailed"), { description, variant: "error" });
      }
    } finally {
      setRedelivering((ids) => new Set([...ids].filter((id) => id !== deliveryId)));
    }
  };
  return { redelivering, redeliver };
}
