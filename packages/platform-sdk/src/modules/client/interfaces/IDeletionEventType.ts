import type { components } from "../../../generated/v1.ts";

/** An event after which a service deletes data for good and confirms it. */
export type IDeletionEventType = components extends {
  schemas: { DeletionConfirmationsCreateDocument: { data: { attributes: { eventType: infer TEventType } } } };
}
  ? TEventType
  : never;
