/** The path of the webhook list. */
export const WEBHOOKS_PATH = "/organization/webhooks";

/** The path of one webhook subscription. */
export function webhookPath(subscriptionId: string): string {
  return `${WEBHOOKS_PATH}/${encodeURIComponent(subscriptionId)}`;
}
