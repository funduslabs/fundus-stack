import type { IFakeDemoMode } from "./IFakeDemoMode.ts";

/**
 * The demo mode of an organisation of the fake platform.
 */
export interface ISetDemoModeArgs {
  /** The organisation. */
  readonly tenantId: string;
  /** What the fake platform says from now on. */
  readonly mode: IFakeDemoMode;
  /** When the demo was handed over; absent when the platform does not know it. Said only in the mode `active`. */
  readonly handedOverAt?: Date;
  /** How many real people ever got an account in the demo; absent when the platform does not know it. Said only in the mode `active`. */
  readonly peopleCount?: number;
}
