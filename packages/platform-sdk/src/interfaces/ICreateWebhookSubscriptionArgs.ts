/** A new webhook subscription. */
export interface ICreateWebhookSubscriptionArgs {
  /** The endpoint: `https`, not a private, loopback or link-local address. */
  readonly url: string;
  /** Event types (`platform.user.deactivated`), namespaces with `.*` (`mcp_gateway.*`) or `*`. */
  readonly eventTypes: readonly string[];
  /** A free-text description of what the subscription is for. */
  readonly description?: string;
  /** `active` by default. */
  readonly status?: "active" | "disabled";
}
