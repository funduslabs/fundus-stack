import type { IModuleCheck } from "../../../interfaces/IModuleCheck.ts";

/** How far the checks of a customer module got on this page; kept in the browser only. */
export interface IModuleCheckState {
  /** Whether the checks or switching on still run. */
  readonly isChecking: boolean;
  /** What the checks found, once they ran. */
  readonly check?: IModuleCheck;
  /** Whether the module was switched on after it passed. */
  readonly isSwitchedOn?: boolean;
  /** Why switching it on failed, after it passed. */
  readonly failure?: unknown;
}
