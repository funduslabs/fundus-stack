import { createUuidV7, type IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { IDeletionEventOfArgs } from "../interfaces/IDeletionEventOfArgs.ts";

/**
 * The event the platform sends when it deletes an organisation's data of the
 * product (`platform.tenant.purge_due` or the product's deletion).
 *
 * @param input - The organisation and the type of the event.
 * @param slug - The slug of the product.
 * @returns The event.
 */
export function deletionEventOf(input: IDeletionEventOfArgs, slug: string): IEventEnvelope {
  const { tenantId, eventType } = input;
  return {
    id: createUuidV7(),
    type: eventType,
    tenantId,
    occurredAt: new Date().toISOString(),
    actor: { type: "system" },
    data: eventType === "platform.tenant.purge_due" ? { tenantId } : { tenantId, productId: slug },
  };
}
