import type { TestEnvironment } from "../interfaces/TestEnvironment.ts";
import { webhookReceiverPathOf } from "./webhookReceiverPathOf.ts";

/**
 * The URL of a scenario at the webhook receiver (`{webhookReceiver}`).
 */
export function webhookReceiverUrlOf(environment: TestEnvironment, scenarioId: string): string {
  return `${environment.webhookReceiver.url}${webhookReceiverPathOf(scenarioId)}`;
}
