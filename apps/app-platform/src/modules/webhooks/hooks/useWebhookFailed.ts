import { FundusError } from "@fundusstack/platform-sdk/core";
import { toast } from "@fundusstack/module-sdk/components";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * Says in a toast why a change of a subscription failed; one that lost a
 * race (`412`) also reads the subscriptions again.
 *
 * @returns The function that reports a failure.
 */
export function useWebhookFailed(): (error: unknown) => void {
  const t = useWebhooksText();
  const refresh = useRefreshWebhooks();
  return (error) => {
    if (error instanceof FundusError && error.status === 412) {
      void refresh();
      toast(t.fixed("detailChangedMeanwhile"), { variant: "error" });
      return;
    }
    const description = error instanceof Error ? error.message : String(error);
    toast(t.fixed("detailActionFailed"), { description, variant: "error" });
  };
}
