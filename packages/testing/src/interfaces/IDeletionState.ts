import type { IFakeDeletionEventType } from "./IFakeDeletionEventType.ts";
import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";

/** What the deletion steps of one scenario keep between steps. */
export interface IDeletionState {
  /** The tenants of the two organisations, `first` and `second`. */
  readonly tenantIds: Readonly<Record<string, string>>;
  /** What the service held of each before, by tenant id. */
  readonly held: ReadonlyMap<string, Readonly<Record<string, number>>>;
  /** The event of the last delivery and what it asked to delete. */
  readonly delivered?: { readonly event: IEventEnvelope; readonly eventType: IFakeDeletionEventType };
}
