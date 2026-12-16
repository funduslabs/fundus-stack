import type { FakeDeletion } from "./FakeDeletion.ts";
import type { FakeDeletionEventType } from "./FakeDeletionEventType.ts";

/**
 * What the fake platform keeps of an organisation.
 */
export interface FakeTenant {
  /** The tenant id. */
  readonly id: string;
  /** Whether the product is enabled for it. */
  enabled: boolean;
  /** The deletions that run for it, by the event that asked for them. */
  readonly deletions: Map<FakeDeletionEventType, FakeDeletion>;
}
