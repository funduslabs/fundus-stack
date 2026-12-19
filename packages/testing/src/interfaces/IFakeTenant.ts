import type { IFakeDeletion } from "./IFakeDeletion.ts";
import type { IFakeDeletionEventType } from "./IFakeDeletionEventType.ts";

/**
 * What the fake platform keeps of an organisation.
 */
export interface IFakeTenant {
  /** The tenant id. */
  readonly id: string;
  /** Whether the product is enabled for it. */
  readonly isEnabled: boolean;
  /** The deletions that run for it, by the event that asked for them. */
  readonly deletions: Map<IFakeDeletionEventType, IFakeDeletion>;
}
