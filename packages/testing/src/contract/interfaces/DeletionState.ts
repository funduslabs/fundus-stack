import type { FakeDeletionEventType } from "../../fakePlatform/interfaces/FakeDeletionEventType.ts";
import type { EventEnvelope } from "@fundusstack/core";

/** What the deletion steps of one scenario keep between steps. */
export interface DeletionState {
  /** The tenants of the two organisations, `first` and `second`. */
  readonly tenantIds: Readonly<Record<string, string>>;
  /** What the service held of each before, by tenant id. */
  readonly held: ReadonlyMap<string, Readonly<Record<string, number>>>;
  /** The event of the last delivery and what it asked to delete. */
  delivered?: { readonly event: EventEnvelope; readonly eventType: FakeDeletionEventType };
}
