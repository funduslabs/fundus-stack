import type { IFakeDemoMode } from "./IFakeDemoMode.ts";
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
  /** What the fake platform says about its demo mode; `inactive` when absent. */
  readonly demoMode?: IFakeDemoMode;
  /** When the demo was handed over; the fake platform does not know it when absent. */
  readonly handedOverAt?: Date | undefined;
  /** How many real people ever got an account in the demo; the fake platform does not know it when absent. */
  readonly peopleCount?: number | undefined;
  /** The deletions that run for it, by the event that asked for them. */
  readonly deletions: Map<IFakeDeletionEventType, IFakeDeletion>;
}
