import type { VersionedWebhookSubscription } from "@fundusstack/platform-sdk";
import { FundusError } from "@fundusstack/core";
import { toast } from "@fundusstack/ui";
import { useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IWebhookChange } from "../interfaces/IWebhookChange.ts";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";

/**
 * Reports failed changes of a subscription. After a lost race (`412`),
 * changes wait until a subscription with another ETag arrived.
 *
 * @param subscription The subscription as read.
 * @returns Whether changes wait, and what reports a failure.
 */
export function useWebhookChange(subscription: VersionedWebhookSubscription): IWebhookChange {
  const { i18n } = useHost();
  const refresh = useRefreshWebhooks();
  const [rejectedEtag, setRejectedEtag] = useState<string>();
  const handleFailure = (error: unknown): void => {
    if (error instanceof FundusError && error.status === 412) {
      setRejectedEtag(subscription.etag);
      void refresh();
      toast(i18n.t("webhooks.detail.changedMeanwhile"), { variant: "error" });
      return;
    }
    const description = error instanceof Error ? error.message : String(error);
    toast(i18n.t("webhooks.detail.actionFailed"), { description, variant: "error" });
  };
  return { isRefreshing: rejectedEtag === subscription.etag, handleFailure };
}
