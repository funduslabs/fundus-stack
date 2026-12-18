import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The oldest moment whose deliveries are still kept and shown
 * (`durations.webhookRetention` ago).
 */
export function deliveryRetentionStartOf(): Date {
  return new Date(Date.now() - usePlatformConfig().durations.webhookRetention);
}
