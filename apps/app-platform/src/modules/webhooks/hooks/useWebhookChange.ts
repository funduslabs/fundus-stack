import type { IVersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { FundusError } from "@fundusstack/platform-sdk/core";
import { toast } from "@fundusstack/module-sdk/components";
import { useState } from "react";
import { useWebhooksText } from "./useWebhooksText.ts";
import type { IWebhookChange } from "../interfaces/IWebhookChange.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";

/**
 * Reports failed changes of a subscription. After a lost race (`412`),
 * changes wait until a subscription with another ETag arrived.
 *
 * @param subscription The subscription as read.
 * @returns Whether changes wait, and what reports a failure.
 */
export function useWebhookChange(subscription: IVersionedWebhookSubscription): IWebhookChange {
  const t = useWebhooksText();
  const refresh = useRefreshWebhooks();
  const [rejectedEtag, setRejectedEtag] = useState<string>();
  const handleFailure = (error: unknown): void => {
    if (error instanceof FundusError && error.status === 412) {
      setRejectedEtag(subscription.etag);
      void refresh();
      toast(t("detailChangedMeanwhile"), { variant: "error" });
      return;
    }
    const description = error instanceof Error ? error.message : String(error);
    toast(t("detailActionFailed"), { description, variant: "error" });
  };
  return { isRefreshing: rejectedEtag === subscription.etag, handleFailure };
}
