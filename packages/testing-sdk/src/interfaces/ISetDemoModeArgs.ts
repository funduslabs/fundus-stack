import type { IFakeDemoMode } from "./IFakeDemoMode.ts";

/**
 * The demo mode of an organisation of the fake platform.
 */
export interface ISetDemoModeArgs {
  /** The organisation. */
  readonly tenantId: string;
  /** What the fake platform says from now on. */
  readonly mode: IFakeDemoMode;
}
