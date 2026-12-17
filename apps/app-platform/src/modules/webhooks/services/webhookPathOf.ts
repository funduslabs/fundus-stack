import { WEBHOOKS_PATH } from "../../../constants/WEBHOOKS_PATH.ts";

/**
 * The path of one webhook subscription.
 *
 * @param subscriptionId The id of the subscription.
 * @returns The path below the list of webhooks.
 */
export function webhookPathOf(subscriptionId: string): string {
  return `${WEBHOOKS_PATH}/${encodeURIComponent(subscriptionId)}`;
}
