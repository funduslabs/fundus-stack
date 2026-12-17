import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { DELIVERY_REFRESH_MS } from "../constants/DELIVERY_REFRESH_MS.ts";
import type { IUseDeliveryPollingArgs } from "../interfaces/IUseDeliveryPollingArgs.ts";

/**
 * Reads the delivery log and its subscription again every few seconds
 * while a delivery is on its way, and now and then otherwise.
 *
 * @param args The subscription, whether a delivery is on its way, and what reads the log.
 */
export function useDeliveryPolling(args: IUseDeliveryPollingArgs): void {
  const { subscriptionId, isInFlight, isFetchingNextPage, refetch } = args;
  const { tenantId, principalId } = usePlatformClient();
  const queryClient = useQueryClient();
  useEffect(() => {
    const poll = (): void => {
      // Never cancels a page that "Load more" is reading.
      if (!isFetchingNextPage) void refetch({ cancelRefetch: false });
      // The worker may disable the subscription after failures; its status shows that.
      void queryClient.invalidateQueries({
        queryKey: platformQueryKey({ tenantId, principalId }, "webhookSubscriptions", "get", subscriptionId),
      });
    };
    const interval = setInterval(poll, isInFlight ? DELIVERY_REFRESH_MS.inFlight : DELIVERY_REFRESH_MS.idle);
    return () => clearInterval(interval);
  }, [isInFlight, refetch, isFetchingNextPage, queryClient, tenantId, principalId, subscriptionId]);
}
