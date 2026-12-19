import type { IFakeDeletionEventType } from "./IFakeDeletionEventType.ts";

/** A deletion of an organisation: of the whole tenant, or of the product's data in it. */
export interface IDeletionEventOfArgs {
  /** The tenant id. */
  readonly tenantId: string;
  /** Which of the two. */
  readonly eventType: IFakeDeletionEventType;
}
