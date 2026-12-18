import type { FakeDeletionEventType } from "./FakeDeletionEventType.ts";

/** A deletion of an organisation: of the whole tenant, or of the product's data in it. */
export interface FakeDeletionInput {
  /** The tenant id. */
  readonly tenantId: string;
  /** Which of the two. */
  readonly eventType: FakeDeletionEventType;
}
