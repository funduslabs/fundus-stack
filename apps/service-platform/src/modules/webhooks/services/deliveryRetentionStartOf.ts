import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";

/**
 * The oldest moment whose deliveries are still kept and shown
 * (`durations.webhookRetention` ago).
 */
export function deliveryRetentionStartOf(context: ApplicationContext): Date {
  return new Date(Date.now() - context.config.durations.webhookRetention);
}
