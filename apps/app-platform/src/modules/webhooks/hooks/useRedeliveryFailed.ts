import { FundusError } from "@fundusstack/platform-sdk/core";
import { toast } from "@fundusstack/module-sdk/components";
import { useRefreshWebhooks } from "./useRefreshWebhooks.ts";
import { useWebhooksText } from "./useWebhooksText.ts";

/**
 * Reports a failed redelivery as a toast: that the subscription was
 * disabled meanwhile, which reads it again, else what the platform answered.
 *
 * @returns The function that reports an error.
 */
export function useRedeliveryFailed(): (error: Error) => void {
  const t = useWebhooksText();
  const refresh = useRefreshWebhooks();
  return (error) => {
    if (error instanceof FundusError && error.code === "subscription_disabled") {
      toast(t.fixed("deliveriesRedeliverDisabled"), { variant: "error" });
      void refresh();
      return;
    }
    toast(t.fixed("deliveriesRedeliverFailed"), { description: error.message, variant: "error" });
  };
}
