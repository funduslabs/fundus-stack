import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { FundusError } from "@fundusstack/platform-sdk/core";
import { useState } from "react";
import type { IWebhookChange } from "../interfaces/IWebhookChange.ts";
import { useWebhookFailed } from "./useWebhookFailed.ts";

/**
 * Reports failed changes of a subscription. After a lost race (`412`),
 * changes wait until a subscription with another ETag arrived.
 *
 * @param subscription The subscription as read.
 * @returns Whether changes wait, and what reports a failure.
 */
export function useWebhookChange(subscription: IVersionedWebhookSubscription): IWebhookChange {
  const handleFailed = useWebhookFailed();
  const [rejectedEtag, setRejectedEtag] = useState<string>();
  const handleFailure = (error: unknown): void => {
    if (error instanceof FundusError && error.status === 412) setRejectedEtag(subscription.etag);
    handleFailed(error);
  };
  return { isRefreshing: rejectedEtag === subscription.etag, handleFailure };
}
