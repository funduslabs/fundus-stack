/**
 * The path below the webhook receiver that a scenario's subscriptions post
 * to, so a scenario sees only its own deliveries.
 */
export function webhookReceiverPathOf(scenarioId: string): string {
  return `/scenarios/${scenarioId}`;
}
