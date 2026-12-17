import type { Platform } from "@fundusstack/module-sdk";

/** Props of `ModuleGate`. */
export interface IModuleGateProps {
  /** The module's slug. */
  readonly slug: string;
  /** The module's platform object, as the module SDK created it. */
  readonly platform: Platform;
}
